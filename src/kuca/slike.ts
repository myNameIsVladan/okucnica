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
