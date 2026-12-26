import { prizemlje, sprat } from './makete/breza'
import { raspored as dunja } from './makete/dunja'
import { raspored as lipa } from './makete/lipa'
import { raspored as orah } from './makete/orah'
import type { Raspored } from './makete/tipovi'
import type { Pravougaonik, Tacka } from './tipovi'

// Mjere iznad i ispod osnove, iste kao u 3D modelu (specs/001-sajt/dizajn/prototip/blender). Visine su od gotovog poda.

export type T2 = [number, number]
export interface Kutija {
  /** x od, x do, y od, y do, z od, z do */
  m: [number, number, number, number, number, number]
  vrsta: 'drvo' | 'streha' | 'beton' | 'ravan'
}
export interface Ravan {
  tacke: Tacka[]
  /** Redni brojevi ivica koje se vide kao čelo krova (ivica i ide od tačke i do sljedeće). */
  ivice: number[]
  nagib: number
  /** Odozgo je vidljiva preko susjednih ravni, kao krov erkera. */
  iznad?: boolean
}
export interface Obloga {
  osa: 'x' | 'y'
  od: number
  doMjere: number
  lice: number
  smjer: 1 | -1
  z: T2
}
export interface Zabat {
  osa: 'x' | 'y'
  tacke: T2[]
  lica: T2
  drvo?: boolean
}
export interface Etaza {
  raspored: Raspored
  /** Kota gotovog poda i donje ivice strehe ili ploče iznad. */
  kota: number
  vrhZida: number
  /** Drugačiji vrh zida (garaža, staklena veza): dio osnove i visina. */
  vrhDio?: { gdje: Pravougaonik; vrh: number }
  /** Pločasti dijelovi iznad etaže: dokle ide i kota plafona. */
  plafon: { gdje: Pravougaonik; z: number }[]
  /** Podna konstrukcija kad je drugačija od osnove kuće (sprat). */
  pod: Pravougaonik[]
}
export interface PodaciNacrta {
  /** Kuća bez trijema i terase, u pravougaonicima koji se ne preklapaju. */
  gabarit: Pravougaonik[]
  natkriveno: Pravougaonik[]
  garaza?: Pravougaonik
  etaze: Etaza[]
  krov: Ravan[]
  kutije: Kutija[]
  obloge: Obloga[]
  zabati: Zabat[]
  oluci: T2[]
  /** Unutrašnji nosivi zidovi u prizemlju: redni broj među zidovima etaže. */
  nosivi: number[]
  stubovi: Pravougaonik[]
  /** Presjek A je po dubini (x je stalan), B po širini (y je stalan). */
  presjek: { a: number; b: number }
  stepenice?: { x: T2; y0: number; gaz: number; gazista: number; visina: number }
  orman: T2
  razdjelnik: T2
  pumpa: T2
  odvod: T2[]
}

const tan = (stepeni: number) => Math.tan((stepeni * Math.PI) / 180)
const TEREN = -0.32
const kutija = (vrsta: Kutija['vrsta'], ...m: Kutija['m']): Kutija => ({ vrsta, m })
const obloga = (
  osa: 'x' | 'y',
  od: number,
  doMjere: number,
  lice: number,
  smjer: 1 | -1,
  z0 = -0.02,
  z1 = 2.75,
): Obloga => ({ osa, od, doMjere, lice, smjer, z: [z0, z1] })

const lipaPodaci = (): PodaciNacrta => {
  const [x0, x1, y0, y1, e] = [0.85, 12.25, 3.05, 14.27, 2.95]
  const xm = (x0 + x1) / 2
  const h = ((x1 - x0) / 2) * tan(24)
  const r = h / tan(29)
  const [A, B, C, D]: Tacka[] = [
    [x0, y0, e],
    [x1, y0, e],
    [x1, y1, e],
    [x0, y1, e],
  ]
  const S0: Tacka = [xm, y0 + r, e + h]
  const S1: Tacka = [xm, y1 - r, e + h]
  const [ex, ey0, ey1] = [-0.55, 5.3, 9.1]
  const hw = (ey1 - ey0) / 2
  const he = hw * tan(24)
  const E0: Tacka = [ex + hw, 7.2, e + he]
  const E1: Tacka = [x0 + hw, 7.2, e + he]
  const letvice = Array.from({ length: 19 }, (_, i) =>
    kutija('drvo', 5.6, 5.7, 0.02 + i * 0.128, 0.065 + i * 0.128, 0, 2.7),
  )
  return {
    gabarit: [
      [1.4, 11.7, 3.6, 11.2],
      [0, 1.4, 5.8, 8.6],
      [5.1, 11.7, 11.2, 13.72],
      [7.75, 11.7, 0, 3.6],
    ],
    natkriveno: [
      [1.4, 5.1, 11.2, 13.72],
      [5.6, 7.75, 0, 3.6],
    ],
    garaza: [7.75, 11.7, 0, 5.05],
    etaze: [
      {
        raspored: lipa,
        kota: 0,
        vrhZida: 2.75,
        plafon: [
          { gdje: [1.4, 11.7, 3.6, 11.2], z: 2.65 },
          { gdje: [0, 1.4, 5.8, 8.6], z: 2.65 },
          { gdje: [5.1, 11.7, 11.2, 13.72], z: 2.65 },
        ],
        pod: [],
      },
    ],
    krov: [
      { tacke: [A, B, S0], ivice: [0], nagib: 29 },
      { tacke: [B, C, S1, S0], ivice: [0], nagib: 24 },
      { tacke: [C, D, S1], ivice: [0], nagib: 29 },
      { tacke: [D, A, S0, S1], ivice: [0], nagib: 24 },
      { tacke: [[ex, ey0, e], [x0, ey0, e], E1, E0], ivice: [0], nagib: 24, iznad: true },
      { tacke: [[x0, ey1, e], [ex, ey1, e], E0, E1], ivice: [0], nagib: 24, iznad: true },
      { tacke: [[ex, ey1, e], [ex, ey0, e], E0], ivice: [0], nagib: 24, iznad: true },
    ],
    kutije: [
      kutija('streha', x0, x1, y0, y1, 2.74, 2.93),
      kutija('streha', ex, x0, ey0, ey1, 2.74, 2.93),
      kutija('ravan', 5.3, 11.98, -0.55, 3.65, 2.7, 3.15),
      kutija('streha', 1.4, 1.7, 13.42, 13.72, TEREN, 2.75),
      kutija('beton', 5.54, 7.72, -0.05, 3.6, TEREN, -0.01),
      kutija('beton', 5.72, 7.7, -0.42, -0.05, TEREN, -0.15),
      kutija('beton', 1.35, 5.07, 11.2, 13.8, TEREN, -0.01),
      kutija('beton', 1.7, 5.07, 13.8, 14.15, TEREN, -0.15),
      ...letvice,
    ],
    obloge: [
      obloga('x', 2.02, 7.73, 3.6, -1),
      obloga('y', 0.06, 3.58, 7.75, -1),
      obloga('y', 11.23, 13.7, 5.1, -1),
      obloga('x', 1.42, 5.07, 11.2, 1),
    ],
    zabati: [],
    oluci: [
      [1.35, 3.76],
      [-0.05, 8.44],
      [11.75, 13.52],
      [11.75, 4],
      [1.35, 13.6],
    ],
    nosivi: [],
    stubovi: [
      [1.4, 1.7, 13.42, 13.72],
      [5.6, 5.7, 0.02, 2.4],
    ],
    // tačno kroz sljeme
    presjek: { a: 6.551, b: 7.9 },
    orman: [7.75, 5.6],
    razdjelnik: [6.47, 9.5],
    pumpa: [12.3, 9],
    odvod: [
      [11.1, 10.1],
      [11.1, 5.1],
      [5.06, 5.1],
      [5.06, -0.9],
    ],
  }
}

const dunjaPodaci = (): PodaciNacrta => {
  const [ys, zs, x0, x1, yp, yz] = [4, 2.75 + 0.12 + 3.45 * tan(22), -0.45, 10.25, -0.4, 7.45]
  const kota = (y: number) => zs - Math.abs(y - ys) * tan(22)
  const plafon = 2.45
  return {
    gabarit: [[0, 9.8, 1.5, 7]],
    natkriveno: [[0, 9.8, 0, 1.5]],
    etaze: [{ raspored: dunja, kota: 0, vrhZida: 2.75, plafon: [{ gdje: [0, 9.8, 1.5, 7], z: 2.65 }], pod: [] }],
    krov: [
      {
        tacke: [
          [x0, yp, kota(yp)],
          [x1, yp, kota(yp)],
          [x1, ys, zs],
          [x0, ys, zs],
        ],
        ivice: [0, 1, 3],
        nagib: 22,
      },
      {
        tacke: [
          [x1, yz, kota(yz)],
          [x0, yz, kota(yz)],
          [x0, ys, zs],
          [x1, ys, zs],
        ],
        ivice: [0, 1, 3],
        nagib: 22,
      },
    ],
    kutije: [
      ...[0.02, 3.18, 6.42, 9.6].map((x) => kutija('drvo', x, x + 0.18, 0.02, 0.2, -0.02, plafon - 0.2)),
      kutija('drvo', 0, 9.8, 0.03, 0.19, plafon - 0.2, plafon + 0.02),
      kutija('drvo', 0, 9.8, 0, 1.5, plafon, plafon + 0.02),
      kutija('beton', -0.02, 9.82, -0.04, 1.5, TEREN, -0.02),
      kutija('beton', 3.5, 6.3, -0.42, -0.04, TEREN, -0.17),
    ],
    obloge: [obloga('x', 2.75, 9.78, 1.5, -1, -0.02, plafon)],
    zabati: ([[0, 0.25] as T2, [9.55, 9.8] as T2] as const).flatMap((lica): Zabat[] => [
      {
        osa: 'y',
        lica,
        tacke: [
          [1.5, 2.74],
          [7, 2.74],
          [7, kota(7) - 0.09],
          [ys, zs - 0.09],
          [1.5, kota(1.5) - 0.09],
        ],
      },
      {
        osa: 'y',
        lica,
        drvo: true,
        tacke: [
          [0.02, plafon],
          [1.5, plafon],
          [1.5, kota(1.5) - 0.09],
          [0.02, kota(0.02) - 0.09],
        ],
      },
    ]),
    oluci: [
      [0.11, -0.05],
      [9.69, -0.05],
      [0.2, 7.05],
    ],
    nosivi: [],
    stubovi: [0.02, 3.18, 6.42, 9.6].map((x) => [x, x + 0.18, 0.02, 0.2]),
    presjek: { a: 5, b: 4.1 },
    orman: [3.17, 2],
    razdjelnik: [3.17, 4.2],
    pumpa: [10.4, 6.2],
    odvod: [
      [8.17, 5.9],
      [2.4, 5.9],
      [2.4, -0.9],
    ],
  }
}

const orahPodaci = (): PodaciNacrta => {
  const e = 2.85
  const krila = [
    [0, 5.4, 0, 9],
    [8.4, 13.3, 0, 10.4],
  ] as const
  const sljeme = krila.map(([a, b]) => e + ((b - a) / 2 + 0.26) * tan(38))
  const uz = 2.53
  const vrh = (i: number, x: number) => sljeme[i] - Math.abs(x - (krila[i][0] + krila[i][1]) / 2) * tan(38) - 0.09
  return {
    gabarit: [
      [0, 5.4, 0, 9],
      [5.4, 8.4, 2.2, 7.4],
      [8.4, 13.3, 2.3, 10.4],
    ],
    natkriveno: [[8.4, 13.3, 0, 2.3]],
    etaze: [
      {
        raspored: orah,
        kota: 0,
        vrhZida: 2.75,
        vrhDio: { gdje: [5.4, 8.4, 2, 7.5], vrh: uz },
        plafon: [
          { gdje: [0, 5.4, 0, 9], z: 2.65 },
          { gdje: [8.4, 13.3, 2.3, 10.4], z: 2.65 },
        ],
        pod: [],
      },
    ],
    krov: krila.flatMap(([a, b, c, d], i): Ravan[] => {
      const [p, q, xm, zs] = [0.26, 0.3, (a + b) / 2, sljeme[i]]
      return [
        {
          tacke: [
            [a - p, d + q, e],
            [a - p, c - q, e],
            [xm, c - q, zs],
            [xm, d + q, zs],
          ],
          ivice: [0, 1, 3],
          nagib: 38,
        },
        {
          tacke: [
            [b + p, c - q, e],
            [b + p, d + q, e],
            [xm, d + q, zs],
            [xm, c - q, zs],
          ],
          ivice: [0, 1, 3],
          nagib: 38,
        },
      ]
    }),
    kutije: [
      kutija('ravan', 5.4, 8.4, 1.55, 7.62, uz, 2.82),
      kutija('drvo', 8.65, 13.05, 0, 2.3, 2.51, 2.53),
      kutija('beton', 8.4, 13.3, -0.05, 2.3, TEREN, -0.01),
      kutija('beton', 9.6, 12.1, -0.42, -0.05, TEREN, -0.15),
      kutija('beton', 5.42, 8.38, 1.35, 2.2, TEREN, -0.01),
      kutija('beton', 5.7, 8.1, 0.95, 1.35, TEREN, -0.17),
    ],
    obloge: [
      obloga('y', 0, 2.2, 8.4, -1),
      obloga('y', 7.4, 10.4, 8.4, -1),
      obloga('y', 0, 10.4, 13.3, 1),
      obloga('x', 8.67, 13.03, 2.3, -1, -0.02, uz),
    ],
    zabati: [
      ...krila.flatMap(([a, b, c, d], i): Zabat[] =>
        [[c, c + 0.25] as T2, [d - 0.25, d] as T2].map((lica) => ({
          osa: 'x',
          lica,
          tacke: [
            [a, 2.74],
            [b, 2.74],
            [b, vrh(i, b)],
            [(a + b) / 2, sljeme[i] - 0.09],
            [a, vrh(i, a)],
          ],
        })),
      ),
      {
        osa: 'x',
        lica: [-0.02, 0],
        drvo: true,
        tacke: [
          [8.4, -0.02],
          [8.65, -0.02],
          [8.65, uz],
          [13.05, uz],
          [13.05, -0.02],
          [13.3, -0.02],
          [13.3, vrh(1, 13.3)],
          [10.85, sljeme[1] - 0.09],
          [8.4, vrh(1, 8.4)],
        ],
      },
    ],
    oluci: [
      [-0.05, 0.15],
      [5.45, 0.15],
      [8.35, 0.15],
      [13.35, 0.15],
    ],
    nosivi: [],
    stubovi: [],
    presjek: { a: 10.85, b: 5 },
    orman: [5.4, 3.2],
    razdjelnik: [4.15, 3.7],
    pumpa: [6.1, 8],
    odvod: [
      [10.9, 9.2],
      [7, 9.2],
      [7, -0.9],
    ],
  }
}

const brezaPodaci = (): PodaciNacrta => {
  const p2 = 3.05
  const vis = p2 + 2.62
  const pt = 2.52
  const [X0, X1, Y0, Y1] = [1.4, 9.4, 1.5, 8.5]
  const [ex, ey, xd, yd, et] = [-0.48, -0.38, 9.4, 5.35, pt + 0.17]
  const zt = (u: number) => et + u * 0.26
  const [hx, hy] = [X0 - ex, Y0 - ey]
  const s = 0.6
  const [a, b, c, d, E] = [X0 - s, X1 + s, Y0 - s, Y1 + s, vis + 0.2]
  const r = (d - c) / 2
  const H = r * tan(23)
  const ym = (c + d) / 2
  const [A, B, C, D]: Tacka[] = [
    [a, c, E],
    [b, c, E],
    [b, d, E],
    [a, d, E],
  ]
  const S0: Tacka = [a + r, ym, E + H]
  const S1: Tacka = [b - r, ym, E + H]
  const stubovi: T2[] = [
    [0.05, 0.05],
    [3.1, 0.05],
    [6.15, 0.05],
    [9.2, 0.05],
    [0.05, 2.5],
    [0.05, 4.9],
  ]
  return {
    gabarit: [
      [1.4, 9.4, 1.5, 8.5],
      [9.4, 12.7, 2.9, 8.5],
    ],
    natkriveno: [
      [0, 9.4, 0, 1.5],
      [0, 1.4, 1.5, 5.1],
    ],
    garaza: [9.4, 12.7, 2.9, 8.5],
    etaze: [
      {
        raspored: prizemlje,
        kota: 0,
        vrhZida: 2.76,
        vrhDio: { gdje: [9.3, 13, 2.8, 8.6], vrh: 2.85 },
        plafon: [],
        pod: [],
      },
      {
        raspored: sprat,
        kota: p2,
        vrhZida: 2.62,
        plafon: [{ gdje: [1.4, 9.4, 1.5, 8.5], z: 2.6 }],
        pod: sprat.ploca,
      },
    ],
    krov: [
      { tacke: [A, B, S1, S0], ivice: [0], nagib: 23 },
      { tacke: [B, C, S1], ivice: [0], nagib: 23 },
      { tacke: [C, D, S0, S1], ivice: [0], nagib: 23 },
      { tacke: [D, A, S0], ivice: [0], nagib: 23 },
      {
        tacke: [
          [ex, ey, et],
          [xd, ey, et],
          [xd, Y0, zt(hy)],
          [X0, Y0, zt(hx)],
        ],
        ivice: [0, 1],
        nagib: 14.6,
      },
      {
        tacke: [
          [ex, yd, et],
          [ex, ey, et],
          [X0, Y0, zt(hx)],
          [X0, yd, zt(hx)],
        ],
        ivice: [0, 3],
        nagib: 14.6,
      },
    ],
    kutije: [
      kutija('streha', a, b, c, d, vis - 0.01, E - 0.02),
      kutija('ravan', 9.4, 12.92, 2.68, 8.72, 2.83, 3.21),
      ...stubovi.map(([x, y]) => kutija('drvo', x, x + 0.18, y, y + 0.18, -0.01, pt - 0.2)),
      kutija('drvo', 0.05, 9.38, 0.06, 0.22, pt - 0.2, pt),
      kutija('drvo', 0.06, 0.22, 0.22, 5.08, pt - 0.2, pt),
      kutija('drvo', 0, 9.4, 0, 1.5, pt, pt + 0.02),
      kutija('beton', -0.04, 9.4, -0.05, 1.5, TEREN, -0.01),
      kutija('beton', -0.04, 1.4, 1.5, 5.1, TEREN, -0.01),
      kutija('beton', 6.9, 9.35, -0.42, -0.05, TEREN, -0.17),
    ],
    obloge: [
      obloga('x', 1.4, 4.4, 1.5, -1, p2 - 0.12, vis - 0.02),
      obloga('y', 1.5, 5, 1.4, -1, p2 - 0.12, vis - 0.02),
    ],
    zabati: [
      {
        osa: 'x',
        lica: [5, 5.1],
        tacke: [
          [0, pt + 0.02],
          [X0, pt + 0.02],
          [X0, zt(hx) - 0.09],
          [0, zt(0.48) - 0.09],
        ],
      },
    ],
    oluci: [
      [5.35, 1.45],
      [1.35, 8.3],
      [9.45, 1.7],
    ],
    // zid kod stepenica i zid između dnevne i gostinske nose grede sprata
    nosivi: [7, 10],
    stubovi: stubovi.map(([x, y]) => [x, x + 0.18, y, y + 0.18]),
    presjek: { a: 8.5, b: 3.25 },
    stepenice: { x: [8.17, 9.14], y0: 3.7, gaz: 0.27, gazista: 15, visina: p2 },
    orman: [7, 4.6],
    razdjelnik: [7, 6.9],
    pumpa: [13.3, 7.6],
    odvod: [
      [2.95, 7.2],
      [7.5, 7.2],
      [7.5, 6],
      [7.5, -0.9],
    ],
  }
}

export const NACRTI: Record<string, PodaciNacrta> = {
  lipa: lipaPodaci(),
  dunja: dunjaPodaci(),
  orah: orahPodaci(),
  breza: brezaPodaci(),
}
/** Kota terena uz kuću. */
export { TEREN }
