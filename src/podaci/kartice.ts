import type { Kartica } from './tipovi'

// Primjer ponude: imena, površine i cijene su izmišljeni i tako označeni na sajtu.
export const KARTICE: Kartica[] = [
  { oznaka: 'lipa', ime: 'Lipa', m2: 130, sobe: 3, tip: 'prizemna', cijenaOd: 78000, puna: true },
  { oznaka: 'dunja', ime: 'Dunja', m2: 68, sobe: 2, tip: 'prizemna', cijenaOd: 41000, puna: true },
  { oznaka: 'orah', ime: 'Orah', m2: 115, sobe: 3, tip: 'prizemna', cijenaOd: 71000, puna: true },
  { oznaka: 'breza', ime: 'Breza', m2: 150, sobe: 4, tip: 'sprat', cijenaOd: 92000, puna: true },
  { oznaka: 'tresnja', ime: 'Trešnja', m2: 48, sobe: 1, tip: 'prizemna', cijenaOd: 29500, puna: false },
  { oznaka: 'jasen', ime: 'Jasen', m2: 56, sobe: 2, tip: 'potkrovlje', cijenaOd: 34500, puna: false },
  { oznaka: 'kesten', ime: 'Kesten', m2: 84, sobe: 3, tip: 'prizemna', cijenaOd: 50500, puna: false },
  { oznaka: 'javor', ime: 'Javor', m2: 96, sobe: 3, tip: 'potkrovlje', cijenaOd: 57500, puna: false },
  { oznaka: 'bor', ime: 'Bor', m2: 104, sobe: 3, tip: 'potkrovlje', cijenaOd: 63000, puna: false },
  { oznaka: 'hrast', ime: 'Hrast', m2: 122, sobe: 4, tip: 'prizemna', cijenaOd: 73500, puna: false },
  { oznaka: 'jela', ime: 'Jela', m2: 138, sobe: 4, tip: 'sprat', cijenaOd: 84000, puna: false },
  { oznaka: 'brijest', ime: 'Brijest', m2: 168, sobe: 5, tip: 'sprat', cijenaOd: 103000, puna: false },
]

export const kartica = (oznaka: string) => KARTICE.find((k) => k.oznaka === oznaka)

/** Izbor po veličini u ponudi, u m². */
export const VELICINE = { mala: [0, 70], srednja: [71, 110], velika: [111, Number.POSITIVE_INFINITY] } as const
export type Velicina = keyof typeof VELICINE
export const TIPOVI = ['prizemna', 'potkrovlje', 'sprat'] as const

/** Kuće koje odgovaraju izboru; prazan izbor znači sve. */
export const izaberiKuce = (velicina: string, tip: string) => {
  const [od, doMjere] = VELICINE[velicina as Velicina] ?? [0, Number.POSITIVE_INFINITY]
  return KARTICE.filter((k) => k.m2 >= od && k.m2 <= doMjere && (!tip || k.tip === tip))
}
