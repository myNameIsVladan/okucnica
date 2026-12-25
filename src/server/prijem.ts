import { kartica } from '../podaci/kartice'
import { KUCE } from '../podaci/kuce'
import { jeMejl } from '../racun/polja'
import { sazetak } from '../racun/sazetak'
import { greske, type Upit, upit } from '../racun/upit'
import { tekst } from '../tekst'

const NAJVISE_BAJTOVA = 16 * 1024
const NAJVISE_NA_SAT = 5
const SAT = 3_600_000
/** Čovjek ne popuni obrazac za manje od dvije sekunde. */
const NAJBRZE = 2000

export interface Mejl {
  from: string
  to: string
  reply_to?: string
  subject: string
  text: string
}
export interface Okolina {
  sajt: string
  prima: string
  salje: string
  /** null: sajt je demo, upit se provjeri i ne šalje nikome. */
  posalji: ((mejl: Mejl) => Promise<void>) | null
  sada?: () => number
  zapis?: (ishod: string) => void
}

const odgovor = (status: number, tijelo: object = {}) =>
  Response.json(tijelo, { status, headers: { 'cache-control': 'no-store' } })

/** Čita tijelo najviše do granice, da veliki zahtjev ne zauzme memoriju. */
async function procitajTijelo(zahtjev: Request): Promise<string | null> {
  if (Number(zahtjev.headers.get('content-length') ?? 0) > NAJVISE_BAJTOVA) return null
  const dijelovi: Uint8Array[] = []
  let ukupno = 0
  const citac = zahtjev.body?.getReader()
  while (citac) {
    const { done, value } = await citac.read()
    if (done) break
    ukupno += value.length
    if (ukupno > NAJVISE_BAJTOVA) {
      await citac.cancel()
      return null
    }
    dijelovi.push(value)
  }
  return new TextDecoder().decode(Buffer.concat(dijelovi))
}

const istaAdresa = (zahtjev: Request) => {
  try {
    return new URL(zahtjev.headers.get('origin') ?? '').host === zahtjev.headers.get('host')
  } catch {
    return false
  }
}

const uRedu = (v: string) => v.trim().replace(/\s+/g, ' ')

export function napraviMejl(u: Upit, o: Pick<Okolina, 'sajt' | 'prima' | 'salje'>): Mejl {
  const k = kartica(u.kuca)
  if (!k) throw new Error('Nepoznata kuća')
  const s = sazetak(k, KUCE[u.kuca], u.izbori ?? null, tekst('me'), o.sajt)
  const iznos = s.novac[s.novac.length - 1].vrijednost
  const [ime, kontakt, mjesto] = [u.ime, u.kontakt, u.mjestoGradnje].map(uRedu)
  return {
    from: o.salje,
    to: o.prima,
    ...(jeMejl(kontakt) && { reply_to: kontakt }),
    subject: `Okućnica upit: ${k.ime}, ${iznos}, ${mjesto}`,
    text: [
      `Ime: ${ime}`,
      `Kontakt: ${kontakt}`,
      `Gradi: ${mjesto}`,
      `Jezik: ${u.jezik === 'en' ? 'engleski' : 'crnogorski'}`,
      ...(u.poruka.trim() ? ['', 'Poruka:', u.poruka.trim()] : []),
      '',
      s.tekst,
      '',
      'Cijena je primjer. Podatke obrisati najkasnije 90 dana od slanja.',
    ].join('\n'),
  }
}

/** Prima upite. Broj poslatih po adresi pamti se samo u memoriji, najviše sat vremena. */
export function napraviPrijem(o: Okolina) {
  const sada = o.sada ?? Date.now
  const zapis = o.zapis ?? ((ishod) => console.info(`${new Date().toISOString()} upit: ${ishod}`))
  const poslati = new Map<string, number[]>()

  return async function primi(zahtjev: Request, adresa: string): Promise<Response> {
    const kraj = (status: number, ishod: string, tijelo?: object) => {
      zapis(ishod)
      return odgovor(status, tijelo)
    }
    if (!istaAdresa(zahtjev)) return kraj(403, 'druga adresa')
    if (!zahtjev.headers.get('content-type')?.startsWith('application/json')) return kraj(415, 'nije json')
    const tijelo = await procitajTijelo(zahtjev)
    if (tijelo === null) return kraj(413, 'preveliko')
    let podaci: unknown
    try {
      podaci = JSON.parse(tijelo)
    } catch {
      return kraj(400, 'nije json', { greske: { upit: 'fali' } })
    }
    const { web, otvoreno } = (podaci ?? {}) as { web?: unknown; otvoreno?: unknown }
    // robot dobija isti odgovor kao i kupac, ali se njegov upit ne šalje
    const uspjeh = o.posalji ? { ok: true } : { ok: true, demo: true }
    if (web || typeof otvoreno !== 'number' || otvoreno < NAJBRZE) return kraj(200, 'robot', uspjeh)
    const u = upit.safeParse(podaci)
    if (!u.success) return kraj(400, 'neispravan', { greske: greske(u.error) })

    if (!o.posalji) return kraj(200, 'demo, nije poslat', uspjeh)

    const t = sada()
    for (const [a, v] of poslati) if (v.every((x) => t - x >= SAT)) poslati.delete(a)
    const skoro = (poslati.get(adresa) ?? []).filter((x) => t - x < SAT)
    if (skoro.length >= NAJVISE_NA_SAT) return kraj(429, 'previše')
    // mjesto se zauzima prije slanja, da istovremeni upiti ne preskoče granicu
    poslati.set(adresa, [...skoro, t])
    try {
      await o.posalji(napraviMejl(u.data, o))
      return kraj(200, 'poslat', uspjeh)
    } catch (g) {
      const preostali = [...(poslati.get(adresa) ?? [])]
      preostali.splice(preostali.indexOf(t), 1)
      poslati.set(adresa, preostali)
      return kraj(502, `nije poslat (${g instanceof Error ? g.message : 'nepoznato'})`)
    }
  }
}

/** Slanje preko Resenda. Greška nosi samo broj odgovora, bez podataka kupca. */
export const krozResend = (kljuc: string) => async (mejl: Mejl) => {
  let r: Response
  try {
    r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${kljuc}`, 'content-type': 'application/json' },
      body: JSON.stringify(mejl),
      signal: AbortSignal.timeout(10_000),
    })
  } catch {
    throw new Error('Resend ne odgovara')
  }
  if (!r.ok) throw new Error(`Resend ${r.status}`)
}
