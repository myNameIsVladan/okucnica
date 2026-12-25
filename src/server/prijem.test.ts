import { beforeEach, describe, expect, it } from 'vitest'
import { lipa } from '../podaci/kuce/lipa'
import { podrazumijevano } from '../racun/link'
import { type Mejl, napraviPrijem } from './prijem'

const dobar = {
  kuca: 'lipa',
  izbori: { ...podrazumijevano(lipa), fasada: 'grafit' },
  ime: 'Proba Probić',
  kontakt: 'proba@primjer.me',
  mjestoGradnje: 'Nikšić',
  poruka: 'Kad možete doći?',
  web: '',
  otvoreno: 20_000,
}
let mejlovi: Mejl[]
let zapisi: string[]
let vrijeme: number
let radi: boolean
let primi: ReturnType<typeof napraviPrijem>

beforeEach(() => {
  mejlovi = []
  zapisi = []
  vrijeme = 1_000_000
  radi = true
  primi = napraviPrijem({
    sajt: 'https://primjer.me',
    prima: 'firma@primjer.me',
    salje: 'sajt@primjer.me',
    sada: () => vrijeme,
    zapis: (z) => zapisi.push(z),
    posalji: async (m) => {
      if (!radi) throw new Error('Resend 500')
      mejlovi.push(m)
    },
  })
})
const posalji = (tijelo: unknown, zaglavlja: Record<string, string> = {}, adresa = '1.1.1.1') =>
  primi(
    new Request('https://primjer.me/api/upit', {
      method: 'POST',
      headers: { origin: 'https://primjer.me', host: 'primjer.me', 'content-type': 'application/json', ...zaglavlja },
      body: typeof tijelo === 'string' ? tijelo : JSON.stringify(tijelo),
    }),
    adresa,
  )

describe('prijem upita', () => {
  it('bez podešavanja je demo: ispravan upit prolazi, ništa se ne šalje, a odgovor to kaže', async () => {
    primi = napraviPrijem({ sajt: '', prima: '', salje: '', posalji: null, zapis: (z) => zapisi.push(z) })
    const r = await posalji(dobar)
    expect([r.status, await r.json()]).toEqual([200, { ok: true, demo: true }])
    expect((await posalji({ ...dobar, kontakt: '' })).status).toBe(400)
    expect(zapisi).toEqual(['demo, nije poslat', 'neispravan'])
  })

  it('šalje mejl sa svim izborima, a cijenu računa sam', async () => {
    const r = await posalji({ ...dobar, cijena: 1, ukupno: 1 })
    expect(r.status).toBe(200)
    expect(await r.json()).toEqual({ ok: true })
    expect(mejlovi).toHaveLength(1)
    expect(mejlovi[0]).toMatchObject({ to: 'firma@primjer.me', reply_to: 'proba@primjer.me' })
    expect(mejlovi[0].subject).toBe('Okućnica upit: Lipa, 78.400 €, Nikšić')
    for (const dio of [
      'Proba Probić',
      'Kad možete doći?',
      'Fasada: Grafit',
      'https://primjer.me/kuce/lipa?fasada=grafit',
    ])
      expect(mejlovi[0].text).toContain(dio)
  })
  it('novi red u polju ne može da doda svoje redove ni u naslov ni u kontakt', async () => {
    await posalji({ ...dobar, mjestoGradnje: 'Bar\r\nBcc: neko@drugi.me', ime: 'Ana\nKontakt: lažni' })
    expect(mejlovi[0].subject).not.toMatch(/[\r\n]/)
    expect(mejlovi[0].text).toContain('Ime: Ana Kontakt: lažni\n')
  })
  it('neispravno polje vraća 400 i kod uz polje', async () => {
    const r = await posalji({ ...dobar, kontakt: 'x' })
    expect(r.status).toBe(400)
    expect(await r.json()).toEqual({ greske: { kontakt: 'fali' } })
  })
  it.each([{ web: 'http://spam' }, { otvoreno: 300 }, { otvoreno: undefined }])(
    'robotu odgovara isto, ali ne šalje: %o',
    async (x) => {
      const r = await posalji({ ...dobar, ...x })
      expect([r.status, await r.json()]).toEqual([200, { ok: true }])
      expect(mejlovi).toHaveLength(0)
    },
  )
  it('šesti upit u satu odbija, ali ne sa druge adrese ni poslije sat vremena', async () => {
    for (let i = 0; i < 5; i++) expect((await posalji(dobar)).status).toBe(200)
    expect((await posalji(dobar)).status).toBe(429)
    expect((await posalji(dobar, {}, '2.2.2.2')).status).toBe(200)
    vrijeme += 3_600_000
    expect((await posalji(dobar)).status).toBe(200)
  })
  it('neuspjelo slanje vraća 502 i ne troši dozvoljeni broj', async () => {
    radi = false
    for (let i = 0; i < 6; i++) expect((await posalji(dobar)).status).toBe(502)
    radi = true
    expect((await posalji(dobar)).status).toBe(200)
  })
  it('odbija drugu adresu, preveliko tijelo i ono što nije JSON', async () => {
    expect((await posalji(dobar, { origin: 'https://drugi.me' })).status).toBe(403)
    expect((await posalji({ ...dobar, poruka: 'x'.repeat(17_000) })).status).toBe(413)
    expect((await posalji('{')).status).toBe(400)
    expect((await posalji('null')).status).toBe(200) // bez vremena otvaranja: robot
    expect((await posalji(dobar, { 'content-type': 'text/plain' })).status).toBe(415)
    expect(mejlovi).toHaveLength(0)
  })
  it('zapis nema lične podatke', async () => {
    await posalji(dobar)
    radi = false
    await posalji(dobar)
    expect(zapisi).toEqual(['poslat', 'nije poslat (Resend 500)'])
  })
})
