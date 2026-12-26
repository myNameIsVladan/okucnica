import { en } from './en'
import { me, type Tekst } from './me'

export type { Tekst }
export type Jezik = 'me' | 'en'

const JEZICI: Record<Jezik, Tekst> = { me, en }
export const JEZIK_STRANE = Object.keys(JEZICI) as Jezik[]

/** Stranica bez oznake u adresi je na našem jeziku; engleske su pod /en. */
export const jezikIz = (oznaka: string | undefined): Jezik => (oznaka === 'en' ? 'en' : 'me')
export const parametar = (jezik: Jezik) => (jezik === 'me' ? undefined : jezik)

export const tekst = (jezik: Jezik = 'me') => JEZICI[jezik]

/** Tekstovi na jeziku otvorene stranice, za kod u pregledaču. */
export const tekstStranice = () => tekst(jezikIz(document.documentElement.lang))

/** Adresa iste stranice na traženom jeziku: adresa('en', '/kuce') je /en/kuce. */
export const adresa = (jezik: string, staza: string) =>
  jezikIz(jezik) === 'en' ? `/en${staza.replace(/^\/(?=#|$)/, '')}` : staza

/** Obrnuto od adrese: /en/kuce i /en/kuce.html su /kuce. */
export const stazaBezJezika = (put: string) =>
  put
    .replace(/\.html$/, '')
    .replace(/^\/en(?=\/|$)/, '')
    .replace(/\/(index)?$/, '') || '/'

/** Oblik riječi uz broj: 1 kuća, 2 kuće, 5 kuća. */
export const uzBroj = (oblici: Record<string, string>, n: number, jezik: string) =>
  popuni(oblici[new Intl.PluralRules(jezik).select(n)] ?? oblici.other, { n: String(n) })

/** Umeće vrijednosti u rečenicu: popuni('Otvori: {kuca}', { kuca: 'Lipa' }). */
export const popuni = (recenica: string, vrijednosti: Record<string, string>) =>
  recenica.replace(/\{(\w+)\}/g, (sve, ime) => vrijednosti[ime] ?? sve)
