import type { Pravougaonik } from '../tipovi'
import json from './breza.json'
import type { Alat, Raspored, Zid } from './tipovi'
import { zidovi } from './zidovi'

/** Sprat na osnovi stoji iza prizemlja, pomjeren za toliko metara. */
export const POMAK_SPRATA = 9.4

export const prizemlje: Raspored = {
  zidovi: zidovi(json),
  krila: [
    [6.05, 5.55, 0.83, 0.04],
    [7.15, 6.62, 0.04, 0.72],
  ],
  ploca: [
    [0, 9.4, 0, 1.6],
    [0, 1.5, 1.5, 5.1],
    [1.4, 12.7, 2.9, 8.5],
    [1.4, 9.5, 1.5, 3],
  ],
  podovi: { ulaz: 'plocice', kuhinja: 'plocice', toalet: 'plocice', garaza: 'beton', terasa: 'kamen' },
  namjesti({ kvadar, valjak, lisce, biljka, stolica, krevet, ormar, nocni, wc, umivaonik, auto }) {
    // trijem oko ugla
    for (const [x, y] of [
      [0.05, 0.05],
      [3.1, 0.05],
      [6.15, 0.05],
      [9.2, 0.05],
      [0.05, 2.5],
      [0.05, 4.9],
    ])
      kvadar('hrast', x, x + 0.18, y, y + 0.18, 0, 2.5)
    kvadar('hrast', 3.95, 5.55, 0.4, 1.12, 0.7, 0.74, 0.03, 0.01)
    for (const x of [4.15, 5.25]) kvadar('hrast', x, x + 0.1, 0.5, 1.02, 0, 0.7)
    stolica(3.68, 0.76, -1, 0, 'jastuk')
    stolica(5.82, 0.76, 1, 0, 'jastuk')
    stolica(4.75, 1.26, 0, 1, 'jastuk')
    biljka(9, 1.15, 0.22, 0.36, 3)
    biljka(0.8, 4.6, 0.26, 0.4, 6)
    kvadar('crno', 7.35, 8.15, 0.95, 1.42, 0, 0.02)

    // ulaz i stepenice
    kvadar('crno', 7.4, 8.2, 1.95, 2.45, 0, 0.015)
    ormar(8.72, 9.13, 1.95, 3.5, 2, 'y')
    for (let i = 0; i < 15; i++) {
      kvadar('hrast', 8.17, 9.14, 3.7 + i * 0.27, 3.7 + (i + 1) * 0.27 + 0.02, (i + 1) * 0.19 - 0.045, (i + 1) * 0.19)
      kvadar('zid', 8.2, 9.14, 3.72 + i * 0.27, 3.72 + (i + 1) * 0.27, 0, (i + 1) * 0.19 - 0.045)
    }

    // dnevna: garnitura leđima ka gostinskoj sobi, gleda na trijem
    kvadar('tepih', 4, 6.6, 2.7, 5, 0, 0.022, 0.04)
    kvadar('lan', 4.45, 6.75, 4.42, 5.34, 0.08, 0.42, 0.09, 0.06)
    kvadar('lan', 4.43, 6.77, 5.08, 5.35, 0.08, 0.74, 0.09, 0.06)
    kvadar('lan', 4.41, 4.6, 4.42, 5.34, 0.08, 0.58, 0.08, 0.05)
    kvadar('lan', 6.6, 6.79, 4.42, 5.34, 0.08, 0.58, 0.08, 0.05)
    kvadar('jastuk', 4.66, 5.25, 4.9, 5.1, 0.42, 0.8, 0.08, 0.06)
    kvadar('rdja', 5.3, 5.9, 4.9, 5.1, 0.42, 0.8, 0.08, 0.06)
    kvadar('jastuk', 5.95, 6.54, 4.9, 5.1, 0.42, 0.8, 0.08, 0.06)
    valjak('hrast', 5.4, 3.65, 0.44, 0.3, 0.345)
    valjak('hrast', 5.4, 3.65, 0.16, 0.02, 0.3)
    valjak('crno', 5.95, 3.4, 0.27, 0.38, 0.41)
    valjak('crno', 5.95, 3.4, 0.1, 0.02, 0.38)
    valjak('saksija', 5.3, 3.72, 0.07, 0.345, 0.5, 0.05)
    lisce(5.3, 3.72, 0.52, 0.1, 9, 5)
    kvadar('jastuk', 4.1, 4.85, 2.65, 3.35, 0.1, 0.42, 0.12, 0.07)
    kvadar('jastuk', 4.1, 4.32, 2.65, 3.35, 0.42, 0.76, 0.08, 0.05)
    biljka(6.55, 1.98, 0.28, 0.36, 2)

    // trpeza u uglu sa staklom na dvije strane
    kvadar('hrast', 2.25, 3.15, 2.2, 4.1, 0.7, 0.745, 0.08, 0.012)
    for (const s of [2.5, 3.7]) kvadar('hrast', 2.4, 3, s, s + 0.1, 0, 0.7)
    for (const y of [2.55, 3.15, 3.75]) for (const d of [-1, 1]) stolica(2.7 + d * 0.65, y, d, 0)
    valjak('lan', 2.7, 3.15, 0.15, 0.745, 0.81, 0.2)
    valjak('rdja', 2.66, 3.12, 0.05, 0.78, 0.87)
    valjak('rdja', 2.75, 3.18, 0.05, 0.78, 0.87)

    // kuhinja u obliku slova L
    for (let i = 0; i < 3; i++) kvadar('front', 1.67, 2.24, 5.82 + i * 0.61, 5.82 + (i + 1) * 0.61 - 0.006, 0.1, 0.88)
    for (let i = 0; i < 3; i++) kvadar('front', 2.26 + i * 0.67, 2.26 + (i + 1) * 0.67 - 0.006, 7.67, 8.24, 0.1, 0.88)
    kvadar('front', 1.67, 2.24, 7.66, 8.24, 0.1, 0.88)
    kvadar('ploca', 1.65, 2.27, 5.8, 8.25, 0.88, 0.92)
    kvadar('ploca', 2.27, 4.27, 7.64, 8.25, 0.88, 0.92)
    for (let i = 0; i < 3; i++) kvadar('front', 3.68, 4.27, 5.52 + i * 0.6, 5.52 + (i + 1) * 0.6 - 0.006, 0.04, 2.3)
    kvadar('metal', 2.75, 3.3, 7.74, 8.16, 0.915, 0.926, 0.05)
    kvadar('crno', 2.8, 3.25, 7.78, 8.12, 0.92, 0.928, 0.05)
    valjak('metal', 3.02, 8.19, 0.014, 0.92, 1.14)
    kvadar('crno', 1.74, 2.2, 6.5, 7.1, 0.92, 0.927)

    // gostinska soba
    krevet('gore', 4.95, 6.35, 6.2, 8.17, 'plavo')
    nocni(4.66, 8.02)
    nocni(6.62, 8.02)
    ormar(4.42, 5.7, 5.52, 6.05, 2, 'x')

    // toalet
    wc(7.45, 7.85, 'gore')
    umivaonik(7.6, 8.02, 6.85, 7.35)

    // garaža
    auto(10.95, 3.45)
    kvadar('hrast', 12.05, 12.44, 5.4, 8.1, 0.85, 0.9)
    kvadar('crno', 12.07, 12.42, 5.42, 8.08, 0, 0.85)
    kvadar('metal', 12.1, 12.38, 5.8, 6.2, 0.9, 1.1)
    kvadar('rdja', 12.1, 12.38, 6.5, 6.8, 0.9, 1.06)
  },
}

export const sprat: Raspored = {
  zidovi: zidovi(json, 1),
  krila: [
    [4.54, 3.79, 0.04, 0.81],
    [7.9, 3.75, 0.04, 0.85],
    [5.5, 5.77, 0.04, 0.78],
    [3.6, 5.55, 0.78, 0.04],
  ],
  ploca: [
    [1.4, 9.4, 1.5, 4.7],
    [1.4, 8.1, 4.6, 8.5],
    [8, 9.4, 7.75, 8.5],
  ],
  podovi: { kupatilo: 'plocice' },
  namjesti({ kvadar, valjak, krevet, ormar, nocni, wc, umivaonik, biljka, stolica }) {
    // ograda i vrh stepenica
    kvadar('crno', 8.06, 8.1, 4.75, 7.72, 0.92, 0.96)
    for (let y = 4.8; y < 7.72; y += 0.145) kvadar('crno', 8.07, 8.09, y, y + 0.02, 0, 0.92)
    for (let i = 0; i < 5; i++)
      kvadar('hrast', 8.17, 9.14, 7.48 - i * 0.27, 7.75 - i * 0.27, -0.24 - i * 0.19, -0.19 - i * 0.19)
    kvadar('prekrivac', 5, 7.8, 4.95, 5.45, 0, 0.015, 0.02)
    biljka(7.3, 7.95, 0.24, 0.36, 5)

    // spavaća soba 1
    kvadar('tepih', 6.7, 8.6, 2, 4.1, 0, 0.02, 0.04)
    krevet('desno', 7.02, 9.07, 2.2, 3.8)
    nocni(8.9, 1.97)
    nocni(8.9, 4.05)
    ormar(5.48, 6.06, 1.85, 4.4, 4, 'y')

    // spavaća soba 2, u drvenom uglu
    kvadar('tepih', 1.9, 3.9, 2.3, 3.9, 0, 0.02, 0.04)
    krevet('gore', 2.2, 3.6, 2.5, 4.52, 'plavo')
    nocni(1.92, 4.37)
    nocni(3.9, 4.37)
    ormar(4.76, 5.33, 1.8, 3.6, 3, 'y')

    // spavaća soba 3, dječija
    krevet('gore', 3.35, 4.3, 6.18, 8.18, 'rdja', 1)
    kvadar('hrast', 1.67, 2.23, 5.8, 7.1, 0.72, 0.75)
    kvadar('crno', 1.7, 1.74, 5.84, 7.06, 0, 0.72)
    stolica(2.47, 6.45, 1, 0, 'jastuk')
    ormar(1.68, 3.4, 4.74, 5.3, 3, 'x')
    kvadar('hrast', 1.7, 3, 7.86, 8.23, 0, 0.5)
    for (const [i, m] of (['plavo', 'rdja', 'prekrivac', 'jastuk'] as const).entries())
      kvadar(m, 1.8 + i * 0.28, 2 + i * 0.28, 7.92, 8.18, 0.5, 0.72)
    valjak('tepih', 2.7, 7.2, 0.5, 0, 0.02)

    // kupatilo
    kvadar('keramika', 4.52, 5.28, 6.5, 8.23, 0, 0.56, 0.09, 0.03)
    kvadar('voda', 4.62, 5.18, 6.62, 8.11, 0.5, 0.563, 0.22)
    wc(5.9, 7.84, 'gore')
    umivaonik(6.38, 6.87, 6.3, 7.4)
    kvadar('jastuk', 5.4, 5.95, 6.55, 7.25, 0, 0.02, 0.05)
  },
}

/** Isti alat, ali sve što napravi stoji dy metara dublje u dvorištu. */
const pomjeren = (a: Alat, dy: number): Alat => ({
  visina: a.visina,
  kvadar: (m, x0, x1, y0, y1, ...o) => a.kvadar(m, x0, x1, y0 + dy, y1 + dy, ...o),
  valjak: (m, x, y, ...o) => a.valjak(m, x, y + dy, ...o),
  lisce: (x, y, ...o) => a.lisce(x, y + dy, ...o),
  biljka: (x, y, ...o) => a.biljka(x, y + dy, ...o),
  stolica: (x, y, ...o) => a.stolica(x, y + dy, ...o),
  krevet: (u, x0, x1, y0, y1, ...o) => a.krevet(u, x0, x1, y0 + dy, y1 + dy, ...o),
  ormar: (x0, x1, y0, y1, ...o) => a.ormar(x0, x1, y0 + dy, y1 + dy, ...o),
  nocni: (x, y) => a.nocni(x, y + dy),
  wc: (x, y, uz) => a.wc(x, y + dy, uz),
  umivaonik: (x0, x1, y0, y1) => a.umivaonik(x0, x1, y0 + dy, y1 + dy),
  auto: (x, y) => a.auto(x, y + dy),
})
const zid = ([osa, a, b, l0, l1, o]: Zid): Zid =>
  osa === 'x'
    ? [osa, a, b, l0 + POMAK_SPRATA, l1 + POMAK_SPRATA, o]
    : [
        osa,
        a + POMAK_SPRATA,
        b + POMAK_SPRATA,
        l0,
        l1,
        o?.map(([p, q, ...x]) => [p + POMAK_SPRATA, q + POMAK_SPRATA, ...x]),
      ]

/** Oba nivoa na istoj osnovi: naprijed prizemlje, iza njega sprat. */
export const raspored: Raspored = {
  zidovi: [...prizemlje.zidovi, ...sprat.zidovi.map(zid)],
  krila: [
    ...prizemlje.krila,
    ...sprat.krila.map(([x, y, w, h]): [number, number, number, number] => [x, y + POMAK_SPRATA, w, h]),
  ],
  ploca: [
    ...prizemlje.ploca,
    ...sprat.ploca.map(([a, b, c, d]): Pravougaonik => [a, b, c + POMAK_SPRATA, d + POMAK_SPRATA]),
  ],
  podovi: { ...prizemlje.podovi, ...sprat.podovi },
  namjesti(a) {
    prizemlje.namjesti(a)
    sprat.namjesti(pomjeren(a, POMAK_SPRATA))
  },
}
