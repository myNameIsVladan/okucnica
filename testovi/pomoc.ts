import { expect, type Page } from '@playwright/test'

/** Otvara stranicu, prelazi preko kuće (tada kreće bojenje) i čeka da se oboji. Test pada ako konzola prijavi grešku. */
export async function otvori(page: Page, adresa: string, { boji = true } = {}) {
  const greske: string[] = []
  page.on('console', (p) => p.type() === 'error' && greske.push(p.text()))
  page.on('pageerror', (g) => greske.push(g.message))
  await page.goto(adresa)
  if (boji) {
    await page.locator('.spolja').dispatchEvent('pointerover')
    await expect(page.locator('#pozornica')).toHaveClass(/spremna/)
  }
  return greske
}
