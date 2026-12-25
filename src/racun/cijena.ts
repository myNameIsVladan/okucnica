import { DIJELOVI } from '../podaci/boje'
import type { Dio, Izbori, Paket, PunaKuca } from '../podaci/tipovi'

export interface Cijena {
  paket: Paket
  osnova: number
  doplate: { dio: Dio; boja: string; iznos: number }[]
  ukupno: number
}

/** Okvirna cijena (primjer). U sivoj fazi nema fasade ni obloge, pa se doplaćuje samo stolarija. */
export function cijena(kuca: PunaKuca, izbori: Izbori, paket = izbori.paket): Cijena {
  const doplate = DIJELOVI.filter((dio) => paket === 'kljuc' || dio === 'stolarija')
    .map((dio) => ({ dio, boja: izbori[dio], iznos: kuca.doplate[dio][izbori[dio]] ?? 0 }))
    .filter((d) => d.iznos > 0)
  const osnova = kuca.paketi[paket]
  return { paket, osnova, doplate, ukupno: doplate.reduce((zbir, d) => zbir + d.iznos, osnova) }
}

export const eur = (iznos: number) => `${String(iznos).replace(/\B(?=(\d{3})+$)/g, '.')} €`
