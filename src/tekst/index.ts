import { me, type Tekst } from './me'

export type { Tekst }
export type Jezik = 'me'

const JEZICI: Record<Jezik, Tekst> = { me }

export const tekst = (jezik: Jezik = 'me') => JEZICI[jezik]

/** Tekstovi na jeziku otvorene stranice, za kod u pregledaču. */
export const tekstStranice = () => tekst()

/** Oblik riječi uz broj: 1 kuća, 2 kuće, 5 kuća. */
export const uzBroj = (oblici: Record<string, string>, n: number, jezik: string) =>
  popuni(oblici[new Intl.PluralRules(jezik).select(n)] ?? oblici.other, { n: String(n) })

/** Umeće vrijednosti u rečenicu: popuni('Otvori: {kuca}', { kuca: 'Lipa' }). */
export const popuni = (recenica: string, vrijednosti: Record<string, string>) =>
  recenica.replace(/\{(\w+)\}/g, (sve, ime) => vrijednosti[ime] ?? sve)
