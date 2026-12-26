export type Mjesto = 'ravnica' | 'more' | 'planina' | 'vece'
export type Dio = 'fasada' | 'obloga' | 'krov' | 'stolarija'
export type Paket = 'kljuc' | 'siva'
export type Stil = 'hrast' | 'orah' | 'gradski'
export type Tip = 'prizemna' | 'potkrovlje' | 'sprat'
export type Zona = 'dnevni' | 'spavaci' | 'ulaz' | 'napolju'

export interface Izbori {
  mjesto: Mjesto
  fasada: string
  obloga: string
  krov: string
  stolarija: string
  paket: Paket
  stil: Stil
}

/** Kartica u ponudi; pune kuće imaju i svoju stranicu. */
export interface Kartica {
  oznaka: string
  ime: string
  m2: number
  sobe: number
  tip: Tip
  cijenaOd: number
  puna: boolean
}

/** Pravougaonik u metrima: x od, x do, y od, y do (y raste od ulice ka dvorištu). */
export type Pravougaonik = [number, number, number, number]

export interface Prostorija {
  oznaka: string
  zona: Zona
  dijelovi: Pravougaonik[]
}

export type Tacka = [number, number, number]

/** Pogled na maketu odozgo; slika makete je snimljena iz istog položaja. */
export interface Osnova {
  sredina: Tacka
  daljina: number
  /** Nagib od okomitog pogleda, u radijanima. */
  nagib: number
  /** Vidno polje u stepenima. */
  ugao: number
  /** Gdje stoji natpis kad bi sredina sobe pala na važan komad namještaja. */
  natpisi: Record<string, Tacka>
}

export interface PunaKuca {
  oznaka: string
  paketi: Record<Paket, number>
  doplate: Record<Dio, Record<string, number>>
  stilovi: Stil[]
  bruto: number
  prostorije: Prostorija[]
  /** Kamera fotografije u mjerama modela (z je gore), pa se 3D otvara iz istog kadra. */
  kadar: { oko: Tacka; cilj: Tacka; zariste: number }
  /** Ton bijelih okvira prema svjetlu na svakoj fotografiji: osnovna svjetlina i pojačanje. */
  svjetlo: Record<Mjesto, { y: number; s: number }>
  /** Prilaz i staza ispred kuće. */
  staze: Pravougaonik[]
  /** Zidne lampe koje gore uveče. */
  lampe: [number, number][]
  osnova: Osnova
  /** U kojim stilovima postoji slika prostorije; dnevna i trpeza postoje u svim stilovima. */
  slikeSoba: Record<string, Stil[]>
  /** Male prostorije koje u obilasku na telefonu imaju posebnu, uspravnu sliku. */
  uspravne: readonly string[]
  /** Prostorije redom kojim ide obilazak i film. */
  put: readonly string[]
  /** Do ovog mjesta na putu kamera ide bez reza, pa obilazak može da stane bilo gdje; dalje staje samo u prostorijama. */
  bezReza: number
  /** Prostorija koja u galeriji ima drugu sliku nego u obilasku. */
  uGaleriji?: Record<string, string>
  /** Film obilaska po stilu: u kojoj je sekundi svaka prostorija na putu. Stil bez filma ima samo slike. */
  film: Partial<Record<Stil, readonly number[]>>
}
