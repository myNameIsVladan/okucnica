/** Slojevi konstrukcije: naziv na oba jezika, debljina u cm i provodljivost λ. Zbir debljina je isti kao u modelu kuće. */
export type Sloj = [
  me: string,
  en: string,
  cm: number,
  lambda: number | null,
  uzorak?: 'izo' | 'beton' | 'drvo' | 'tlo',
]
export interface Sklop {
  oznaka: string
  me: string
  en: string
  slojevi: Sloj[]
  /** Otpor prelaza toplote, unutra i napolju zajedno; bez njega se U ne računa. */
  prelaz?: number
  granica?: number
}

export const SKLOPOVI: Record<'pod' | 'spoljni' | 'unutra' | 'krov' | 'ravan' | 'medju', Sklop> = {
  pod: {
    oznaka: 'S1',
    me: 'Pod na tlu',
    en: 'Ground floor',
    prelaz: 0.17,
    slojevi: [
      ['Parket ili pločice', 'Parquet or tiles', 1.5, 0.18],
      ['Cementni estrih sa podnim grijanjem', 'Cement screed with floor heating', 5.5, 1.4],
      ['Ekspandirani polistiren EPS 150, uz PE foliju', 'EPS 150 insulation with PE foil', 10, 0.035, 'izo'],
      ['Hidroizolacija, bitumenska traka', 'Damp proofing, bitumen sheet', 0.4, 0.2],
      ['Armiranobetonska ploča C25/30', 'Reinforced concrete slab C25/30', 15, 2.3, 'beton'],
      ['Tampon od šljunka, zbijen', 'Compacted gravel bed', 20, null, 'tlo'],
    ],
  },
  spoljni: {
    oznaka: 'S2',
    me: 'Spoljni zid, 25 cm',
    en: 'External wall, 25 cm',
    prelaz: 0.17,
    slojevi: [
      ['Gips-kartonska ploča', 'Plasterboard', 1.25, 0.25],
      ['Instalacioni sloj sa mineralnom vunom', 'Service cavity with mineral wool', 4, 0.045, 'izo'],
      ['OSB ploča, parna brana sa lijepljenim spojevima', 'OSB board, vapour control layer, taped joints', 1.5, 0.13],
      [
        'Drveni stubovi 6/12 na 62,5 cm i mineralna vuna',
        'Timber studs 6/12 at 62.5 cm with mineral wool',
        12,
        0.049,
        'izo',
      ],
      ['Gips-vlaknasta ploča', 'Gypsum fibreboard', 1.25, 0.32],
      ['Fasadna izolacija, drvena vlakna', 'Facade insulation, wood fibre', 4.5, 0.042, 'izo'],
      ['Armaturni sloj i završni malter', 'Reinforced base coat and render', 0.5, 0.7],
    ],
  },
  unutra: {
    oznaka: 'S3',
    me: 'Unutrašnji zid, 12 cm',
    en: 'Internal wall, 12 cm',
    slojevi: [
      ['Gips-kartonske ploče, dvije', 'Plasterboard, two layers', 2.5, 0.25],
      ['Drveni stubovi 6/7 i mineralna vuna', 'Timber studs 6/7 with mineral wool', 7, 0.045, 'izo'],
      ['Gips-kartonske ploče, dvije', 'Plasterboard, two layers', 2.5, 0.25],
    ],
  },
  krov: {
    oznaka: 'S4',
    me: 'Plafon i kosi krov',
    en: 'Ceiling and pitched roof',
    prelaz: 0.2,
    slojevi: [
      ['Crijep na letvama i kontraletvama', 'Roof tiles on battens and counter battens', 10, null],
      ['Paropropusna folija preko rešetkastih nosača', 'Breathable membrane over roof trusses', 0.1, null],
      ['Tavanski prostor, provjetren', 'Ventilated loft', 0, null],
      ['Mineralna vuna u dva sloja', 'Mineral wool in two layers', 30, 0.039, 'izo'],
      ['Parna brana, lijepljeni spojevi', 'Vapour barrier, taped joints', 0.1, null],
      ['Letve i gips-kartonska ploča', 'Battens and plasterboard', 3.9, 0.25],
    ],
  },
  ravan: {
    oznaka: 'S5',
    me: 'Ravni krov',
    en: 'Flat roof',
    prelaz: 0.14,
    slojevi: [
      ['Šljunak 16/32', 'Gravel 16/32', 4, null, 'tlo'],
      ['Hidroizolacija, sintetička membrana', 'Waterproofing, synthetic membrane', 0.2, null],
      ['Kose ploče izolacije, pad 2 %', 'Tapered insulation, 2% fall', 10, 0.036, 'izo'],
      ['OSB ploča i parna brana', 'OSB board and vapour barrier', 2.2, 0.13],
      ['Drvene grede sa mineralnom vunom', 'Timber joists with mineral wool', 12, 0.049, 'izo'],
      ['Gips-kartonska ploča', 'Plasterboard', 1.25, 0.25],
    ],
  },
  medju: {
    oznaka: 'S6',
    me: 'Međuspratna konstrukcija, 32 cm',
    en: 'Intermediate floor, 32 cm',
    slojevi: [
      ['Parket ili pločice', 'Parquet or tiles', 1.5, 0.18],
      ['Cementni estrih sa podnim grijanjem', 'Cement screed with floor heating', 5, 1.4],
      ['Izolacija od udarnog zvuka', 'Impact sound insulation', 2, 0.035, 'izo'],
      ['OSB ploča', 'OSB board', 2.2, 0.13],
      ['Drvene grede 8/18 i mineralna vuna', 'Timber joists 8/18 with mineral wool', 18, 0.049, 'izo'],
      ['Podkonstrukcija', 'Metal ceiling grid', 2.05, null],
      ['Gips-kartonska ploča', 'Plasterboard', 1.25, 0.25],
    ],
  },
}

/** Koeficijent prolaza toplote U, W/(m²K). */
export const koeficijentU = (s: Sklop) =>
  s.prelaz === undefined ? null : 1 / (s.prelaz + s.slojevi.reduce((r, [, , cm, l]) => r + (l ? cm / 100 / l : 0), 0))
