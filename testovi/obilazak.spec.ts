import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import { lipa } from '../src/podaci/kuce/lipa'
import { otvori } from './pomoc'

const IMENA = [
  'Ulaz',
  'Kuhinja',
  'Trpeza',
  'Dnevna soba',
  'Terasa',
  'Hodnik',
  'Spavaća soba 1',
  'Spavaća soba 2',
  'Spavaća soba 3',
  'Kupatilo',
  'Toalet',
  'Garaža',
]
const soba = (page: Page) => page.locator('#soba')
const film = (page: Page) => page.locator('#kadar video')
const trajanje = (page: Page) => film(page).evaluate((v: HTMLVideoElement) => v.duration)
const vrijeme = (page: Page) => film(page).evaluate((v: HTMLVideoElement) => v.currentTime)
const spreman = (page: Page) => expect(page.locator('#kadar')).toHaveAttribute('data-film', '', { timeout: 20000 })
const slikaSobe = (page: Page, mjesto: string) => page.locator(`#kadar [data-mjesto-slike=${mjesto}] picture > img`)
const vidiSe = async (page: Page, mjesto: string) => {
  const okvir = page.locator(`#kadar [data-mjesto-slike=${mjesto}]`)
  await expect(okvir).toHaveCSS('visibility', 'visible')
  await expect(okvir).toHaveCSS('opacity', '1')
  await expect
    .poll(() => slikaSobe(page, mjesto).evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth))
    .toBeGreaterThan(0)
}

test('US3.1: stranica kuće ima slike svih prostorija, a stil ih mijenja', async ({ page }) => {
  const greske = await otvori(page, '/kuce/lipa', { boji: false })
  const slike = page.locator('.galerija li')
  await expect(slike).toHaveCount(IMENA.length)
  await expect(page.locator('#unutra video')).toHaveCount(0)
  await page.locator('#unutra').getByRole('button', { name: 'Gradski' }).click()
  await expect(page).toHaveURL(/stil=gradski/)
  for (const o of await slike.all()) {
    await o.scrollIntoViewIfNeeded()
    const s = o.locator('img:not(.prethodna)')
    await expect(s).toHaveAttribute('src', /-gradski\.webp|garaza-hrast/)
    await expect.poll(() => s.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth)).toBeGreaterThan(0)
  }
  await expect(page.locator('#otvori-obilazak')).toHaveAttribute('href', '/obilazak/lipa?stil=gradski')
  expect(greske).toEqual([])
})

test('US3.2: točkić nagore vodi kroz film, a nadolje nazad; stranica se ne pomjera', async ({ page, isMobile }) => {
  test.skip(isMobile, 'na telefonu vodi prst')
  const greske = await otvori(page, '/obilazak/lipa', { boji: false })
  await spreman(page)
  await page.mouse.move(500, 300)
  await page.mouse.wheel(0, -900)
  await expect.poll(() => vrijeme(page)).toBeGreaterThan(5)
  // film se poslije točkića još malo kreće, pa se mjeri tek kad stane
  let daleko = 0
  await expect
    .poll(async () => {
      const prije = daleko
      daleko = await vrijeme(page)
      return Math.abs(daleko - prije)
    })
    .toBeLessThan(0.01)
  await page.mouse.wheel(0, 500)
  await expect.poll(() => vrijeme(page)).toBeLessThan(daleko - 2)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  expect(greske).toEqual([])
})

/** Povlačenje prstom: dy > 0 je nadolje, dakle naprijed. */
async function povuci(page: Page, dy: number) {
  await page.locator('#kadar').evaluate(async (e, dy) => {
    const { left, width, top, height } = e.getBoundingClientRect()
    const y0 = top + height / 2 - dy / 2
    const javi = (vrsta: string, y: number) =>
      e.dispatchEvent(
        new PointerEvent(vrsta, {
          pointerId: 7,
          pointerType: 'touch',
          clientX: left + width / 2,
          clientY: y,
          bubbles: true,
        }),
      )
    javi('pointerdown', y0)
    for (let i = 1; i <= 12; i++) {
      await new Promise(requestAnimationFrame)
      javi('pointermove', y0 + (dy * i) / 12)
    }
    await new Promise((r) => setTimeout(r, 120))
    javi('pointerup', y0 + dy)
  }, dy)
}

test('US3.2: prst nadolje ide naprijed, nagore nazad', async ({ page }) => {
  await page.goto('/obilazak/lipa')
  await spreman(page)
  await povuci(page, 300)
  await expect.poll(() => vrijeme(page)).toBeGreaterThan(4)
  const daleko = await vrijeme(page)
  await povuci(page, -200)
  await expect.poll(() => vrijeme(page)).toBeLessThan(daleko - 1.5)
})

test('US3.2: bez filma se prst uvijek zaustavi na čistoj fotografiji', async ({ page }) => {
  await page.route('**/*.mp4', (r) => r.abort())
  await page.goto('/obilazak/lipa#hodnik')
  await expect(soba(page)).toHaveText('Hodnik')
  await vidiSe(page, 'hodnik')
  await povuci(page, 110)
  await expect(soba(page)).toHaveText('Spavaća soba 1')
  await vidiSe(page, 'soba1')
  await expect(page.locator('#kadar [data-mjesto-slike=soba2]')).toHaveCSS('visibility', 'hidden')
  await povuci(page, -110)
  await expect(soba(page)).toHaveText('Hodnik')
  await vidiSe(page, 'hodnik')
})

test('US3.2: dugmad i tastatura vode u svih 12 prostorija', async ({ page }) => {
  const greske = await otvori(page, '/obilazak/lipa?stil=orah', { boji: false })
  await spreman(page)
  for (const [i, ime] of IMENA.entries()) {
    await page.locator('#prostorije').getByRole('button', { name: ime, exact: true }).click()
    await expect(soba(page)).toHaveText(ime)
    await expect(page.locator('#prostorije [aria-current=step]')).toHaveText(ime)
    await expect(film(page)).toHaveCSS('visibility', 'visible')
    await expect.poll(() => vrijeme(page)).toBeCloseTo(Math.min(lipa.film.orah?.[i] ?? -1, await trajanje(page)), 0)
  }
  await page.keyboard.press('Home')
  await expect(soba(page)).toHaveText('Ulaz')
  await page.keyboard.press('ArrowUp')
  await expect(soba(page)).toHaveText('Kuhinja')
  await page.keyboard.press('End')
  await expect(soba(page)).toHaveText('Garaža')
  await expect.poll(() => page.locator('#kadar').evaluate((e) => getComputedStyle(e).opacity)).toBe('1')
  expect(greske).toEqual([])
})

test('US3.3: promjena stila zadržava prostoriju i mijenja film', async ({ page }) => {
  await page.goto('/obilazak/lipa#dnevna')
  await expect(soba(page)).toHaveText('Dnevna soba')
  await spreman(page)
  for (const [ime, stil] of [
    ['Orah i kamen', 'orah'],
    ['Gradski', 'gradski'],
  ]) {
    await page.getByRole('button', { name: ime }).click()
    await expect(film(page)).toHaveAttribute('data-film', new RegExp(stil))
    await spreman(page)
    // čim se film pokaže, stoji u dnevnoj sobi: ne putuje od ulaza
    expect(await vrijeme(page)).toBeGreaterThan(8)
    await expect(soba(page)).toHaveText('Dnevna soba')
    await expect(page).toHaveURL(new RegExp(`stil=${stil}`))
  }
})

test('US3.2: kad film ne stigne, obilazak radi sa fotografijama', async ({ page }) => {
  await page.route('**/*.mp4', (r) => r.abort())
  await page.goto('/obilazak/lipa')
  await expect(film(page)).toHaveCount(0)
  await expect(page.locator('#ucitava')).toBeHidden()
  await povuci(page, 140)
  await expect(soba(page)).toHaveText('Kuhinja')
  await vidiSe(page, 'kuhinja')
})

test('US3.2: Safari odbije film iz memorije, pa se otvori sa adrese', async ({ page }) => {
  await page.addInitScript(() => {
    URL.createObjectURL = () => 'blob:http://localhost/nema'
  })
  await page.goto('/obilazak/lipa')
  await spreman(page)
  await expect(film(page)).toHaveAttribute('src', /hrast(-telefon)?\.mp4$/)
  await povuci(page, 300)
  await expect.poll(() => vrijeme(page)).toBeGreaterThan(4)
})

test('US3.2: poslije terase jedan potez vodi u sljedeću prostoriju i staje tačno u njoj', async ({ page }) => {
  await page.goto('/obilazak/lipa#hodnik')
  await spreman(page)
  await expect(soba(page)).toHaveText('Hodnik')
  const prije = await vrijeme(page)
  await povuci(page, 420)
  await expect(soba(page)).toHaveText('Spavaća soba 1')
  await expect.poll(() => vrijeme(page)).toBeCloseTo(lipa.film.hrast?.[6] ?? -1, 1)
  expect(prije).toBeCloseTo(lipa.film.hrast?.[5] ?? -1, 1)
})

test('US3.5: iz galerije se ulazi pravo u sobu, a zatvaranje vraća na kuću sa istim izborima', async ({ page }) => {
  await page.goto('/kuce/lipa?fasada=grafit&stil=orah')
  await page.locator('.galerija [data-mjesto-slike=soba2] a').click()
  await expect(page).toHaveURL(/\/obilazak\/lipa\?fasada=grafit&stil=orah#soba2$/)
  await expect(soba(page)).toHaveText('Spavaća soba 2')
  await expect(slikaSobe(page, 'soba2')).toHaveAttribute('src', /soba2-orah/)
  await page.getByRole('link', { name: 'Zatvori obilazak' }).click()
  await expect(page).toHaveURL(/\/kuce\/lipa\?fasada=grafit&stil=orah$/)
})

test('obilazak je pristupačan, a film radi i kad telefon štedi bateriju', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ baseURL, reducedMotion: 'reduce' })
  const page = await c.newPage()
  await page.goto('/obilazak/lipa')
  await spreman(page)
  await page.keyboard.press('ArrowRight')
  await expect(soba(page)).toHaveText('Kuhinja')
  await expect.poll(() => vrijeme(page)).toBeGreaterThan(4)
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([])
  await page.goto('/kuce/lipa')
  const { violations } = await new AxeBuilder({ page }).include('#unutra').analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  await c.close()
})

test('bez skripte se vidi svih 12 prostorija', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const page = await c.newPage()
  await page.goto('/obilazak/lipa')
  await expect(page.locator('#kadar img')).toHaveCount(12)
  await expect(page.locator('#kadar img').last()).toBeVisible()
  await expect(page.locator('.upravljanje')).toBeHidden()
  await c.close()
})

test('na sporoj mreži se umjesto praznog okvira odmah vidi mutna slika prostorije', async ({ page }) => {
  await page.route('**/prolazak/*', (r) => r.abort())
  await page.goto('/kuce/lipa?stil=gradski')
  for (const o of await page.locator('.galerija .okvir').all()) {
    await expect(o).toHaveCSS('background-image', /^url\("data:image\/webp/)
    expect((await o.boundingBox())?.height).toBeGreaterThan(80)
  }
  await page.goto('/obilazak/lipa#garaza')
  await expect(page.locator('#kadar [data-mjesto-slike=garaza]')).toHaveCSS('visibility', 'visible')
  await expect(page.locator('#kadar [data-mjesto-slike=garaza]')).toHaveCSS('background-image', /^url\("data:image/)
})

test('na telefonu toalet, kupatilo i garaža imaju uspravnu sliku na kojoj je sve cijelo', async ({
  page,
  isMobile,
}) => {
  await page.route('**/*.mp4', (r) => r.abort())
  await page.goto('/obilazak/lipa?stil=gradski')
  for (const [mjesto, ime] of [
    ['kupatilo', 'kupatilo-gradski'],
    ['toalet', 'toalet-gradski'],
    ['garaza', 'garaza-hrast'],
  ]) {
    await page.locator(`#prostorije [data-ka=${mjesto}]`).click()
    await vidiSe(page, mjesto)
    const koja = await slikaSobe(page, mjesto).evaluate((e: HTMLImageElement) => e.currentSrc)
    expect(koja).toContain(ime)
    expect(koja.endsWith('-uspravno.webp')).toBe(isMobile)
  }
})
