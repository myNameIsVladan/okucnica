import type { T2 } from '../podaci/nacrti'
import type { Pravougaonik } from '../podaci/tipovi'
import type { Crtez } from './crtac'
import {
  type Model,
  najveci,
  type OtvorNacrta,
  type ProstorijaNacrta,
  povrsinaP,
  unutra,
  uPravougaoniku,
  type ZidNacrta,
} from './geometrija'
import { namjestaj, type Prikljucak } from './namjestaj'

type Imena = (oznaka: string) => string

function puniDijelovi(z: ZidNacrta): Pravougaonik[] {
  const [osa, od, kraj, l0, l1] = z.zid
  const p: Pravougaonik[] = []
  let dokle = od
  const dio = (a: number, b: number) => {
    if (b - a > 0.001) p.push(osa === 'x' ? [a, b, l0, l1] : [l0, l1, a, b])
  }
  for (const o of z.otvori) {
    dio(dokle, o.od)
    dokle = o.doMjere
  }
  dio(dokle, kraj)
  return p
}

/** Zidovi: prvo obris pa ispuna, da se na sudarima ne vide linije. */
function zidovi(c: Crtez, z: ZidNacrta[], vrsta: 'puni' | 'vrste' | 'tihi') {
  const puni = z.map((q) => ({ q, p: puniDijelovi(q) }))
  for (const { p } of puni) for (const x of p) c.prav(...x, vrsta === 'tihi' ? 'obris tih' : 'obris')
  for (const { q, p } of puni)
    for (const x of p)
      c.prav(...x, vrsta === 'puni' ? 'isp zp' : vrsta === 'tihi' ? 'isp zt' : q.spoljni ? 'isp zs' : 'isp zu')
}

function otvor(c: Crtez, o: OtvorNacrta, tiho = false) {
  const [osa, , , l0, l1] = o.zid
  const k = tiho ? 'l3' : 'l2'
  const L = (a: number, b: number, p: number, q: number, kl = k) =>
    osa === 'x' ? c.linija(a, p, b, q, kl) : c.linija(p, a, q, b, kl)
  const s = (l0 + l1) / 2
  if (o.vrsta === 'prozor' || o.vrsta === 'staklo') {
    if (osa === 'x') c.prav(o.od, o.doMjere, l0, l1, 'isp bijelo')
    else c.prav(l0, l1, o.od, o.doMjere, 'isp bijelo')
    for (const p of o.vrsta === 'prozor' ? [l0, s - 0.025, s + 0.025, l1] : [s - 0.03, s + 0.03])
      L(o.od, o.doMjere, p, p)
    if (o.vrsta === 'staklo') for (const p of [l0, l1]) L(o.od, o.doMjere, p, p, 'l3')
    const polja = Math.max(1, Math.round((o.doMjere - o.od) / 1.1))
    for (let i = 0; i <= polja; i++) {
      const u = o.od + ((o.doMjere - o.od) * i) / polja
      L(u, u, s - 0.04, s + 0.04)
    }
  }
  if (o.vrsta === 'garaza') {
    L(o.od, o.doMjere, s, s, k)
    L(o.od, o.doMjere, l1 + 0.05, l1 + 0.05, 'l3 crt')
  }
  if (o.vrsta === 'prolaz') for (const p of [l0, l1]) L(o.od, o.doMjere, p, p, 'l3 crt')
  const krilo = (h: T2, kraj: T2, brava: T2) => {
    const r = Math.hypot(kraj[0] - h[0], kraj[1] - h[1])
    const [sx, sy] = [(kraj[0] + brava[0]) / 2, (kraj[1] + brava[1]) / 2]
    c.zauzmi(sx - r / 2, sx + r / 2, sy - r / 2, sy + r / 2)
    const [a, b] = [Math.atan2(kraj[1] - h[1], kraj[0] - h[0]), Math.atan2(brava[1] - h[1], brava[0] - h[0])]
    let d = b - a
    if (d > Math.PI) d -= 2 * Math.PI
    if (d < -Math.PI) d += 2 * Math.PI
    c.linija(...h, ...kraj, tiho ? 'l3' : 'l1')
    c.poligon(
      Array.from(
        { length: 13 },
        (_, i): T2 => [h[0] + r * Math.cos(a + (d * i) / 12), h[1] + r * Math.sin(a + (d * i) / 12)],
      ),
      'l3',
      false,
    )
  }
  if (o.vrsta === 'ulaz') {
    krilo([o.od, l1], [o.od, l1 + 1.02], [o.od + 1.02, l1])
    for (const p of [s - 0.03, s + 0.03]) L(o.od + 1.02, o.doMjere, p, p)
    L(o.od + 1.02, o.od + 1.02, l0, l1)
  }
  if (o.krilo) {
    const [x, y, w, h] = o.krilo
    const [duz, preko] = osa === 'x' ? [x + w / 2, y + h / 2] : [y + h / 2, x + w / 2]
    const lijevo = Math.abs(duz - o.od) < Math.abs(duz - o.doMjere)
    const [sarka, brava] = lijevo ? [o.od, o.doMjere] : [o.doMjere, o.od]
    const gore = preko > s
    const lice = gore ? l1 : l0
    const r = o.doMjere - o.od
    const P = (u: number, v: number): T2 => (osa === 'x' ? [u, v] : [v, u])
    krilo(P(sarka, lice), P(sarka, lice + (gore ? r : -r)), P(brava, lice))
  }
}

export function oznakaOtvora(c: Crtez, o: OtvorNacrta, pomak = 0) {
  if (!o.oznaka) return
  const [osa, , , l0, l1] = o.zid
  const u = (o.od + o.doMjere) / 2
  const preko = (l0 + l1) / 2 + pomak
  const [x, y] = osa === 'x' ? [u, preko] : [preko, u]
  c.krug(x, y, 2.5, 'mark')
  c.zauzmi(x - 2.6 / c.k, x + 2.6 / c.k, y - 2.6 / c.k, y + 2.6 / c.k)
  c.tekst(x, y, o.oznaka, { v: 2, k: 'jako', dy: 0.7 })
}

function natpisSobe(c: Crtez, p: ProstorijaNacrta, ime: string, { m2, tiho = false }: { m2: boolean; tiho?: boolean }) {
  const povrsina = `${c.broj(povrsinaP(p.dijelovi))} m²`
  const w = Math.max(ime.length * 1.3 + 5.5, 15)
  const [x, y] = c.slobodnoMjesto(p.dijelovi, w, m2 ? 8.2 : 3.4)
  c.zauzmi(x - w / 2 / c.k, x + w / 2 / c.k, y - 4.1 / c.k, y + 4.1 / c.k)
  if (m2)
    c.dodaj(
      `<rect class="natpis" x="${(c.X(x) - w / 2).toFixed(2)}" y="${(c.Y(y) - 4.1).toFixed(2)}" width="${w.toFixed(2)}" height="8.2" rx=".8"/>`,
    )
  c.tekst(x, y, `${p.broj}. ${ime}`, { v: 2.4, k: tiho ? 'tiho' : 'jako', dy: m2 ? -0.8 : 0.8 })
  if (m2) c.tekst(x, y, povrsina, { v: 2.3, k: 'broj', dy: 2.9 })
}

/** Nizovi mjera sa sve četiri strane kuće. */
export function spoljneMjere(c: Crtez, m: Model, etaza: number, otvori = true) {
  const odmak = 8
  const e = m.etaze[etaza]
  const spoljni = e.zidovi.filter((z) => z.spoljni)
  const okvir = spoljni.map((z) => z.okvir)
  const [x0, x1, y0, y1] = [
    Math.min(...okvir.map((o) => o[0])),
    Math.max(...okvir.map((o) => o[1])),
    Math.min(...okvir.map((o) => o[2])),
    Math.max(...okvir.map((o) => o[3])),
  ]
  const [ox0, ox1, oy0, oy1] = etaza ? [x0, x1, y0, y1] : m.obuhvat
  for (const [osa, strana] of [
    ['x', -1],
    ['x', 1],
    ['y', -1],
    ['y', 1],
  ] as const) {
    const [a, b] = osa === 'x' ? [x0, x1] : [y0, y1]
    const zid = [a, b]
    const otv: number[] = []
    for (const z of spoljni) {
      if (z.zid[0] !== osa) continue
      const [, od, kraj] = z.zid
      const vidi = [0.08, 0.3, 0.5, 0.7, 0.92].some((t) => m.slobodno(z, od + (kraj - od) * t, strana))
      if (!vidi) continue
      zid.push(od, kraj)
      if (otvori) for (const o of z.otvori) if (m.slobodno(z, (o.od + o.doMjere) / 2, strana)) otv.push(o.od, o.doMjere)
    }
    const rub = osa === 'x' ? (strana < 0 ? oy0 : oy1) : strana < 0 ? ox0 : ox1
    const mjesto = (mm: number) => rub + (strana * mm) / c.k
    const sve = [...new Set([...zid, ...otv])]
    if (sve.length < 3) {
      c.lanac(osa, [a, b], mjesto(odmak))
      continue
    }
    c.lanac(osa, sve, mjesto(odmak))
    const uglovi = [...new Set(zid.map((v) => Math.round(v * 100) / 100))].filter(
      (v) => v === a || v === b || !zid.some((q) => q !== v && Math.abs(q - v) < 0.27),
    )
    if (uglovi.length > 2 && uglovi.length < sve.length) {
      c.lanac(osa, uglovi, mjesto(odmak + 5.5))
      c.lanac(osa, [a, b], mjesto(odmak + 11))
    } else c.lanac(osa, [a, b], mjesto(odmak + 5.5))
  }
}

function stepenice(c: Crtez, m: Model, etaza: number, rijec: string) {
  const s = m.n.stepenice
  if (!s) return
  const kraj = s.y0 + s.gaz * s.gazista
  const x = (s.x[0] + s.x[1]) / 2
  // na spratu se vidi samo dio kroz otvor u ploči, prva gazišta su ispod susjedne sobe
  const pocetak = etaza
    ? Math.max(s.y0, ...m.etaze[etaza].pod.filter((p) => x > p[0] && x < p[1] && p[2] < s.y0).map((p) => p[3]))
    : s.y0
  c.prav(s.x[0], s.x[1], pocetak, kraj, 'nam')
  for (let i = 1; i < s.gazista; i++) {
    const y = s.y0 + i * s.gaz
    if (y > pocetak) c.linija(s.x[0], y, s.x[1], y, 'l3')
  }
  c.zauzmi(s.x[0], s.x[1], pocetak, kraj)
  const [a, b] = etaza ? [kraj - 0.1, pocetak + 0.2] : [s.y0 + 0.1, kraj - 0.2]
  c.linija(x, a, x, b, 'l2')
  c.krug(x, a, 0.6, 'l2')
  const g = etaza ? -1 : 1
  c.poligon(
    [
      [x - 0.07, b - g * 0.16],
      [x, b],
      [x + 0.07, b - g * 0.16],
    ],
    'l2',
    false,
  )
  c.tekst(x, (a + b) / 2, rijec, { v: 1.9, k: 'halo', ugao: -90, dx: -1 })
  if (etaza === 0) {
    const pol = s.y0 + s.gaz * 7
    c.linija(s.x[0] - 0.05, pol, s.x[1] + 0.05, pol + 0.3, 'l2')
  }
}

function presjeci(c: Crtez, m: Model, etaza = 0) {
  const pod = m.etaze[etaza].pod
  const [x0, x1, y0, y1] = etaza
    ? [
        Math.min(...pod.map((p) => p[0])),
        Math.max(...pod.map((p) => p[1])),
        Math.min(...pod.map((p) => p[2])),
        Math.max(...pod.map((p) => p[3])),
      ]
    : m.obuhvat
  const { a, b } = m.n.presjek
  const d = 3.6 / c.k
  const znak = (x: number, y: number, s: string, dx: number, dy: number) => {
    c.poligon(
      dx
        ? [
            [x, y - 0.8 / c.k],
            [x, y + 0.8 / c.k],
            [x + (dx * 1.8) / c.k, y],
          ]
        : [
            [x - 0.8 / c.k, y],
            [x + 0.8 / c.k, y],
            [x, y + (dy * 1.8) / c.k],
          ],
      'zid puna',
    )
    c.tekst(x, y, s, { v: 3.2, k: 'jako halo', dx: dx ? 2.6 : 0, dy: dx ? 1.1 : 3.4 })
  }
  for (const [y, s] of [
    [y0, -1],
    [y1, 1],
  ] as const) {
    c.linija(a, y + s * 0.02, a, y + s * d, 'presjek')
    znak(a, y + s * d, 'A', -1, 0)
  }
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ] as const) {
    c.linija(x + s * 0.02, b, x + s * d, b, 'presjek')
    znak(x + s * d, b, 'B', 0, 1)
  }
}

function podest(c: Crtez, m: Model) {
  for (const { vrsta, m: q } of m.n.kutije) if (vrsta === 'beton') c.prav(q[0], q[1], q[2], q[3], 'podest')
  for (const [a, b, d, e] of m.n.stubovi) c.prav(a, b, d, e, 'zid puna')
}

/** Osnova sa namještajem, nazivima i površinama. */
export function osnovaNamjestena(c: Crtez, m: Model, etaza: number, ime: Imena, gore: string) {
  const e = m.etaze[etaza]
  if (!etaza) podest(c, m)
  else for (const p of e.pod) c.prav(...p, 'isp bijelo')
  for (const p of e.prostorije) {
    const pod = e.raspored.podovi[p.oznaka] ?? 'parket'
    for (const d of p.dijelovi)
      c.prav(d[0] - 0.065, d[1] + 0.065, d[2] - 0.065, d[3] + 0.065, `isp ${unutra(p) ? `pod-${pod}` : 'pod-kamen'}`)
  }
  const nam = namjestaj(c, e, m.n.stepenice)
  nam.crtaj()
  stepenice(c, m, etaza, gore)
  zidovi(c, e.zidovi, 'puni')
  for (const z of e.zidovi) for (const o of z.otvori) otvor(c, o)
  for (const p of e.prostorije) {
    natpisSobe(c, p, ime(p.oznaka), { m2: true })
  }
  spoljneMjere(c, m, etaza)
  presjeci(c, m, etaza)
}

/** Osnova za izvođenje: bez namještaja, sa svim mjerama i oznakama otvora. */
export function osnovaMjere(c: Crtez, m: Model, etaza: number, ime: Imena, gore: string) {
  const e = m.etaze[etaza]
  if (!etaza) podest(c, m)
  stepenice(c, m, etaza, gore)
  zidovi(c, e.zidovi, 'vrste')
  for (const z of e.zidovi) for (const o of z.otvori) otvor(c, o)
  for (const z of e.zidovi) {
    if (z.spoljni || !z.otvori.length) {
      for (const o of z.otvori) oznakaOtvora(c, o)
      continue
    }
    const [osa, od, kraj, l0, l1] = z.zid
    const k = z.otvori.find((o) => o.krilo)?.krilo
    const naGore = k ? (osa === 'x' ? k[1] + k[3] / 2 : k[0] + k[2] / 2) > (l0 + l1) / 2 : false
    c.lanac(
      osa,
      [od, ...z.otvori.flatMap((o) => [o.od, o.doMjere]), kraj],
      naGore ? l0 - (osa === 'x' ? 4.8 : 3.4) / c.k : l1 + (osa === 'x' ? 3.4 : 5.2) / c.k,
    )
    for (const o of z.otvori) oznakaOtvora(c, o)
  }
  for (const p of e.prostorije) {
    const [a, b, d, f] = najveci(p)
    const [w, h] = [b - a, f - d]
    c.lanac('x', [a, b], slobodnaOsa(c, 'x', [a, b], d, h))
    c.lanac('y', [d, f], slobodnaOsa(c, 'y', [d, f], a, w))
  }
  for (const p of e.prostorije) natpisSobe(c, p, ime(p.oznaka), { m2: true })
  spoljneMjere(c, m, etaza)
  presjeci(c, m, etaza)
}

/** Kota kroz prostoriju se pomjera dok ne nađe mjesto gdje ne ide preko druge kote. */
function slobodnaOsa(c: Crtez, osa: 'x' | 'y', [a, b]: T2, od: number, duzina: number) {
  let najbolje = od + duzina / 2
  let cijena = Number.POSITIVE_INFINITY
  for (const t of [0.22, 0.3, 0.16, 0.38, 0.5, 0.62, 0.7, 0.78, 0.84]) {
    const m = od + duzina * t
    const [x0, x1, y0, y1] =
      osa === 'x'
        ? [c.X(a) + 1, c.X(b) - 1, c.Y(m) - 3.2, c.Y(m) + 1.4]
        : [c.X(m) - 3.2, c.X(m) + 1.4, c.Y(b) + 1, c.Y(a) - 1]
    let sudar = 0
    for (const [p, q, r, s] of c.zauzeto) {
      const [w, h] = [Math.min(x1, q) - Math.max(x0, p), Math.min(y1, s) - Math.max(y0, r)]
      // ukrštanje dvije kote ne smeta, smeta kad idu jedna uz drugu
      const duz = q - p > s - r === (osa === 'x')
      if (w > 0 && h > 0) sudar += duz ? w * h * 2 : 0.5
    }
    if (sudar < cijena - 0.01) [cijena, najbolje] = [sudar, m]
  }
  return najbolje
}

/** Glavni odvod i najkraći ogranci od svakog mjesta sa vodom. */
function odvod(c: Crtez, m: Model, mjesta: readonly Prikljucak[]) {
  const put = m.n.odvod
  for (const { x, y } of mjesta) {
    let [najblize, d]: [T2, number] = [put[0], Number.POSITIVE_INFINITY]
    for (let i = 1; i < put.length; i++) {
      const [[a, b], [e, f]] = [put[i - 1], put[i]]
      const t = Math.max(0, Math.min(1, ((x - a) * (e - a) + (y - b) * (f - b)) / ((e - a) ** 2 + (f - b) ** 2)))
      const p: T2 = [a + t * (e - a), b + t * (f - b)]
      const r = Math.hypot(p[0] - x, p[1] - y)
      if (r < d) [najblize, d] = [p, r]
    }
    if (d > 0.08) c.linija(x, y, ...najblize, 'cijev-g')
  }
  c.poligon(put, 'cijev-o', false)
  for (let i = 1; i < put.length; i++) {
    const [[a, b], [e, f]] = [put[i - 1], put[i]]
    c.zauzmi(Math.min(a, e) - 0.05, Math.max(a, e) + 0.05, Math.min(b, f) - 0.05, Math.max(b, f) + 0.05)
  }
}

/** Lampa iz prikaza je mrlja svjetla ispred zida; ovdje se vraća na najbliži spoljni zid. */
function uzZid(m: Model, x: number, y: number): T2 {
  let [mjesto, d]: [T2, number] = [[x, y], Number.POSITIVE_INFINITY]
  for (const z of m.etaze[0].zidovi) {
    if (!z.spoljni) continue
    const [a, b, e, f] = z.okvir
    const p: T2 = [Math.min(Math.max(x, a), b), Math.min(Math.max(y, e), f)]
    const r = Math.hypot(p[0] - x, p[1] - y)
    if (r < d && r > 0) [mjesto, d] = [[p[0] + ((x - p[0]) / r) * 0.12, p[1] + ((y - p[1]) / r) * 0.12], r]
  }
  return mjesto
}

export interface Prodor extends Prikljucak {
  oznaka: string
}
/** Mjesta gdje cijevi prolaze kroz ploču, od lijevog ugla kuće ka ulici. */
export function prodori(m: Model): Prodor[] {
  const prazan = { d: [], k: 1, X: Number, Y: Number } as unknown as Crtez
  for (const f of ['prav', 'krug', 'linija', 'dodaj', 'zauzmi'] as const)
    (prazan as unknown as Record<string, unknown>)[f] = () => {}
  return m.etaze.flatMap((e) => namjestaj(prazan, e, m.n.stepenice).voda).map((v, i) => ({ ...v, oznaka: `K${i + 1}` }))
}
export const prodoriPrizemlja = (m: Model) => {
  const prazan = { d: [], k: 1, X: Number, Y: Number } as unknown as Crtez
  for (const f of ['prav', 'krug', 'linija', 'dodaj', 'zauzmi'] as const)
    (prazan as unknown as Record<string, unknown>)[f] = () => {}
  const u = namjestaj(prazan, m.etaze[0], m.n.stepenice).voda.length
  return prodori(m).slice(0, u)
}

export function temelji(c: Crtez, m: Model) {
  const { gabarit, natkriveno, nosivi, stubovi } = m.n
  for (const p of [...gabarit, ...natkriveno]) c.prav(...p, 'obris tih')
  for (const p of gabarit) c.prav(...p, 'isp ploca')
  for (const p of natkriveno) c.prav(...p, 'isp podest0')
  const trake = m.etaze[0].zidovi
    .filter((z, i) => z.spoljni || nosivi.includes(i))
    .map(({ zid: [osa, a, b, l0, l1] }): Pravougaonik => {
      const s = (l0 + l1) / 2
      const [u, v] = [a - (l1 - l0 > 0.15 ? 0.075 : 0), b + (l1 - l0 > 0.15 ? 0.075 : 0)]
      return osa === 'x' ? [u, v, s - 0.2, s + 0.2] : [s - 0.2, s + 0.2, u, v]
    })
  for (const t of trake) c.prav(...t, 'obris crt')
  for (const t of trake) c.prav(...t, 'isp traka')
  for (const z of m.etaze[0].zidovi) if (z.spoljni) c.prav(...z.okvir, 'l3')
  for (const [a, b, d, e] of stubovi)
    if (e - d < 1) {
      const [x, y] = [(a + b) / 2, (d + e) / 2]
      c.prav(x - 0.25, x + 0.25, y - 0.25, y + 0.25, 'l2 crt')
      c.prav(a, b, d, e, 'zid puna')
    } else c.prav(a - 0.15, b + 0.15, d, e, 'l2 crt')
  odvod(c, m, prodoriPrizemlja(m))
  for (const p of prodoriPrizemlja(m)) {
    c.krug(p.x, p.y, p.vrsta === 'wc' ? 1.6 : 1.1, 'mark')
    c.tekst(p.x, p.y, p.oznaka, { v: 2.2, k: 'jako halo', dx: 3.6, dy: 0.8 })
  }
  spoljneMjere(c, m, 0, false)
  presjeci(c, m)
}

export function instalacije(
  c: Crtez,
  m: Model,
  etaza: number,
  ime: Imena,
  oznake: Record<'orman' | 'razdjelnik' | 'pumpa', string>,
) {
  const e = m.etaze[etaza]
  zidovi(c, e.zidovi, 'tihi')
  for (const z of e.zidovi) for (const o of z.otvori) otvor(c, o, true)
  const nam = namjestaj(c, e, m.n.stepenice)
  c.dodaj('<g opacity=".45">')
  nam.crtaj()
  c.dodaj('</g>')
  const puno = (x: number, y: number, uz: 'x' | 'y') =>
    e.zidovi.some((z) => {
      if (z.zid[0] !== uz || !uPravougaoniku(z.okvir, x, y, 0.06)) return false
      const u = uz === 'x' ? x : y
      return !z.otvori.some((o) => u > o.od - 0.15 && u < o.doMjere + 0.15)
    })
  let uticnica = 0
  const uti = (x: number, y: number, dx: number, dy: number) => {
    uticnica++
    const [X, Y] = [c.X(x + dx * 0.02), c.Y(y + dy * 0.02)]
    const u = dx ? (dx > 0 ? 90 : -90) : dy > 0 ? 0 : 180
    c.dodaj(
      `<g class="el" transform="translate(${X.toFixed(2)} ${Y.toFixed(2)}) rotate(${u})"><path d="M-1.2 -2.2A1.2 1.2 0 0 0 1.2 -2.2M0 0V-1M-1.2 -1H1.2"/></g>`,
    )
  }
  let sijalica = 0
  const svjetlo = (x: number, y: number) => {
    sijalica++
    c.zauzmi(x - 2 / c.k, x + 2 / c.k, y - 2 / c.k, y + 2 / c.k)
    const [X, Y] = [c.X(x).toFixed(2), c.Y(y).toFixed(2)]
    c.dodaj(
      `<g class="el" transform="translate(${X} ${Y})"><circle r="1.7"/><path d="M-1.2 -1.2L1.2 1.2M-1.2 1.2L1.2 -1.2"/></g>`,
    )
  }
  for (const p of e.prostorije) {
    const d = najveci(p)
    const [a, b, f, g] = d
    const sirok = b - a > g - f
    const duga = Math.max(b - a, g - f)
    if (duga > 4.4)
      for (const t of [0.27, 0.73])
        svjetlo(sirok ? a + (b - a) * t : (a + b) / 2, sirok ? (f + g) / 2 : f + (g - f) * t)
    else svjetlo((a + b) / 2, (f + g) / 2)
    if (!unutra(p)) continue
    if (['kupatilo', 'toalet', 'kuhinja'].includes(p.oznaka)) continue
    const o = 0.35
    let n = 0
    const najvise = ['dnevna', 'garaza'].includes(p.oznaka) ? 7 : ['ulaz', 'hodnik'].includes(p.oznaka) ? 2 : 5
    for (const [x, y, dx, dy] of [
      [a + o, f, 0, 1],
      [b - o, g, 0, -1],
      [b, f + o, -1, 0],
      [a, g - o, 1, 0],
      [b - o, f, 0, 1],
      [a + o, g, 0, -1],
      [a, f + (g - f) / 2, 1, 0],
      [b, f + (g - f) / 2, -1, 0],
    ] as const)
      if (n < najvise && puno(x - dx * 0.05, y - dy * 0.05, dx ? 'y' : 'x')) {
        uti(x, y, dx, dy)
        n++
      }
  }
  // iznad radne ploče i pored umivaonika
  for (const [x0, x1, y0, y1] of nam.ploce) {
    const sirok = x1 - x0 > y1 - y0
    for (const t of [0.22, 0.78]) {
      const [x, y] = sirok ? [x0 + (x1 - x0) * t, (y0 + y1) / 2] : [(x0 + x1) / 2, y0 + (y1 - y0) * t]
      for (const [zx, zy, dx, dy] of sirok
        ? ([
            [x, y1, 0, -1],
            [x, y0, 0, 1],
          ] as const)
        : ([
            [x0, y, 1, 0],
            [x1, y, -1, 0],
          ] as const))
        if (
          e.zidovi.some(
            (z) => z.zid[0] === (dx ? 'y' : 'x') && uPravougaoniku(z.okvir, zx - dx * 0.05, zy - dy * 0.05, 0.06),
          )
        )
          uti(zx, zy, dx, dy)
    }
  }
  for (const v of nam.voda)
    if (v.vrsta === 'umivaonik') {
      uticnica++
      c.tekst(v.x, v.y, 'IP44', { v: 1.7, k: 'eltekst halo', dy: -3.2 })
    }
  // prekidač je na strani brave, u sobi u koju se vrata otvaraju
  let prekidac = 0
  // kuća bez ulaznih vrata ima ulaz kroz klizno staklo prema ulici
  const ulazKrozStaklo = m.otvori.some((o) => o.vrsta === 'ulaz')
    ? undefined
    : m.otvori.find((o) => o.vrsta === 'staklo')
  const taster = (px: number, py: number) => {
    prekidac++
    c.krug(px, py, 0.65, 'el puna')
    c.dodaj(`<path class="el" d="M${c.X(px).toFixed(2)} ${c.Y(py).toFixed(2)}l1.6 -1.9l.9 .7"/>`)
  }
  for (const z of e.zidovi)
    for (const o of z.otvori)
      if (['ulaz', 'garaza', 'prolaz'].includes(o.vrsta) || o === ulazKrozStaklo) {
        // unutrašnja strana spoljnog zida je ona gdje počinje prostorija
        const [osa, , , l0, l1] = z.zid
        const u = o.doMjere + 0.13
        const lice = m.prostorijaNa(etaza, ...(osa === 'x' ? ([u, l1 + 0.1] as const) : ([l1 + 0.1, u] as const)))
          ? l1 + 0.07
          : l0 - 0.07
        taster(...(osa === 'x' ? ([u, lice] as const) : ([lice, u] as const)))
      } else if (o.krilo) {
        const [osa, , , l0, l1] = z.zid
        const [x, y, w, h] = o.krilo
        const [duz, preko] = osa === 'x' ? [x + w / 2, y + h / 2] : [y + h / 2, x + w / 2]
        const u = Math.abs(duz - o.od) < Math.abs(duz - o.doMjere) ? o.doMjere + 0.13 : o.od - 0.13
        const lice = preko > (l0 + l1) / 2 ? l1 + 0.07 : l0 - 0.07
        const [px, py] = osa === 'x' ? [u, lice] : [lice, u]
        taster(px, py)
      }
  if (!etaza) {
    for (const [x, y] of m.kuca.lampe) svjetlo(...uzZid(m, x, y))
    odvod(c, m, nam.voda)
    const [ox, oy] = m.n.odvod[m.n.odvod.length - 1]
    c.tekst(ox, oy, 'Ø110', { v: 2, k: 'halo', dy: 3.4 })
    const kv = (t: T2, s: string) => {
      const [X, Y] = [c.X(t[0]), c.Y(t[1])]
      c.dodaj(`<rect class="orman" x="${(X - 3.2).toFixed(2)}" y="${(Y - 1.9).toFixed(2)}" width="6.4" height="3.8"/>`)
      c.tekst(...t, s, { v: 2.2, k: 'jako', dy: 0.8 })
    }
    kv(m.n.orman, oznake.orman)
    kv(m.n.razdjelnik, oznake.razdjelnik)
    kv(m.n.pumpa, oznake.pumpa)
  }
  for (const v of nam.voda) {
    c.krug(v.x, v.y, 1.5, 'voda')
    c.krug(v.x, v.y, 0.5, 'voda puna')
  }
  for (const p of e.prostorije) {
    natpisSobe(c, p, ime(p.oznaka), { m2: false, tiho: true })
  }
  return { uticnica, sijalica, prekidac, voda: nam.voda.length }
}
