import type { Prostorija, PunaKuca } from '../podaci/tipovi'

export const povrsina = (soba: Prostorija) =>
  soba.dijelovi.reduce((zbir, [x0, x1, y0, y1]) => zbir + (x1 - x0) * (y1 - y0), 0)

export const ukupno = (sobe: Prostorija[]) => sobe.reduce((z, soba) => z + povrsina(soba), 0)

/** Korisna površina u kući sa garažom, površina napolju i ono što zauzimaju zidovi. */
export function zbir(kuca: PunaKuca) {
  const napolju = ukupno(kuca.prostorije.filter((s) => s.zona === 'napolju'))
  const unutra = ukupno(kuca.prostorije.filter((s) => s.zona !== 'napolju'))
  return { unutra, napolju, zidovi: kuca.bruto - unutra - napolju }
}

export const broj = (n: number, jezik = 'me') => n.toFixed(1).replace('.', jezik === 'en' ? '.' : ',')
