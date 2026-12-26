import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { KUCE } from '../src/podaci/kuce'
import { otvori } from './pomoc'

const kuce = Object.keys(KUCE)
const strane = [
  '/',
  '/kuce',
  '/upit?kuca=lipa',
  '/privatnost',
  ...kuce.flatMap((k) => [`/kuce/${k}`, `/nacrt/${k}`, `/obilazak/${k}`]),
  '/en/kuce/lipa',
]

for (const s of strane) {
  test(`NFR-001: ${s} nema greške pristupačnosti`, async ({ page }) => {
    await otvori(page, s, { boji: false })
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
  })
  test(`NFR-002: ${s} se ne širi preko ekrana od 360 do 1920`, async ({ page }, info) => {
    test.skip(info.project.name === 'telefon', 'širine se mjere jednom')
    await otvori(page, s, { boji: false })
    for (const width of [360, 414, 768, 1024, 1366, 1920]) {
      await page.setViewportSize({ width, height: width < 700 ? 780 : 900 })
      const visak = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(visak, `širina ${width}`).toBeLessThanOrEqual(0)
    }
  })
}
