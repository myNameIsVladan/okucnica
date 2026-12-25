import { expect, test } from '@playwright/test'
import { otvori } from './pomoc'

const izbor = (dio: string, boja: string) => `[data-izbor=${dio}][value=${boja}]`

test('US1.1: na početnoj se odmah vidi Lipa u ravnici', async ({ page }) => {
  const greske = await otvori(page, '/')
  await expect(page.locator('h1')).toHaveText('Lipa')
  expect(await page.locator('#rezerva').evaluate((s: HTMLImageElement) => s.complete && s.naturalWidth > 0)).toBe(true)
  await expect(page.locator('#mjesta [aria-pressed=true]')).toHaveText('U ravnici')
  expect(greske).toEqual([])
})

test('US1.2: drugo naselje zadržava izabrane boje', async ({ page }) => {
  const greske = await otvori(page, '/kuce/lipa')
  await page.click(izbor('fasada', 'terakota'))
  for (const mjesto of ['more', 'planina', 'vece', 'ravnica']) {
    await page.click(izbor('mjesto', mjesto))
    await expect(page.locator('body')).toHaveAttribute('data-mjesto', mjesto)
    await expect(page.locator(izbor('fasada', 'terakota'))).toHaveAttribute('aria-pressed', 'true')
  }
  expect(new URL(page.url()).search).toBe('?fasada=terakota')
  expect(greske).toEqual([])
})

test('US1.3: svaka vrsta se otvara, a izbor se vidi u nazivu, adresi i cijeni', async ({ page }) => {
  await otvori(page, '/kuce/lipa')
  for (const [dio, boja, naziv] of [
    ['fasada', 'grafit', 'Grafit'],
    ['obloga', 'orah', 'Orah'],
    ['krov', 'crvena', 'Crvena'],
    ['stolarija', 'bijela', 'Bijela'],
  ]) {
    await page.click(`#vrste [value=${dio}]`)
    await page.click(izbor(dio, boja))
    await expect(page.locator(`#vrste [value=${dio}] b`)).toHaveText(naziv)
    expect(new URL(page.url()).searchParams.get(dio)).toBe(boja)
  }
  await expect(page.locator('#iznos')).toHaveText('79.300 €')
  await expect(page.locator('#uz')).toHaveText('primjer, sa doplatom 1.300 €')
  await page.click(izbor('paket', 'siva'))
  await expect(page.locator('#iznos')).toHaveText('54.000 €')
})

test('US1.4 i US1.5: povlačenje otvara 3D, a dugme vraća fotografiju', async ({ page }) => {
  const greske = await otvori(page, '/kuce/lipa?mjesto=more&krov=crvena')
  const o = await page.locator('#pozornica').boundingBox()
  if (!o) throw new Error('Nema pozornice')
  const [x, y] = [o.x + o.width / 2, o.y + o.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 60, y, { steps: 4 })
  await expect(page.locator('#pozornica')).toHaveClass(/u3d/, { timeout: 20_000 })
  await page.mouse.move(x + 140, y, { steps: 6 })
  await page.mouse.up()
  await expect(page.locator('#nazad')).toBeVisible()
  await expect(page.locator(izbor('krov', 'crvena'))).toHaveAttribute('aria-pressed', 'true')
  await page.click('#nazad')
  await expect(page.locator('#pozornica')).not.toHaveClass(/u3d/)
  expect(greske).toEqual([])
})

test('3D se ne učitava dok ga kupac ne zatraži, i radi tastaturom', async ({ page }) => {
  const trazeno: string[] = []
  page.on('request', (z) => trazeno.push(z.url()))
  await otvori(page, '/kuce/lipa')
  await page.waitForTimeout(800)
  expect(trazeno.filter((u) => /model3d|\.glb/.test(u))).toEqual([])
  await page.locator('#model').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#pozornica')).toHaveClass(/u3d/, { timeout: 20_000 })
})

test('US2.6: link otvara istu kuću, i izbori prelaze na drugu stranicu', async ({ page }) => {
  await otvori(page, '/?mjesto=planina&obloga=orah&stolarija=bijela')
  await expect(page.locator('#vrste [value=obloga] b')).toHaveText('Orah')
  await page.click('.cijena .dugme')
  await expect(page).toHaveURL('/kuce/lipa?mjesto=planina&obloga=orah&stolarija=bijela')
  await expect(page.locator('#iznos')).toHaveText('78.900 €')
})

test('bez WebGL-a ostaju fotografija, naselja i cijena', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await otvori(page, '/kuce/lipa', { boji: false })
  await page.click(izbor('mjesto', 'more'))
  await expect(page.locator('#pozornica')).toHaveClass(/bezboja/)
  await expect(page.locator('#rezerva')).toHaveAttribute('src', /more/)
  await page.locator('#savjet').click()
  await expect(page.locator('.greska')).toBeVisible()
  await expect(page.locator('#iznos')).toHaveText('78.000 €')
})

test('nema vodoravnog pomjeranja ni od 360 px', async ({ page }) => {
  await otvori(page, '/kuce/lipa')
  for (const width of [360, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  }
})

test('demo je skriven od pretraživača', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')
})

test('prva promjena boje radi i bez prethodnog dodira, a link sa bojama odmah pokazuje boju', async ({ page }) => {
  await otvori(page, '/kuce/lipa', { boji: false })
  await expect(page.locator('#pozornica')).not.toHaveClass(/spremna/)
  await page.locator(izbor('fasada', 'terakota')).dispatchEvent('click')
  await expect(page.locator('#pozornica')).toHaveClass(/spremna/)
  await page.goto('/kuce/lipa?fasada=terakota')
  await expect(page.locator('#pozornica')).toHaveClass(/spremna/)
})

test('nazivi izabranih boja staju u svoja dugmad na svim širinama', async ({ page }) => {
  await otvori(page, '/kuce/lipa?stolarija=antracit&fasada=terakota')
  for (const width of [360, 414, 761, 817, 900, 1024, 1041, 1100, 1240, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 860 })
    const viri = await page.locator('#vrste button').evaluateAll((dugmad) =>
      dugmad
        .filter((d) => {
          const naziv = document.createRange()
          naziv.selectNodeContents(d.querySelector('b') as HTMLElement)
          return naziv.getBoundingClientRect().right > d.getBoundingClientRect().right
        })
        .map((d) => d.textContent),
    )
    expect(viri, `širina ${width}`).toEqual([])
  }
})
