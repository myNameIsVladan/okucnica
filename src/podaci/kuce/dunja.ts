import filmovi from '../filmovi.json' with { type: 'json' }
import type { PunaKuca } from '../tipovi'

// Cijene su primjer za izmišljen brend. Mjere su iz našeg 3D modela.
export const dunja: PunaKuca = {
  oznaka: 'dunja',
  paketi: { kljuc: 41000, siva: 28500 },
  doplate: {
    fasada: { grafit: 250 },
    obloga: { orah: 600, siva: 400, crna: 450 },
    krov: {},
    stolarija: { orah: 800 },
  },
  stilovi: ['hrast'],
  bruto: 68.6,
  prostorije: [
    { oznaka: 'dnevna', zona: 'dnevni', dijelovi: [[3.17, 6.6, 1.75, 6.75]] },
    { oznaka: 'kuhinja', zona: 'dnevni', dijelovi: [[6.6, 9.55, 4.97, 6.75]] },
    { oznaka: 'soba1', zona: 'spavaci', dijelovi: [[6.72, 9.55, 1.75, 4.85]] },
    { oznaka: 'soba2', zona: 'spavaci', dijelovi: [[0.25, 3.05, 1.75, 4.5]] },
    { oznaka: 'kupatilo', zona: 'spavaci', dijelovi: [[0.25, 3.05, 4.62, 6.75]] },
    { oznaka: 'terasa', zona: 'napolju', dijelovi: [[0, 9.8, 0, 1.5]] },
  ],
  kadar: { oko: [-4.6, -13.6, 3.7], cilj: [4.95, 3, 1.75], zariste: 34 },
  svjetlo: {
    ravnica: { y: 0.02, s: 1 },
    more: { y: 0.02, s: 1 },
    planina: { y: 0.02, s: 1 },
    vece: { y: 0.0075, s: 0.36 },
  },
  staze: [
    [3.6, 6.2, -1, -0.45],
    [4.1, 5.7, -7, -1],
  ],
  lampe: [
    [2.95, 1.3],
    [6.82, 1.3],
  ],
  osnova: {
    sredina: [4.9, 3.5, 0.2],
    daljina: 26.5,
    nagib: 0.42,
    ugao: 26,
    natpisi: { dnevna: [4.6, 4.5, 0.1], kuhinja: [7.6, 5.5, 0.1], terasa: [4.9, 0.7, 0.1] },
  },
  put: ['terasa', 'dnevna', 'trpeza', 'kuhinja', 'soba1', 'soba2', 'kupatilo'],
  bezReza: 0,
  film: filmovi.dunja,
  uspravne: ['kupatilo'],
  slikeSoba: { kuhinja: ['hrast'], soba1: ['hrast'], soba2: ['hrast'], kupatilo: ['hrast'], terasa: ['hrast'] },
}
