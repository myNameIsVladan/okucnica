import naznake from '../podaci/naznake.json'
import type { PunaKuca, Stil } from '../podaci/tipovi'

/** Prostorija bez slike u izabranom stilu (garaža je ista u svakom) uzima prvi stil koji postoji. */
const stilSlike = (kuca: PunaKuca, oznaka: string, stil: Stil): Stil => {
  const ima = kuca.slikeSoba[oznaka]
  return !ima?.length || ima.includes(stil) ? stil : ima[0]
}

/** Manja fotografija sobe uz osnovu, u izabranom stilu. */
export function slikaSobe(kuca: PunaKuca, oznaka: string, stil: Stil): { src: string; stil: Stil } | null {
  const put = `/media/${kuca.oznaka}`
  if (oznaka === 'dnevna') return { src: `${put}/stilovi/${stil}-900.webp`, stil }
  if (!kuca.slikeSoba[oznaka]?.length) return null
  const s = stilSlike(kuca, oznaka, stil)
  return { src: `${put}/sobe/${oznaka}-${s}-900.webp`, stil: s }
}

/** Film obilaska: na telefonu samo sredina kadra, pa je fajl mnogo manji. */
export const filmPuta = (kuca: PunaKuca, stil: Stil, telefon: boolean) =>
  `/media/${kuca.oznaka}/prolazak/${stil}${telefon ? '-telefon' : ''}.mp4`

/** Prostorija preko cijelog ekrana i u galeriji. */
export function slikaPuta(kuca: PunaKuca, mjesto: string, stil: Stil) {
  const ime = `${mjesto}-${stilSlike(kuca, mjesto, stil)}`
  const put = `/media/${kuca.oznaka}/prolazak/${ime}`
  // sitna mutna slika u samoj stranici: na sporoj mreži se odmah vidi prostorija, a ne prazan okvir
  const sitna = (naznake as Record<string, Record<string, string>>)[kuca.oznaka]?.[ime]
  return {
    naznaka: sitna ? `url(data:image/webp;base64,${sitna})` : 'none',
    /** Za telefon držan uspravno: cijela prostorija, a ne samo sredina široke slike. */
    uspravna: kuca.uspravne.includes(mjesto) ? `${put}-uspravno.webp` : null,
    src: `${put}.webp`,
    srcset: `${put}-640.webp 640w, ${put}-1100.webp 1100w, ${put}.webp 1672w`,
  }
}
