import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import { otvori } from './pomoc'

const MJESTA = ['Ulaz', 'Kuhinja', 'Trpeza', 'Dnevna soba', 'Terasa']

/** Skrol na zadato mjesto na putu (0 do 5). */
const idiNa = (page: Page, t: number) =>
  page.locator('#prolazak').evaluate((e: HTMLElement, t) => {
    const vrh = e.getBoundingClientRect().top + scrollY
    scrollTo({ top: vrh + ((e.offsetHeight - innerHeight) * t) / 5, behavior: 'instant' })
  }, t)
const kadar = (page: Page) => page.locator('[data-mjesto][data-sada] img').first()
const mjesto = (page: Page) => page.locator('#put [aria-current=step]')

test('US3.1 i US3.2: skrol vodi od ulaza do terase i nazad, u stilu iz adrese', async ({ page }) => {
  const greske = await otvori(page, '/kuce/lipa?stil=orah', { boji: false })
  for (const i of [0, 1, 2, 3, 4, 1]) {
    await idiNa(page, i + 0.4)
    await expect(mjesto(page)).toHaveText(MJESTA[i])
    await expect(kadar(page)).toHaveAttribute('alt', `${MJESTA[i]}, stil Orah i kamen`)
    await expect.poll(() => kadar(page).evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0)
  }
  expect(greske).toEqual([])
})

test('US3.2: kadar se skrolom približava, a nazad udaljava', async ({ page }) => {
  // važi za slike, dakle dok film nije tu ili ga nema
  await page.route('**/*.mp4', (r) => r.abort())
  await page.goto('/kuce/lipa')
  const uvecanje = () => kadar(page).evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a)
  await idiNa(page, 2.1)
  await expect(mjesto(page)).toHaveText('Trpeza')
  const prije = await uvecanje()
  await idiNa(page, 2.6)
  await expect.poll(uvecanje).toBeGreaterThan(prije)
  await idiNa(page, 2.1)
  await expect.poll(uvecanje).toBeCloseTo(prije, 3)
})

test('US3.3: promjena stila zadržava mjesto, upisuje se u adresu i mijenja ostale sobe', async ({ page }) => {
  await page.goto('/kuce/lipa')
  await idiNa(page, 3.4)
  await expect(mjesto(page)).toHaveText('Dnevna soba')
  const y = await page.evaluate(() => scrollY)
  await page.getByRole('button', { name: 'Gradski' }).click()
  await expect(kadar(page)).toHaveAttribute('src', /dnevna-gradski/)
  await expect(page.locator('.prethodna')).toHaveCount(0)
  expect(await page.evaluate(() => scrollY)).toBe(y)
  await expect(mjesto(page)).toHaveText('Dnevna soba')
  await expect(page).toHaveURL(/stil=gradski/)
  // US3.4: poslije prolaska su spavaće sobe i kupatilo
  const ostale = page.locator('#unutra .ostale img')
  await expect(ostale).toHaveCount(4)
  for (const s of await ostale.all()) {
    await s.scrollIntoViewIfNeeded()
    await expect(s).toHaveAttribute('src', /gradski/)
    await expect.poll(() => s.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0)
  }
})

test('US3.5: prolazak se preskače vezom, a iz opisa sobe se vraća na njeno mjesto', async ({ page }) => {
  await page.goto('/kuce/lipa')
  await page.getByRole('link', { name: 'Preskoči na osnovu' }).click()
  await expect
    .poll(() => page.locator('#osnova').evaluate((e) => Math.abs(Math.round(e.getBoundingClientRect().top))))
    .toBeLessThan(4)
  await page.locator('.oznaka[data-soba=kuhinja]').click()
  await page.locator('#izabrana > :not([hidden]) a[data-prolaz]').click()
  await expect(mjesto(page)).toHaveText('Kuhinja')
})

test('uz smanjeno kretanje prolazak je niz slika, a stil se i dalje bira', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ baseURL, reducedMotion: 'reduce' })
  const page = await c.newPage()
  await page.goto('/kuce/lipa')
  await expect(page.locator('#put')).toBeHidden()
  for (const ime of MJESTA) await expect(page.locator('[data-mjesto] figcaption', { hasText: ime })).toBeVisible()
  await page.getByRole('button', { name: 'Orah i kamen' }).click()
  await expect(page.locator('[data-mjesto=terasa] img')).toHaveAttribute('src', /terasa-orah/)
  const { violations } = await new AxeBuilder({ page }).include('#unutra').analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  await c.close()
})

test('bez skripte se vidi pet mjesta i četiri sobe', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const page = await c.newPage()
  await page.goto('/kuce/lipa')
  await expect(page.locator('#prolazak [data-mjesto] img')).toHaveCount(5)
  await expect(page.locator('#prolazak [data-mjesto] img').last()).toBeVisible()
  await expect(page.locator('.pdok')).toBeHidden()
  await c.close()
})

test('US3.2: film prolaska prati skrol naprijed i nazad', async ({ page }) => {
  await page.goto('/kuce/lipa')
  const film = page.locator('#prolazak video')
  const vrijeme = () => film.evaluate((v: HTMLVideoElement) => v.currentTime)
  await idiNa(page, 0.3)
  await expect(page.locator('#prolazak')).toHaveClass(/film/, { timeout: 15000 })
  await expect.poll(vrijeme).toBeLessThan(0.1)
  await idiNa(page, 3.3)
  await expect.poll(vrijeme).toBeGreaterThan(9)
  const dnevna = await vrijeme()
  await idiNa(page, 1.3)
  await expect.poll(vrijeme).toBeLessThan(dnevna - 3)
})

test('US3.2: kad film ne stigne, prolazak radi sa slikama', async ({ page }) => {
  await page.route('**/*.mp4', (r) => r.abort())
  await page.goto('/kuce/lipa')
  await idiNa(page, 2.4)
  await expect(mjesto(page)).toHaveText('Trpeza')
  await expect(page.locator('#prolazak video')).toHaveCount(0)
  await expect(page.locator('#prolazak')).not.toHaveClass(/film/)
  await expect.poll(() => kadar(page).evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0)
})

test('US3.3: promjena stila mijenja film, a mjesto ostaje', async ({ page }) => {
  await page.goto('/kuce/lipa')
  await idiNa(page, 3.3)
  const film = page.locator('#prolazak video')
  for (const [ime, fajl] of [
    ['Orah i kamen', /orah/],
    ['Gradski', /gradski/],
  ] as const) {
    await page.locator('#prolazak').getByRole('button', { name: ime }).click()
    await expect(film).toHaveAttribute('data-film', fajl)
    await expect(page.locator('#prolazak')).toHaveClass(/film/, { timeout: 15000 })
    // čim se film pokaže, stoji u dnevnoj sobi: ne putuje od ulaza
    expect(await film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(8)
    await expect(mjesto(page)).toHaveText('Dnevna soba')
  }
})
