import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import { otvori } from './pomoc'

const VERZIJA = '/upit?kuca=lipa&mjesto=more&fasada=grafit&obloga=orah&stil=gradski'

/** Server se ne poziva: test sam odgovara, da nijedan mejl ne ode. */
async function odgovaraj(page: Page, status: number, tijelo: object = {}) {
  const poslato: Record<string, unknown>[] = []
  await page.route('**/api/upit', async (r) => {
    poslato.push(r.request().postDataJSON())
    await r.fulfill({ status, json: tijelo })
  })
  return poslato
}
/** Širina prema visini: kuća mora stati u sliku cijela, a ne razvučena u visinu. */
const odnos = (page: Page, slika: string) =>
  page.locator(slika).evaluate((e) => e.getBoundingClientRect().width / e.getBoundingClientRect().height)
async function popuni(page: Page) {
  await page.fill('#ime', 'Proba Probić')
  await page.fill('#kontakt', '+382 60 000 000')
  await page.fill('#mjestoGradnje', 'Nikšić')
  await page.fill('#poruka', 'Kad možete doći?')
}

test('US2.1 i US2.7: cijene u oba paketa prate izbore, i vidi se da su primjer', async ({ page }) => {
  await otvori(page, '/kuce/lipa?fasada=grafit&stolarija=orah')
  const siva = page.locator('[data-paket=siva]')
  const kljuc = page.locator('[data-paket=kljuc]')
  await expect(kljuc.locator('.doplata')).toContainText('79.800 €')
  await expect(siva.locator('.doplata')).toContainText('55.400 €')
  await expect(siva.locator('.doplata')).not.toContainText('Fasada')
  await siva.locator('button').click()
  await expect(siva).toHaveClass(/moj/)
  await expect(page.locator('#iznos')).toHaveText('55.400 €')
  await expect(page.locator('#ukupno')).toHaveText(/55\.400 €\s*Siva faza, primjer cijene/)
  await expect(page).toHaveURL(/paket=siva/)
  await expect(kljuc.locator('img')).toHaveAttribute('src', /^data:image\/jpeg/)
  for (const slika of ['[data-paket=siva] img', '[data-paket=kljuc] img'])
    expect(await odnos(page, slika)).toBeGreaterThan(1.5)
})

test('US2.2: na upitu su kuća, izbori, cijena i slika u boji već upisani', async ({ page }) => {
  await otvori(page, '/kuce/lipa?mjesto=more&fasada=grafit&obloga=orah&stil=gradski')
  await page.locator('.dok a.dugme').click()
  await expect(page).toHaveURL(/\/upit\?/)
  await expect(page.locator('#ime-kuce')).toHaveText('Lipa')
  for (const x of ['Uz more', 'Grafit', 'Orah', 'Antracit', 'Gradski'])
    await expect(page.locator('#stavke')).toContainText(x)
  await expect(page.locator('#novac')).toContainText('Okvirno, primjer')
  await expect(page.locator('#novac')).toContainText('79.300 €')
  await expect(page.locator('#slika-kuce')).toHaveAttribute('src', /^data:image\/jpeg/)
  expect(await odnos(page, '#slika-kuce')).toBeGreaterThan(1.5)
  await page.locator('#promijeni').click()
  await expect(page).toHaveURL(/\/kuce\/lipa\?.*fasada=grafit/)
})

test('US2.3: poslat upit nosi izbore bez iznosa, a kupac dobija potvrdu', async ({ page }) => {
  const greske = await otvori(page, VERZIJA, { boji: false })
  const poslato = await odgovaraj(page, 200, { ok: true })
  await popuni(page)
  await page.click('#posalji')
  await expect(page.locator('#poslato')).toBeVisible()
  await expect(page.locator('#poslato')).toBeFocused()
  await expect(page.locator('#hvala')).toHaveText('Hvala, Proba. Javljamo se na +382 60 000 000.')
  await expect(page.locator('#obrazac')).toBeHidden()
  expect(poslato).toHaveLength(1)
  expect(poslato[0]).toMatchObject({
    kuca: 'lipa',
    ime: 'Proba Probić',
    mjestoGradnje: 'Nikšić',
    web: '',
    izbori: { mjesto: 'more', fasada: 'grafit', obloga: 'orah', krov: 'antracit', paket: 'kljuc', stil: 'gradski' },
  })
  expect(JSON.stringify(poslato[0])).not.toContain('79')
  expect(page.url()).not.toContain('Prob')
  expect(greske).toEqual([])
})

test('demo: bez podešenog slanja piše da upit nije poslat', async ({ page }) => {
  await otvori(page, VERZIJA, { boji: false })
  await odgovaraj(page, 200, { ok: true, demo: true })
  await popuni(page)
  await page.click('#posalji')
  await expect(page.locator('#poslat-naslov')).toHaveText('Upit je spreman')
  await expect(page.locator('#hvala')).toContainText('demo sajt, pa upit nije poslat')
  await expect(page.locator('#stigli')).toBeHidden()
})

test('US2.4: WhatsApp, Viber i kopiranje nose isti sažetak', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await otvori(page, VERZIJA, { boji: false })
  for (const [veza, kljuc] of [
    ['#whatsapp', 'text='],
    ['#viber', '='],
  ] as const) {
    const adresa = decodeURIComponent((await page.locator(veza).getAttribute('href')) ?? '')
    expect(adresa).toContain(kljuc)
    for (const x of ['Kuća Lipa', 'Fasada: Grafit', 'Okvirno, primjer: 79.300 €', '/kuce/lipa?mjesto=more'])
      expect(adresa).toContain(x)
  }
  await page.click('#kopiraj')
  await expect(page.locator('#kopiraj')).toHaveText('Kopirano')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Enterijer: Gradski')
})

test('US2.5: prazan i neispravan upit pokazuje šta fali, a uneseno ostaje', async ({ page }) => {
  await otvori(page, VERZIJA, { boji: false })
  const poslato = await odgovaraj(page, 200, { ok: true })
  await page.fill('#ime', 'Proba')
  await page.fill('#kontakt', 'abc')
  await page.click('#posalji')
  await expect(page.locator('#kontakt')).toBeFocused()
  await expect(page.locator('#kontakt-greska')).toContainText('Upiši telefon')
  await expect(page.locator('#mjestoGradnje-greska')).toContainText('Upiši grad')
  await expect(page.locator('#ime')).toHaveValue('Proba')
  await page.fill('#kontakt', '060 000 000')
  await expect(page.locator('#kontakt-greska')).toBeEmpty()
  expect(poslato).toHaveLength(0)
})

test('server ne radi, previše upita i greška sa servera: podaci ostaju na stranici', async ({ page }) => {
  await otvori(page, VERZIJA, { boji: false })
  await popuni(page)
  for (const [status, tijelo, mjesto, poruka] of [
    [502, {}, '#opsta', 'Upit nije poslat'],
    [429, {}, '#opsta', 'previše upita'],
    [400, { greske: { kontakt: 'fali' } }, '#kontakt-greska', 'Upiši telefon'],
  ] as const) {
    await page.unroute('**/api/upit')
    await odgovaraj(page, status, tijelo)
    await page.click('#posalji')
    await expect(page.locator(mjesto)).toContainText(poruka)
    await expect(page.locator('#posalji')).toBeEnabled()
    await expect(page.locator('#poruka')).toHaveValue('Kad možete doći?')
  }
  await page.unroute('**/api/upit')
  await page.route('**/api/upit', (r) => r.abort())
  await page.click('#posalji')
  await expect(page.locator('#opsta')).toContainText('Upit nije poslat')
})

test('kartica bez pune stranice, i nepoznata kuća', async ({ page }) => {
  const poslato = await odgovaraj(page, 200, { ok: true })
  await otvori(page, '/upit?kuca=bor', { boji: false })
  await expect(page.locator('#ime-kuce')).toHaveText('Bor')
  await expect(page.locator('#novac')).toContainText('63.000 €')
  await expect(page.locator('#slika-kuce')).toHaveCount(0)
  await expect(page.locator('#promijeni')).toHaveAttribute('href', '/kuce')
  await popuni(page)
  await page.click('#posalji')
  await expect(page.locator('#poslato')).toBeVisible()
  expect(poslato[0]).toMatchObject({ kuca: 'bor' })
  expect(poslato[0]).not.toHaveProperty('izbori')
  await page.goto('/upit?kuca=nema&fasada=toString')
  await expect(page.locator('#ime-kuce')).toHaveText('Lipa')
  await expect(page.locator('#stavke')).toContainText('Bijela')
})

test('pravi server: odbija neispravan upit i drugu adresu, a robota ne odaje', async ({ request, baseURL }) => {
  const posalji = (data: object, origin = baseURL ?? '') => request.post('/api/upit', { data, headers: { origin } })
  const neispravan = await posalji({ kuca: 'lipa', otvoreno: 9000 })
  expect(neispravan.status()).toBe(400)
  expect((await neispravan.json()).greske).toMatchObject({ ime: 'fali', kontakt: 'fali' })
  expect((await posalji({}, 'https://drugi.primjer')).status()).toBe(403)
  expect(await (await posalji({ web: 'x' })).json()).toMatchObject({ ok: true })
})

test('pristupačnost i širina: kuća, upit i privatnost', async ({ page }) => {
  for (const adresa of ['/kuce/lipa', VERZIJA, '/upit?kuca=bor', '/privatnost']) {
    await otvori(page, adresa, { boji: false })
    if (adresa === VERZIJA) await page.click('#posalji')
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map((v) => `${adresa} ${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  }
})
