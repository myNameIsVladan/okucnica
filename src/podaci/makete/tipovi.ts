import type { Pravougaonik } from '../tipovi'

/** p = staklo od poda, w = prozor sa parapetom, u = ulazna vrata, g = garažna; bez oznake je prolaz ili sobna vrata. */
export type Otvor = [od: number, doMjere: number, vrsta?: 'p' | 'w' | 'u' | 'g', dno?: number, vrh?: number]
export type Zid = [osa: 'x' | 'y', od: number, doMjere: number, lice0: number, lice1: number, otvori?: Otvor[]]
export type Pod = 'parket' | 'plocice' | 'kamen' | 'beton'

export type Materijal =
  | 'zid'
  | 'rez'
  | 'hrast'
  | 'front'
  | 'ploca'
  | 'lan'
  | 'jastuk'
  | 'posteljina'
  | 'prekrivac'
  | 'rdja'
  | 'tepih'
  | 'crno'
  | 'keramika'
  | 'biljka'
  | 'biljka2'
  | 'saksija'
  | 'auto'
  | 'autostaklo'
  | 'guma'
  | 'plavo'
  | 'garaza'
  | 'metal'
  | 'voda'
  | 'staklo'

/** Komadi od kojih se slaže namještaj. Mjere su u metrima: x desno, y od ulice ka dvorištu, z nagore. */
export interface Alat {
  /** Visina na kojoj su zidovi presječeni. */
  visina: number
  /** zaobli zaobljuje uglove gledano odozgo, meko i gornju ivicu. */
  kvadar(
    m: Materijal,
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    z0: number,
    z1: number,
    zaobli?: number,
    meko?: number,
  ): void
  valjak(m: Materijal, x: number, y: number, r: number, z0: number, z1: number, rGore?: number): void
  lisce(x: number, y: number, z: number, r: number, listova: number, klica: number): void
  biljka(x: number, y: number, r: number, z: number, klica: number): void
  /** dx i dy kažu sa koje strane je naslon. */
  stolica(x: number, y: number, dx: number, dy: number, m?: Materijal): void
  krevet(
    uzglavlje: 'desno' | 'gore',
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    prekrivac?: Materijal,
    jastuka?: number,
  ): void
  /** Niz visokih elemenata poredanih duž ose. */
  ormar(x0: number, x1: number, y0: number, y1: number, vrata: number, duz: 'x' | 'y'): void
  nocni(x: number, y: number): void
  wc(x: number, y: number, uz: 'desno' | 'dolje' | 'gore'): void
  umivaonik(x0: number, x1: number, y0: number, y1: number): void
  auto(x: number, y: number): void
}

export interface Raspored {
  zidovi: Zid[]
  /** Otvorena sobna vrata: x, y, širina, dubina. */
  krila: [number, number, number, number][]
  /** Betonska ploča ispod kuće. */
  ploca: Pravougaonik[]
  /** Pod po prostoriji; gdje nije naveden, ide parket. */
  podovi: Record<string, Pod>
  namjesti(a: Alat): void
}
