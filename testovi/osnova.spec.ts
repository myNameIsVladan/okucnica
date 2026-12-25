import { expect, test } from '@playwright/test'
import { otvori } from './pomoc'

test('US4.1: sve sobe imaju naziv i površinu, a zbir je kvadratura kuće', async ({ page }) => {
  const greske = await otvori(page, '/kuce/lipa', { boji: false })
  await expect(page.locator('.oznaka')).toHaveCount(12)
  await page.locator('.povrsine summary').click()
  const m2 = await page.locator('.povrsine').evaluate((e) => {
    const broj = (s: string | null) => Number(s?.replace(' m²', '').replace(',', '.'))
    const [zidovi, ukupno] = [...e.querySelectorAll('.ukupno > :last-child')].map((x) => broj(x.textContent))
    const sobe = [...e.querySelectorAll('button > :last-child')].map((x) => broj(x.textContent))
    return { sobe: sobe.reduce((a, b) => a + b, 0), zidovi, ukupno }
  })
  expect(m2.ukupno).toBe(130.1)
  expect(Math.abs(m2.sobe + m2.zidovi - m2.ukupno)).toBeLessThan(0.6)
  expect(greske).toEqual([])
})

test('US4.2: izbor sobe otvara njenu sliku, sa makete i iz spiska', async ({ page }) => {
  await otvori(page, '/kuce/lipa?stil=orah', { boji: false })
  const slika = page.locator('#izabrana > :not([hidden]) .slika')
  await expect(slika).toHaveAttribute('src', /stilovi\/orah/)
  await page.locator('.oznaka[data-soba=soba2]').click()
  await expect(slika).toHaveAttribute('src', /soba2-orah/)
  await expect(slika).toHaveJSProperty('complete', true)
  const { width, height } = (await slika.boundingBox()) ?? { width: 0, height: 1 }
  expect(width / height).toBeCloseTo(1.5, 1)
  await page.locator('.povrsine summary').click()
  await page.locator('.povrsine [data-soba=trijem]').click()
  await expect(slika).toHaveAttribute('role', 'img')
  await page.locator('.povrsine [data-soba=garaza]').click()
  await expect(slika).toHaveAttribute('src', /garaza-hrast/)
  await expect(page.locator('#izabrana > :not([hidden]) a')).toHaveAttribute('href', '/obilazak/lipa?stil=orah#garaza')
  await expect(page.locator('.oznaka[data-soba=garaza]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.oznaka[aria-pressed=true]')).toHaveCount(1)
})

test('osnova se naginje, natpisi idu za sobama, a soba se bira i na samoj maketi', async ({ page }) => {
  const greske = await otvori(page, '/kuce/lipa', { boji: false })
  const okvir = page.locator('#tlocrt')
  await okvir.scrollIntoViewIfNeeded()
  await expect(okvir).toHaveClass(/ima3d/, { timeout: 15000 })
  const garaza = page.locator('.oznaka[data-soba=garaza]')
  const prije = await garaza.boundingBox()
  const auto = { x: (prije?.x ?? 0) + (prije?.width ?? 0) / 2, y: (prije?.y ?? 0) + (prije?.height ?? 0) + 14 }
  await page.mouse.click(auto.x, auto.y)
  await expect(garaza).toHaveAttribute('aria-pressed', 'true')
  await page.mouse.move(auto.x, auto.y)
  await page.mouse.down()
  await page.mouse.move(auto.x - 120, auto.y, { steps: 5 })
  await page.mouse.up()
  const poslije = await garaza.boundingBox()
  expect(Math.abs((poslije?.x ?? 0) - (prije?.x ?? 0))).toBeGreaterThan(5)
  expect(greske).toEqual([])
})

test('bez 3D-a ostaje slika osnove i izbor soba radi', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/kuce/lipa')
  await page.locator('#tlocrt').scrollIntoViewIfNeeded()
  await page.locator('.oznaka[data-soba=kupatilo]').click()
  await expect(page.locator('#izabrana > :not([hidden])')).toContainText('Kupatilo')
  await expect(page.locator('.mirna')).toBeVisible()
  await expect(page.locator('#tlocrt')).not.toHaveClass(/ima3d/)
})
