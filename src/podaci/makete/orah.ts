import json from './orah.json'
import type { Raspored } from './tipovi'
import { zidovi } from './zidovi'

export const raspored: Raspored = {
  zidovi: zidovi(json),
  krila: [
    [5.03, 2.42, 0.04, 0.83],
    [3.2, 5.75, 0.83, 0.04],
    [5.03, 6.07, 0.04, 0.83],
    [5.75, 4.72, 0.04, 0.78],
    [7.45, 4.72, 0.04, 0.78],
  ],
  ploca: [
    [0, 5.4, 0, 9],
    [5.3, 8.5, 1.35, 7.4],
    [8.4, 13.3, 0, 10.4],
  ],
  podovi: { ulaz: 'plocice', kupatilo: 'plocice', toalet: 'plocice', terasa: 'kamen' },
  namjesti({ kvadar, valjak, lisce, biljka, stolica, krevet, ormar, nocni, wc, umivaonik }) {
    // ulaz
    kvadar('crno', 5.7, 6.5, 2.6, 3.1, 0, 0.015)
    kvadar('hrast', 5.42, 5.76, 2.5, 3.35, 0.38, 0.44, 0.02, 0.01)
    kvadar('crno', 5.44, 5.74, 2.52, 3.33, 0, 0.38)
    biljka(8.1, 2.72, 0.24, 0.36, 8)
    kvadar('prekrivac', 4.3, 5, 3.6, 5.8, 0, 0.015, 0.02)

    // dnevna
    kvadar('tepih', 9.35, 12.1, 4.2, 6.6, 0, 0.022, 0.04)
    kvadar('lan', 8.7, 9.66, 4.35, 6.62, 0.08, 0.42, 0.09, 0.06)
    kvadar('lan', 8.69, 8.96, 4.33, 6.64, 0.08, 0.74, 0.09, 0.06)
    kvadar('lan', 8.7, 9.66, 4.31, 4.5, 0.08, 0.58, 0.08, 0.05)
    kvadar('lan', 8.7, 9.66, 6.47, 6.66, 0.08, 0.58, 0.08, 0.05)
    kvadar('jastuk', 8.94, 9.13, 4.56, 5.15, 0.42, 0.8, 0.08, 0.06)
    kvadar('rdja', 8.94, 9.13, 5.2, 5.79, 0.42, 0.8, 0.08, 0.06)
    kvadar('jastuk', 8.94, 9.13, 5.83, 6.42, 0.42, 0.8, 0.08, 0.06)
    valjak('hrast', 10.65, 5.3, 0.44, 0.3, 0.345)
    valjak('hrast', 10.65, 5.3, 0.16, 0.02, 0.3)
    valjak('crno', 11.15, 5.78, 0.27, 0.38, 0.41)
    valjak('crno', 11.15, 5.78, 0.1, 0.02, 0.38)
    valjak('saksija', 10.55, 5.4, 0.07, 0.345, 0.5, 0.05)
    lisce(10.55, 5.4, 0.52, 0.1, 9, 5)
    kvadar('hrast', 12.64, 13.04, 4.1, 6.2, 0.14, 0.48)
    kvadar('crno', 12.99, 13.03, 4.4, 5.9, 0.6, 1.5)
    biljka(12.7, 3.05, 0.3, 0.38, 2)

    // trpeza
    kvadar('hrast', 9.95, 11.95, 6.98, 7.88, 0.7, 0.745, 0.08, 0.012)
    for (const s of [-0.65, 0.65]) kvadar('hrast', 10.9 + s, 11 + s, 7.13, 7.73, 0, 0.7)
    for (const s of [-0.62, 0, 0.62]) for (const d of [-1, 1]) stolica(10.95 + s, 7.43 + d * 0.65, 0, d)
    valjak('lan', 10.95, 7.43, 0.15, 0.745, 0.81, 0.2)
    valjak('rdja', 10.9, 7.4, 0.05, 0.78, 0.87)
    valjak('rdja', 11, 7.46, 0.05, 0.78, 0.87)

    // kuhinja duž zadnjeg zida
    for (let i = 0; i < 6; i++) kvadar('front', 8.67 + i * 0.62, 8.67 + (i + 1) * 0.62 - 0.006, 9.56, 10.14, 0.1, 0.88)
    kvadar('ploca', 8.65, 12.4, 9.53, 10.15, 0.88, 0.92)
    for (let i = 0; i < 2; i++) kvadar('front', 12.42, 13.04, 8.9 + i * 0.62, 8.9 + (i + 1) * 0.62 - 0.006, 0.04, 2.3)
    kvadar('metal', 10.65, 11.2, 9.63, 10.05, 0.915, 0.926, 0.05)
    kvadar('crno', 10.7, 11.15, 9.67, 10.01, 0.92, 0.928, 0.05)
    valjak('metal', 10.92, 10.09, 0.014, 0.92, 1.14)
    kvadar('crno', 9.2, 9.8, 9.61, 10.08, 0.92, 0.927)
    valjak('keramika', 11.9, 9.85, 0.1, 0.92, 0.97, 0.13)

    // spavaća soba 1
    kvadar('tepih', 1.2, 3.8, 0.75, 2.6, 0, 0.02, 0.04)
    krevet('gore', 1.62, 3.4, 1.1, 3.17)
    nocni(1.32, 3.02)
    nocni(3.72, 3.02)
    ormar(0.27, 0.86, 0.4, 2.7, 3, 'y')

    // spavaća soba 2
    krevet('gore', 1.75, 3.15, 3.88, 5.88, 'plavo')
    nocni(1.46, 5.72)
    ormar(3.3, 4.01, 3.39, 3.95, 2, 'x')
    kvadar('hrast', 0.28, 0.84, 3.95, 5.25, 0.72, 0.75)
    kvadar('crno', 0.32, 0.36, 3.99, 5.2, 0, 0.72)
    kvadar('crno', 0.42, 0.68, 4.35, 4.85, 0.75, 0.765)
    stolica(1.08, 4.6, 1, 0, 'jastuk')

    // spavaća soba 3, dječija
    krevet('gore', 0.42, 1.36, 6.68, 8.68, 'rdja', 1)
    nocni(1.66, 8.53)
    kvadar('hrast', 2.05, 3.45, 8.18, 8.73, 0.72, 0.75)
    kvadar('crno', 2.09, 3.41, 8.66, 8.7, 0, 0.72)
    stolica(2.75, 7.9, 0, -1, 'jastuk')
    ormar(4.55, 5.13, 7.1, 8.72, 3, 'y')
    valjak('tepih', 2.7, 7.1, 0.6, 0, 0.02)
    valjak('plavo', 2.5, 6.95, 0.09, 0.02, 0.16)

    // kupatilo i toalet
    kvadar('keramika', 5.42, 7.13, 6.4, 7.13, 0, 0.56, 0.09, 0.03)
    kvadar('voda', 5.54, 7.01, 6.5, 7.03, 0.5, 0.563, 0.22)
    kvadar('jastuk', 5.6, 6.4, 5.75, 6.25, 0, 0.02, 0.05)
    wc(6.86, 5.14, 'dolje')
    umivaonik(6.66, 7.14, 5.5, 6.3)
    wc(7.98, 6.75, 'desno')
    umivaonik(7.98, 8.39, 5.55, 6.15)

    // terasa ispod zabata
    kvadar('hrast', 10, 11.7, 0.75, 1.55, 0.7, 0.74, 0.03, 0.01)
    for (const x of [10.2, 11.4]) kvadar('hrast', x, x + 0.1, 0.9, 1.4, 0, 0.7)
    for (const s of [-0.42, 0.42]) for (const d of [-1, 1]) stolica(10.85 + s, 1.15 + d * 0.6, 0, d, 'jastuk')
    biljka(12.7, 0.5, 0.3, 0.42, 6)
  },
}
