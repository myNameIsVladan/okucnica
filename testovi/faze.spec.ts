import { expect, type Page, test } from '@playwright/test'

/** Skrol na zadati dio faze (0 do 8). */
const idiNa = (page: Page, t: number) =>
  page.locator('#faze').evaluate((e: HTMLElement, t) => {
    const vrh = e.getBoundingClientRect().top + scrollY
    scrollTo({ top: vrh + ((e.offsetHeight - innerHeight) * t) / 8, behavior: 'instant' })
  }, t)
const naziv = (page: Page) => page.locator('#faze .naziv.sada h3')

test('US5: skrol gradi kuću u istom kadru, a nazad je vraća', async ({ page }) => {
  await page.goto('/')
  const slike = page.locator('.slojevi img')
  await expect(slike).toHaveCount(8)
  for (const [t, ime, dio] of [
    [0.3, 'Plac', 'Priprema i temelj'],
    [3.3, 'Ploča', 'Priprema i temelj'],
    [5.3, 'Krov', 'Siva faza'],
    [7.8, 'Gotova kuća', 'Ključ u ruke'],
    [2.3, 'Šalovanje', 'Priprema i temelj'],
  ] as const) {
    await idiNa(page, t)
    await expect(naziv(page)).toHaveText(ime)
    await expect(page.locator('.dijelovi .sada b')).toHaveText(dio)
    const podaci = page.locator('#faze dl.sada')
    for (const x of ['Traje', 'Radi', 'Obezbjeđuješ ti']) await expect(podaci).toContainText(x)
    const n = Math.floor(t)
    await expect(slike.nth(n)).toHaveCSS('opacity', '1')
    if (n < 7) await expect(slike.nth(n + 1)).toHaveCSS('opacity', '0')
  }
  // svih osam slika stoji na istom mjestu, pa se plac ne pomjera
  const mjesta = await slike.evaluateAll((l) => new Set(l.map((e) => JSON.stringify(e.getBoundingClientRect()))).size)
  expect(mjesta).toBe(1)
})

test('dugme faze vodi na tu fazu', async ({ page }) => {
  await page.goto('/')
  await idiNa(page, 0.2)
  await page.getByRole('button', { name: 'Zidovi', exact: true }).click()
  await expect(naziv(page)).toHaveText('Zidovi')
})

test('uz smanjeno kretanje i bez skripte faze su niz od osam slika sa opisom', async ({ browser, baseURL }) => {
  for (const uslov of [{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }] as const) {
    const c = await browser.newContext({ baseURL, ...uslov })
    const page = await c.newPage()
    await page.goto('/')
    await expect(page.locator('#faze article')).toHaveCount(8)
    await expect(page.locator('#faze article').last()).toContainText('predajemo ključ')
    await expect(page.locator('.gradnja')).toBeHidden()
    await c.close()
  }
})

test('veza „Faze gradnje“ sa druge stranice staje na početak faza', async ({ page }) => {
  await page.goto('/kuce')
  await page.locator('.vrh a[href="/#faze"]').click()
  await expect
    .poll(() => page.locator('#faze').evaluate((e) => Math.abs(Math.round(e.getBoundingClientRect().top))))
    .toBeLessThan(4)
})
