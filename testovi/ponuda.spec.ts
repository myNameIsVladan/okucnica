import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('US6.1: dvanaest kuća, svaka sa slikom, imenom, površinom, sobama i cijenom', async ({ page }) => {
  await page.goto('/kuce')
  const kartice = page.locator('[data-kartica]')
  await expect(kartice).toHaveCount(12)
  for (const k of await kartice.all()) {
    await k.scrollIntoViewIfNeeded()
    await expect(k).toContainText(/\d+ m², \d spavać(a soba|e sobe|ih soba), (prizemna|sa potkrovljem|na sprat)/)
    await expect(k).toContainText(/od \d+\.\d{3} €/)
    await expect.poll(() => k.locator('img').evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0)
  }
})

test('US6.2: izbor po veličini i tipu ostaje u adresi, a prazan izbor nudi povratak', async ({ page }) => {
  await page.goto('/kuce')
  const vidljive = page.locator('[data-kartica]:visible')
  await page.getByText('do 70 m²', { exact: true }).click()
  await expect(vidljive).toHaveCount(3)
  await expect(page.locator('#broj')).toHaveText('3 kuće')
  await expect(page).toHaveURL(/velicina=mala/)
  await page.reload()
  await expect(vidljive).toHaveCount(3)
  await page.getByText('Na sprat', { exact: true }).click()
  await expect(vidljive).toHaveCount(0)
  await expect(page.locator('#prazno')).toBeVisible()
  await page.locator('#ponisti').click()
  await expect(vidljive).toHaveCount(12)
  await expect(page).toHaveURL(/\/kuce$/)
  await page.goto('/kuce?velicina=toString&tip=x')
  await expect(vidljive).toHaveCount(12)
})

test('US6.4: Lipa otvara svoju stranicu, a ostale upit sa upisanom kućom', async ({ page }) => {
  await page.goto('/kuce')
  await page.locator('[data-kartica=javor]').click()
  await expect(page.locator('#ime-kuce')).toHaveText('Javor')
  await page.goto('/')
  await page.locator('[data-kartica=lipa]').click()
  await expect(page).toHaveURL(/\/kuce\/lipa$/)
  await expect(page.locator('h1')).toHaveText('Lipa')
})

test('pristupačnost i širina: početna, ponuda i stranica koje nema', async ({ page }) => {
  for (const adresa of ['/', '/kuce', '/nema']) {
    await page.goto(adresa)
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map((v) => `${adresa} ${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  }
})
