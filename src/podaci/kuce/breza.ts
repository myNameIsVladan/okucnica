import filmovi from '../filmovi.json' with { type: 'json' }
import type { Pravougaonik, PunaKuca } from '../tipovi'

/** Na osnovi sprat stoji iza prizemlja, pomjeren za toliko metara (isto u podaci/makete/breza.ts). */
const POMAK_SPRATA = 9.4
const gore = ([a, b, c, d]: Pravougaonik): Pravougaonik => [a, b, c + POMAK_SPRATA, d + POMAK_SPRATA]

// Cijene su primjer za izmišljen brend. Mjere su iz našeg 3D modela.
export const breza: PunaKuca = {
  oznaka: 'breza',
  paketi: { kljuc: 92000, siva: 64000 },
  doplate: {
    fasada: { grafit: 550 },
    obloga: { orah: 700, siva: 450, crna: 550 },
    krov: {},
    stolarija: { orah: 1700 },
  },
  stilovi: ['gradski'],
  bruto: 149.6,
  prostorije: [
    {
      oznaka: 'ulaz',
      zona: 'ulaz',
      dijelovi: [
        [7, 9.15, 1.75, 6.5],
        [8.15, 9.15, 6.5, 8.25],
      ],
    },
    {
      oznaka: 'dnevna',
      zona: 'dnevni',
      dijelovi: [
        [1.65, 6.88, 1.75, 5.38],
        [1.65, 4.28, 5.38, 5.5],
      ],
    },
    { oznaka: 'kuhinja', zona: 'dnevni', dijelovi: [[1.65, 4.28, 5.5, 8.25]] },
    { oznaka: 'gostinska', zona: 'spavaci', dijelovi: [[4.4, 6.88, 5.5, 8.25]] },
    { oznaka: 'toalet', zona: 'ulaz', dijelovi: [[7, 8.03, 6.62, 8.25]] },
    { oznaka: 'garaza', zona: 'ulaz', dijelovi: [[9.4, 12.45, 3.15, 8.25]] },
    {
      oznaka: 'terasa',
      zona: 'napolju',
      dijelovi: [
        [0, 9.4, 0, 1.5],
        [0, 1.4, 1.5, 5.1],
      ],
    },
    {
      oznaka: 'hodnik',
      zona: 'ulaz',
      dijelovi: [gore([4.5, 8.1, 4.72, 5.65]), gore([7, 8.1, 5.65, 8.25])],
    },
    { oznaka: 'soba1', zona: 'spavaci', dijelovi: [gore([5.46, 9.15, 1.75, 4.6])] },
    { oznaka: 'soba2', zona: 'spavaci', dijelovi: [gore([1.65, 5.34, 1.75, 4.6])] },
    { oznaka: 'soba3', zona: 'spavaci', dijelovi: [gore([1.65, 4.38, 4.72, 8.25])] },
    { oznaka: 'kupatilo', zona: 'spavaci', dijelovi: [gore([4.5, 6.88, 5.77, 8.25])] },
  ],
  kadar: { oko: [-5.2, -17.2, 4.2], cilj: [6, 3.6, 3], zariste: 34 },
  svjetlo: {
    ravnica: { y: 0.02, s: 1 },
    more: { y: 0.02, s: 1 },
    planina: { y: 0.02, s: 1 },
    vece: { y: 0.0075, s: 0.36 },
  },
  staze: [
    [9.75, 12.4, -7, 2.9],
    [7, 9.2, -0.9, -0.42],
    ...[0, 1, 2, 3, 4, 5].map((i): Pravougaonik => [7.45, 8.75, -1.85 - i * 0.95, -1.15 - i * 0.95]),
  ],
  lampe: [
    [9.6, 2.7],
    [12.5, 2.7],
    [6.9, 1.3],
    [9, 1.3],
    [2.45, 1.3],
  ],
  osnova: {
    sredina: [6.2, 8.6, 0.2],
    daljina: 42,
    nagib: 0.42,
    ugao: 26,
    natpisi: {
      dnevna: [3.7, 3.4, 0.1],
      kuhinja: [2.95, 6.5, 0.1],
      ulaz: [7.8, 3, 0.1],
      terasa: [7.3, 0.6, 0.1],
      garaza: [11, 7.9, 0.1],
      hodnik: [6.2, 14.55, 0.1],
      soba3: [2.7, 16, 0.1],
    },
  },
  put: [
    'ulaz',
    'dnevna',
    'trpeza',
    'kuhinja',
    'terasa',
    'gostinska',
    'toalet',
    'hodnik',
    'soba1',
    'soba2',
    'soba3',
    'kupatilo',
    'garaza',
  ],
  bezReza: 0,
  film: filmovi.breza,
  uspravne: ['kupatilo', 'toalet', 'garaza'],
  slikeSoba: {
    ulaz: ['gradski'],
    kuhinja: ['gradski'],
    gostinska: ['gradski'],
    toalet: ['gradski'],
    garaza: ['gradski'],
    hodnik: ['gradski'],
    soba1: ['gradski'],
    soba2: ['gradski'],
    soba3: ['gradski'],
    kupatilo: ['gradski'],
    terasa: ['gradski'],
  },
}
