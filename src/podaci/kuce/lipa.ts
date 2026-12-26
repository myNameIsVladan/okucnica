import type { PunaKuca, Stil } from '../tipovi'

const STILOVI: Stil[] = ['hrast', 'orah', 'gradski']

// Cijene su primjer za izmišljen brend. Mjere su iz našeg 3D modela.
export const lipa: PunaKuca = {
  oznaka: 'lipa',
  paketi: { kljuc: 78000, siva: 54000 },
  doplate: {
    fasada: { grafit: 400 },
    obloga: { orah: 900, siva: 600, crna: 700 },
    krov: {},
    stolarija: { orah: 1400 },
  },
  stilovi: STILOVI,
  bruto: 130.1,
  prostorije: [
    { oznaka: 'ulaz', zona: 'ulaz', dijelovi: [[5.84, 7.75, 3.85, 5.95]] },
    { oznaka: 'kuhinja', zona: 'dnevni', dijelovi: [[1.65, 4.28, 3.85, 5.95]] },
    {
      oznaka: 'dnevna',
      zona: 'dnevni',
      dijelovi: [
        [1.65, 6.35, 6.07, 10.95],
        [6.35, 7.75, 6.07, 8.42],
        [1.65, 4.28, 5.95, 6.07],
        [0.25, 1.65, 6.05, 8.35],
      ],
    },
    { oznaka: 'hodnik', zona: 'ulaz', dijelovi: [[6.47, 9.6, 8.42, 9.95]] },
    { oznaka: 'soba1', zona: 'spavaci', dijelovi: [[7.87, 11.45, 5.17, 8.3]] },
    {
      oznaka: 'soba2',
      zona: 'spavaci',
      dijelovi: [
        [5.35, 8.2, 11.07, 13.47],
        [6.47, 8.2, 10.07, 11.07],
      ],
    },
    {
      oznaka: 'soba3',
      zona: 'spavaci',
      dijelovi: [
        [8.32, 11.45, 11.12, 13.47],
        [8.32, 9.6, 10.07, 11.12],
      ],
    },
    { oznaka: 'kupatilo', zona: 'spavaci', dijelovi: [[9.72, 11.45, 8.42, 11]] },
    { oznaka: 'toalet', zona: 'ulaz', dijelovi: [[4.4, 5.72, 3.85, 5.95]] },
    {
      oznaka: 'garaza',
      zona: 'ulaz',
      dijelovi: [
        [7.95, 11.45, 0.25, 5.05],
        [7.87, 7.95, 3.85, 5.05],
      ],
    },
    { oznaka: 'terasa', zona: 'napolju', dijelovi: [[1.4, 5.1, 11.2, 13.72]] },
    { oznaka: 'trijem', zona: 'napolju', dijelovi: [[5.6, 7.75, 0, 3.6]] },
  ],
  kadar: { oko: [-3.4, -16.8, 4.3], cilj: [6.15, 3.6, 2.05], zariste: 34 },
  svjetlo: {
    ravnica: { y: 0.0352, s: 1 },
    more: { y: 0.0393, s: 1.02 },
    planina: { y: 0.0378, s: 1.05 },
    vece: { y: 0.0124, s: 0.36 },
  },
  staze: [
    [7.95, 11.6, -7, 0.05],
    [5.56, 7.95, -1.6, 0],
    ...[0, 1, 2, 3, 4].map((i): [number, number, number, number] => [5.95, 7.35, -2.6 - i * 0.95, -1.9 - i * 0.95]),
  ],
  lampe: [
    [1.82, 3.2],
    [8.02, -0.4],
    [11.45, -0.4],
    [0.21, 5.4],
    [7.35, 2.6],
    [7.35, 0.9],
  ],
  osnova: {
    sredina: [6.05, 6.55, 0.2],
    daljina: 31.6,
    nagib: 0.42,
    ugao: 26,
    natpisi: {
      dnevna: [4.6, 7.5, 0.1],
      soba3: [9.2, 11.35, 0.3],
      hodnik: [7.6, 9.2, 0.1],
      kuhinja: [3, 5.2, 0.1],
      ulaz: [6.75, 5.1, 0.1],
      trijem: [6.7, 1.6, 0.1],
      terasa: [3.2, 11.75, 0.3],
    },
  },
  film: {
    hrast: [0, 4.96, 7.96, 10.79, 15.79, 18.04, 20.29, 22.54, 24.79, 27.04, 29.29, 31.54],
    orah: [0, 3.63, 6.25, 8.63, 15.83, 18.08, 20.33, 22.58, 24.83, 27.08, 29.33, 31.58],
    gradski: [0, 3.67, 6.67, 9.17, 15.96, 18.25, 20.5, 22.75, 25, 27.25, 29.5, 31.75],
  },
  uspravne: ['kupatilo', 'toalet', 'garaza'],
  slikeSoba: {
    ulaz: STILOVI,
    kuhinja: STILOVI,
    soba1: STILOVI,
    soba2: STILOVI,
    soba3: STILOVI,
    kupatilo: STILOVI,
    terasa: STILOVI,
    hodnik: STILOVI,
    toalet: STILOVI,
    garaza: ['hrast'],
  },
}
