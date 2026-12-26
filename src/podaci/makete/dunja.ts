import json from './dunja.json'
import type { Raspored } from './tipovi'
import { zidovi } from './zidovi'

export const raspored: Raspored = {
  zidovi: zidovi(json),
  krila: [
    [2.27, 4.4, 0.78, 0.04],
    [2.29, 4.72, 0.76, 0.04],
    [6.72, 4.8, 0.83, 0.04],
  ],
  ploca: [[0, 9.8, 0, 7]],
  podovi: { kuhinja: 'plocice', kupatilo: 'plocice' },
  namjesti({ kvadar, valjak, lisce, biljka, stolica, krevet, ormar, nocni, wc, umivaonik }) {
    // trijem
    for (const x of [0.02, 3.18, 6.42, 9.6]) kvadar('hrast', x, x + 0.18, 0.02, 0.2, 0, 2.4)
    stolica(1.15, 0.85, -1, 0, 'jastuk')
    stolica(2.35, 0.85, 1, 0, 'jastuk')
    valjak('hrast', 1.75, 0.85, 0.24, 0.4, 0.43)
    valjak('crno', 1.75, 0.85, 0.03, 0, 0.4)
    biljka(9.25, 1.1, 0.26, 0.4, 3)
    biljka(6.75, 1.2, 0.2, 0.3, 4)

    // dnevna: garnitura uz desni zid, televizor preko puta
    kvadar('tepih', 3.95, 5.95, 1.95, 3.95, 0, 0.022, 0.04)
    kvadar('lan', 5.66, 6.56, 1.9, 3.8, 0.08, 0.42, 0.09, 0.06)
    kvadar('lan', 6.3, 6.57, 1.88, 3.82, 0.08, 0.74, 0.09, 0.06)
    kvadar('lan', 5.66, 6.56, 1.86, 2.04, 0.08, 0.58, 0.08, 0.05)
    kvadar('lan', 5.66, 6.56, 3.66, 3.84, 0.08, 0.58, 0.08, 0.05)
    kvadar('jastuk', 6.12, 6.32, 2.1, 2.62, 0.42, 0.8, 0.08, 0.06)
    kvadar('rdja', 6.12, 6.32, 3.08, 3.6, 0.42, 0.8, 0.08, 0.06)
    valjak('hrast', 4.95, 2.85, 0.4, 0.32, 0.36)
    valjak('hrast', 4.95, 2.85, 0.15, 0.02, 0.32)
    valjak('saksija', 5.05, 2.95, 0.06, 0.36, 0.5, 0.05)
    lisce(5.05, 2.95, 0.52, 0.1, 9, 5)
    kvadar('hrast', 3.18, 3.54, 1.95, 3.45, 0.14, 0.46)
    kvadar('crno', 3.19, 3.23, 2.12, 3.3, 0.62, 1.3)

    // trpeza uz zadnji prozor
    kvadar('hrast', 4.2, 5.8, 5.25, 6.1, 0.7, 0.745, 0.08, 0.012)
    for (const s of [-0.55, 0.55]) kvadar('hrast', 4.95 + s, 5.05 + s, 5.42, 5.93, 0, 0.7)
    for (const s of [-0.4, 0.4]) for (const d of [-1, 1]) stolica(5 + s, 5.675 + d * 0.62, 0, d)
    valjak('lan', 5, 5.67, 0.14, 0.745, 0.81, 0.19)
    valjak('rdja', 4.96, 5.65, 0.05, 0.78, 0.87)
    valjak('rdja', 5.05, 5.7, 0.05, 0.78, 0.87)

    // kuhinja
    for (let i = 0; i < 4; i++) kvadar('front', 6.76 + i * 0.545, 6.76 + (i + 1) * 0.545 - 0.006, 6.16, 6.74, 0.1, 0.88)
    kvadar('ploca', 6.74, 8.95, 6.13, 6.75, 0.88, 0.92)
    kvadar('front', 8.96, 9.54, 6.16, 6.74, 0.04, 2.3)
    kvadar('front', 8.96, 9.54, 5.56, 6.154, 0.04, 2.3)
    kvadar('front', 8.96, 9.54, 4.99, 5.554, 0.04, 2.3)
    kvadar('metal', 7.9, 8.45, 6.24, 6.66, 0.915, 0.926, 0.05)
    kvadar('crno', 7.95, 8.4, 6.28, 6.62, 0.92, 0.928, 0.05)
    valjak('metal', 8.17, 6.69, 0.014, 0.92, 1.14)
    kvadar('crno', 6.9, 7.5, 6.22, 6.68, 0.92, 0.927)

    // spavaća soba 1
    kvadar('tepih', 7.1, 8.9, 2.1, 4.1, 0, 0.02, 0.04)
    krevet('desno', 7.42, 9.47, 2.3, 3.9)
    nocni(9.3, 2.06)
    nocni(9.3, 4.12)
    ormar(7.7, 9.53, 4.34, 4.84, 3, 'x')

    // spavaća soba 2
    krevet('gore', 0.35, 1.28, 2.42, 4.43, 'rdja', 1)
    nocni(1.56, 4.27)
    ormar(1.84, 2.2, 3.98, 4.49, 1, 'x')
    kvadar('hrast', 1.3, 2.7, 1.77, 2.3, 0.72, 0.75)
    kvadar('crno', 1.34, 2.66, 1.8, 1.84, 0, 0.72)
    kvadar('crno', 1.75, 2.15, 1.9, 2.16, 0.75, 0.765)
    stolica(1.95, 2.56, 0, 1, 'jastuk')
    valjak('tepih', 2.05, 3.25, 0.55, 0, 0.02)

    // kupatilo sa tušem
    kvadar('keramika', 0.27, 1.2, 5.75, 6.73, 0, 0.05, 0.03)
    kvadar('staklo', 1.19, 1.21, 5.75, 6.73, 0.05, 2)
    kvadar('metal', 0.29, 0.33, 6.2, 6.26, 0.9, 2.05)
    wc(1.55, 5.06, 'dolje')
    kvadar('keramika', 0.28, 0.88, 4.66, 5.22, 0, 0.85, 0.02, 0.01)
    umivaonik(2.55, 3.04, 5.68, 6.62)
    kvadar('jastuk', 1.35, 2.1, 5.85, 6.35, 0, 0.02, 0.05)
  },
}
