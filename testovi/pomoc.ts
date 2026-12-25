import { expect, type Page } from '@playwright/test'

/** Otvara stranicu i čeka da se kuća oboji. Test pada ako konzola prijavi grešku. */
export async function otvori(page: Page, adresa: string, { boji = true } = {}) {
  const greske: string[] = []
  page.on('console', (p) => p.type() === 'error' && greske.push(p.text()))
  page.on('pageerror', (g) => greske.push(g.message))
  await page.goto(adresa)
  if (boji) await expect(page.locator('#pozornica')).toHaveClass(/spremna/)
  return greske
}
