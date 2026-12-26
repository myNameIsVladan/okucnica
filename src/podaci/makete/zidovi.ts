import type { Otvor, Zid } from './tipovi'

type Osa = 'x' | 'y'
/** Fajl iz izrada/zidovi.py; isti čita i Blender, pa se maketa i fotografija kuće slažu. */
export interface FajlZidova {
  spoljni: unknown[][]
  unutra: unknown[][]
}

export function zidovi(f: FajlZidova, sprat = 0): Zid[] {
  const spoljni = f.spoljni
    .filter((z) => z[7] === sprat)
    .map(([osa, a, b, l0, l1, , otvori]) => [osa as Osa, a, b, l0, l1, otvori as Otvor[]] as Zid)
  const unutra = f.unutra
    .filter((z) => z[6] === sprat)
    .map(([osa, a, b, l0, l1, otvori]) => [osa as Osa, a, b, l0, l1, otvori as Otvor[]] as Zid)
  return [...spoljni, ...unutra]
}
