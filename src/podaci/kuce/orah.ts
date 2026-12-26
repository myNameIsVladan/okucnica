import filmovi from '../filmovi.json' with { type: 'json' }
import type { PunaKuca } from '../tipovi'

// Cijene su primjer za izmišljen brend. Mjere su iz našeg 3D modela.
export const orah: PunaKuca = {
  oznaka: 'orah',
  paketi: { kljuc: 71000, siva: 49000 },
  doplate: {
    fasada: { grafit: 350 },
    obloga: { orah: 1100, siva: 750, crna: 850 },
    krov: {},
    stolarija: { orah: 1300 },
  },
  stilovi: ['orah'],
  bruto: 115.2,
  prostorije: [
    { oznaka: 'ulaz', zona: 'ulaz', dijelovi: [[5.4, 8.4, 2.45, 4.6]] },
    { oznaka: 'dnevna', zona: 'dnevni', dijelovi: [[8.65, 13.05, 2.55, 8.2]] },
    { oznaka: 'kuhinja', zona: 'dnevni', dijelovi: [[8.65, 13.05, 8.2, 10.15]] },
    { oznaka: 'hodnik', zona: 'ulaz', dijelovi: [[4.15, 5.15, 3.37, 5.95]] },
    { oznaka: 'soba1', zona: 'spavaci', dijelovi: [[0.25, 5.15, 0.25, 3.25]] },
    { oznaka: 'soba2', zona: 'spavaci', dijelovi: [[0.25, 4.03, 3.37, 5.95]] },
    { oznaka: 'soba3', zona: 'spavaci', dijelovi: [[0.25, 5.15, 6.07, 8.75]] },
    { oznaka: 'kupatilo', zona: 'spavaci', dijelovi: [[5.4, 7.15, 4.72, 7.15]] },
    { oznaka: 'toalet', zona: 'ulaz', dijelovi: [[7.27, 8.4, 4.72, 7.15]] },
    { oznaka: 'terasa', zona: 'napolju', dijelovi: [[8.65, 13.05, 0, 2.3]] },
  ],
  kadar: { oko: [-3.6, -16.4, 4], cilj: [6.6, 3.4, 2.35], zariste: 34 },
  svjetlo: {
    ravnica: { y: 0.02, s: 1 },
    more: { y: 0.02, s: 1 },
    planina: { y: 0.02, s: 1 },
    vece: { y: 0.0075, s: 0.36 },
  },
  staze: [
    [5.7, 8.1, 0.95, 1.7],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): [number, number, number, number] => [
      6.25,
      7.55,
      -0.05 - i * 0.95,
      0.65 - i * 0.95,
    ]),
  ],
  lampe: [
    [4.75, -0.2],
    [0.62, -0.2],
    [8.98, 2.1],
    [12.72, 2.1],
  ],
  osnova: {
    sredina: [6.65, 5.2, 0.2],
    daljina: 34.2,
    nagib: 0.42,
    ugao: 26,
    natpisi: {
      dnevna: [11.6, 6.1, 0.1],
      kuhinja: [10.6, 8.75, 0.1],
      soba1: [4.35, 1.5, 0.1],
      terasa: [10.85, 0.35, 0.1],
      ulaz: [7, 3.6, 0.1],
      hodnik: [4.65, 4.7, 0.1],
    },
  },
  put: ['ulaz', 'dnevna', 'trpeza', 'kuhinja', 'terasa', 'hodnik', 'soba1', 'soba2', 'soba3', 'kupatilo', 'toalet'],
  bezReza: 0,
  film: filmovi.orah,
  uspravne: ['kupatilo', 'toalet'],
  slikeSoba: {
    ulaz: ['orah'],
    kuhinja: ['orah'],
    hodnik: ['orah'],
    soba1: ['orah'],
    soba2: ['orah'],
    soba3: ['orah'],
    kupatilo: ['orah'],
    toalet: ['orah'],
    terasa: ['orah'],
  },
}
