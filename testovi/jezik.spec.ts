import { expect, test } from '@playwright/test'
import { KARTICE } from '../src/podaci/kartice'
import { KUCE } from '../src/podaci/kuce'
import { en } from '../src/tekst/en'
import { me } from '../src/tekst/me'
import { otvori } from './pomoc'

const kuce = Object.keys(KUCE)
const strane = [
  '',
  '/kuce',
  '/upit',
  '/upit?kuca=bor',
  '/privatnost',
  ...kuce.flatMap((k) => [`/kuce/${k}`, `/nacrt/${k}`, `/obilazak/${k}`]),
]

/** Svi tekstovi iz fajla, bez onih koji su isti na oba jezika. */
const recenice = (t: unknown): string[] =>
  typeof t === 'string' ? [t] : Object.values(t as object).flatMap((x) => recenice(x))
const engleski = new Set(recenice(en))
const nasi = recenice(me)
  .filter((r) => !engleski.has(r) && r !== me.jezik)
  .map((r) => r.replace(/\{\w+\}/g, '').trim())
  .filter((r) => r.length > 6)

for (const s of strane)
  test(`US7: engleska strana ${s || '/'} nema tekst na našem jeziku`, async ({ page }, info) => {
    test.skip(info.project.name === 'telefon', 'isti sadržaj na obje širine')
    const greske = await otvori(page, `/en${s}`, { boji: false })
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    const sve = await page.evaluate(() => {
      const kopija = document.documentElement.cloneNode(true) as HTMLElement
      for (const x of kopija.querySelectorAll('script, style, .drugi-jezik')) x.remove()
      const osobine = [...kopija.querySelectorAll('*')].flatMap((e) =>
        ['alt', 'aria-label', 'placeholder', 'content', 'title'].map((a) => e.getAttribute(a) ?? ''),
      )
      return [kopija.textContent, ...osobine].join('\n').replaceAll('Okućnica', '')
    })
    expect(nasi.filter((r) => sve.includes(r))).toEqual([])
    const bezImena = [...KARTICE.map((k) => k.ime), 'Crnogorski'].reduce((t, ime) => t.replaceAll(ime, ''), sve)
    expect(bezImena.match(/\S*[čćžšđ]\S*/gi)).toBeNull()
    // veze ostaju na engleskom
    const veze = await page
      .locator('a[href^="/"]:not(.drugi-jezik)')
      .evaluateAll((a) => a.map((x) => x.getAttribute('href') ?? ''))
    expect(veze.filter((v) => !/^\/en(\/|#|\?|$)/.test(v))).toEqual([])
    expect(greske).toEqual([])
  })

test('US7.1: promjena jezika ostaje na istoj stranici i čuva izbore', async ({ page }) => {
  await otvori(page, '/kuce/lipa?mjesto=more&fasada=grafit', { boji: false })
  await page.locator('.vrh .drugi-jezik').click()
  await expect(page).toHaveURL(/\/en\/kuce\/lipa\?mjesto=more&fasada=grafit$/)
  await expect(page.locator('[data-izbor=fasada][value=grafit]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#iznos')).toHaveText('€78,400')
  await page.locator('.vrh .drugi-jezik').click()
  await expect(page).toHaveURL(/\/kuce\/lipa\?mjesto=more&fasada=grafit$/)
  await expect(page.locator('#iznos')).toHaveText('78.400 €')
})
