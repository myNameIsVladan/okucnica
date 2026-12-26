import { expect, test } from '@playwright/test'
import { otvori } from './pomoc'

// slika rastegnuta preko svoje veličine je mutna; najšire fotografije kuća imaju 1672 px
const NAJVISE = 1.25
for (const adresa of [
  '/',
  '/kuce',
  '/kuce/lipa',
  '/kuce/dunja',
  '/kuce/orah',
  '/kuce/breza',
  '/upit?kuca=lipa',
  '/obilazak/orah',
]) {
  test(`${adresa}: nijedna slika nije rastegnuta`, async ({ page }, info) => {
    test.setTimeout(60_000)
    if (info.project.name === 'racunar') await page.setViewportSize({ width: 1874, height: 912 })
    await otvori(page, adresa, { boji: false })
    const mutne = await page.evaluate(async (najvise) => {
      const lose: string[] = []
      for (const s of document.images) {
        if (!s.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
        s.scrollIntoView()
        await s.decode().catch(() => {})
        await new Promise((r) => setTimeout(r, 60))
        const prava = Object.assign(new Image(), { src: s.currentSrc })
        await prava.decode().catch(() => {})
        const { width, height } = s.getBoundingClientRect()
        const nacin = getComputedStyle(s).objectFit === 'cover' ? Math.max : Math.min
        const rast = nacin(width / prava.naturalWidth, height / prava.naturalHeight)
        if (rast > najvise)
          lose.push(
            `${s.currentSrc.replace(location.origin, '')} ${prava.naturalWidth}px na ${Math.round(width)}px, ${rast.toFixed(2)}x`,
          )
      }
      return lose
    }, NAJVISE)
    expect(mutne).toEqual([])
  })
}
