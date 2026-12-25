import type { PunaKuca, Stil } from '../podaci/tipovi'

/** Fotografija sobe u izabranom stilu; ako je nema, u prvom stilu koji postoji. */
export function slikaSobe(kuca: PunaKuca, oznaka: string, stil: Stil): { src: string; stil: Stil } | null {
  const put = `/media/${kuca.oznaka}`
  if (oznaka === 'dnevna') return { src: `${put}/stilovi/${stil}-900.webp`, stil }
  const ima = kuca.slikeSoba[oznaka]
  if (!ima?.length) return null
  const s = ima.includes(stil) ? stil : ima[0]
  return { src: `${put}/sobe/${oznaka}-${s}-900.webp`, stil: s }
}

/** Film prolaska: na telefonu samo sredina kadra, pa je fajl mnogo manji. */
export const filmPuta = (kuca: PunaKuca, stil: Stil, telefon: boolean) =>
  `/media/${kuca.oznaka}/prolazak/${stil}${telefon ? '-telefon' : ''}.mp4`

/** Kadar sa puta kroz kuću, za telefon i za računar. */
export function slikaPuta(kuca: PunaKuca, mjesto: string, stil: Stil) {
  const put = `/media/${kuca.oznaka}/prolazak/${mjesto}-${stil}`
  return { src: `${put}.webp`, srcset: `${put}-1100.webp 1100w, ${put}.webp 1672w` }
}
