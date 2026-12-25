import { BOJE, DIJELOVI, MJESTA, PAKETI, prvaBoja } from '../podaci/boje'
import type { Izbori, PunaKuca } from '../podaci/tipovi'

export const KLJUCEVI = ['mjesto', ...DIJELOVI, 'paket', 'stil'] as const satisfies readonly (keyof Izbori)[]

export const podrazumijevano = (kuca: PunaKuca): Izbori => ({
  mjesto: 'ravnica',
  fasada: prvaBoja('fasada'),
  obloga: prvaBoja('obloga'),
  krov: prvaBoja('krov'),
  stolarija: prvaBoja('stolarija'),
  paket: 'kljuc',
  stil: kuca.stilovi[0],
})

const dozvoljeno = (kljuc: keyof Izbori, kuca: PunaKuca): readonly string[] => {
  if (kljuc === 'mjesto') return MJESTA
  if (kljuc === 'paket') return PAKETI
  if (kljuc === 'stil') return kuca.stilovi
  return Object.keys(BOJE[kljuc])
}

/** Izbori iz adrese. Nepoznata ili prazna vrijednost prelazi na podrazumijevanu. */
export function procitaj(upit: string | URLSearchParams, kuca: PunaKuca): Izbori {
  const p = new URLSearchParams(upit)
  const iz = Object.fromEntries(
    KLJUCEVI.map((k) => [k, p.get(k) ?? '']).filter(([k, v]) => dozvoljeno(k as keyof Izbori, kuca).includes(v)),
  )
  return { ...podrazumijevano(kuca), ...iz }
}

/** Nastavak adrese sa izborima; podrazumijevani se izostavljaju da link ostane kratak. */
export function upisi(izbori: Izbori, kuca: PunaKuca): string {
  const prvi = podrazumijevano(kuca)
  const p = new URLSearchParams(KLJUCEVI.filter((k) => izbori[k] !== prvi[k]).map((k) => [k, izbori[k]]))
  return p.size ? `?${p}` : ''
}
