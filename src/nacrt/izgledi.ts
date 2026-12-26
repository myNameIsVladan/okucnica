import { type Kutija, type T2, TEREN } from '../podaci/nacrti'
import type { Pravougaonik, Tacka } from '../podaci/tipovi'
import type { Crtez } from './crtac'
import {
  duzPresjeka,
  type Model,
  type OtvorNacrta,
  presjekRavni,
  spoji,
  unutra,
  uPravougaoniku,
  type ZidNacrta,
} from './geometrija'

export type Strana = 'ulica' | 'dvoriste' | 'lijevo' | 'desno'
/** u je desno na crtežu, d raste od posmatrača. */
export const POGLED: Record<
  Strana,
  { u(x: number, y: number): number; d(x: number, y: number): number; osa: 'x' | 'y' }
> = {
  ulica: { u: (x) => x, d: (_, y) => y, osa: 'x' },
  dvoriste: { u: (x) => -x, d: (_, y) => -y, osa: 'x' },
  lijevo: { u: (_, y) => -y, d: (x) => x, osa: 'y' },
  desno: { u: (_, y) => y, d: (x) => -x, osa: 'y' },
}
interface Komad {
  d: number
  crtaj(): void
}
const red = (a: number, b: number): T2 => [Math.min(a, b), Math.max(a, b)]

/** Donja i gornja ivica poligona na mjestu u. */
function visinaNa(t: readonly T2[], u: number): T2 {
  const v: number[] = []
  for (let i = 0; i < t.length; i++) {
    const [p, q] = [t[i], t[(i + 1) % t.length]]
    if ((p[0] - u) * (q[0] - u) < 0) v.push(p[1] + ((u - p[0]) / (q[0] - p[0])) * (q[1] - p[1]))
  }
  return [Math.min(...v), Math.max(...v)]
}

function uOkviru(P: (typeof POGLED)[Strana], [x0, x1, y0, y1]: Pravougaonik) {
  const [a, b] = [P.u(x0, y0), P.u(x1, y1)]
  const [c, d] = [P.d(x0, y0), P.d(x1, y1)]
  return { u: red(a, b), d: red(c, d) }
}

function prozor(c: Crtez, o: OtvorNacrta, u: T2, kota: number) {
  const [a, b] = u
  const [z0, z1] = [kota + o.dno, kota + o.vrh]
  if (o.vrsta === 'garaza') {
    c.prav(a, b, z0, z1, 'stolarija')
    for (let i = 1; i < 5; i++) c.linija(a, z0 + ((z1 - z0) * i) / 5, b, z0 + ((z1 - z0) * i) / 5, 'l3')
    return
  }
  if (o.vrsta === 'vrata' || o.vrsta === 'prolaz') {
    c.prav(a, b, z0, z1, 'nam')
    return
  }
  c.prav(a, b, z0, z1, 'stolarija')
  const polja = o.vrsta === 'ulaz' ? 0 : b - a > 2.6 ? 3 : b - a > 1.25 ? 2 : 1
  const k = 0.06
  if (o.vrsta === 'ulaz') {
    // krilo je kod početka otvora; na pogledu otpozadi se ne vidi
    c.prav(a + k, a + 1.02, z0, z1 - k, 'drvo-isp')
    c.prav(a + 1.08, b - k, z0 + 0.03, z1 - k, 'staklo')
    c.linija(a + 0.9, z0 + 0.55, a + 0.9, z0 + 1.75, 'l1')
  }
  for (let i = 0; i < polja; i++) {
    const w = (b - a) / polja
    c.prav(a + i * w + k, a + (i + 1) * w - k, z0 + k, z1 - k, 'staklo')
  }
  if (o.vrsta === 'prozor') c.linija(a - 0.04, z0 - 0.02, b + 0.04, z0 - 0.02, 'l2')
}

/** Vodoravne linije crijepa na kosoj ravni, da se krov čita kao krov. */
function crijep(c: Crtez, t: T2[]) {
  const zz = t.map((p) => p[1])
  const [z0, z1] = [Math.min(...zz), Math.max(...zz)]
  for (let z = z0 + 0.16; z < z1 - 0.03; z += 0.16) {
    const u: number[] = []
    for (let i = 0; i < t.length; i++) {
      const [a, b] = [t[i], t[(i + 1) % t.length]]
      if ((a[1] - z) * (b[1] - z) < 0) u.push(a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0]))
    }
    if (u.length > 1) c.linija(Math.min(...u), z, Math.max(...u), z, 'crijep')
  }
}

/** Koliko se terena vidi pored kuće na presjeku. */
export const RUB = 0.65

const KLASA: Record<Kutija['vrsta'], string> = {
  drvo: 'drvo-isp',
  streha: 'bijelo-l',
  beton: 'beton-l',
  ravan: 'bijelo-l',
}

function zidneKomade(c: Crtez, m: Model, P: (typeof POGLED)[Strana], zid: ZidNacrta[], presjek: boolean): Komad[] {
  const komadi: Komad[] = []
  const lica = new Map<string, { d: number; z: T2; u: T2[]; gornji: boolean; donji: boolean }>()
  for (const z of zid) {
    const q = uOkviru(P, z.okvir)
    const kljuc = `${q.d[0].toFixed(2)}|${z.z[0].toFixed(2)}|${z.z[1].toFixed(2)}`
    const l = lica.get(kljuc) ?? {
      d: q.d[0],
      z: z.z,
      u: [],
      gornji: !presjek && m.etaze.length > 1 && z.etaza === 0 && z.z[1] < 2.8,
      donji: !presjek && z.etaza === 1,
    }
    l.u.push(q.u)
    lica.set(kljuc, l)
    if (z.zid[0] === P.osa)
      for (const o of z.otvori) {
        const w = P.osa === 'x' ? red(P.u(o.od, 0), P.u(o.doMjere, 0)) : red(P.u(0, o.od), P.u(0, o.doMjere))
        komadi.push({ d: q.d[0] - 0.03, crtaj: () => prozor(c, o, w, m.etaze[o.etaza].kota) })
      }
  }
  for (const { d, z, u, gornji, donji } of lica.values())
    for (const [a, b] of spoji(u))
      komadi.push({
        d,
        crtaj: () => {
          c.prav(a, b, z[0], z[1], 'isp fasada')
          const k = presjek ? 'l3' : 'l2'
          c.linija(a, z[0], a, z[1], k)
          c.linija(b, z[0], b, z[1], k)
          if (!gornji) c.linija(a, z[1], b, z[1], k)
          if (!donji) c.linija(a, z[0], b, z[0], k)
          if (!presjek && !donji && z[0] < -0.3) {
            c.prav(a, b, z[0], -0.02, 'sokla')
          }
        },
      })
  return komadi
}

function kutije(c: Crtez, P: (typeof POGLED)[Strana], k: Kutija[]): Komad[] {
  return k.map(({ m: [x0, x1, y0, y1, z0, z1], vrsta }) => {
    const q = uOkviru(P, [x0, x1, y0, y1])
    return { d: q.d[0], crtaj: () => c.prav(...q.u, z0, z1, KLASA[vrsta]) }
  })
}

/** Izgled kuće sa jedne strane, od najdaljeg dijela ka najbližem. */
export function fasada(c: Crtez, m: Model, strana: Strana) {
  const P = POGLED[strana]
  const komadi = [
    ...zidneKomade(
      c,
      m,
      P,
      m.etaze.flatMap((e) => e.zidovi).filter((z) => z.spoljni),
      false,
    ),
    ...kutije(c, P, m.n.kutije),
  ]
  for (const o of m.n.obloge) {
    const lice = o.osa === 'x' ? P.d(0, o.lice) : P.d(o.lice, 0)
    const ka = o.osa === 'x' ? P.d(0, o.smjer) : P.d(o.smjer, 0)
    if (o.osa !== P.osa || ka > 0) continue
    const u = o.osa === 'x' ? red(P.u(o.od, 0), P.u(o.doMjere, 0)) : red(P.u(0, o.od), P.u(0, o.doMjere))
    komadi.push({
      d: lice - 0.02,
      crtaj: () => {
        c.prav(...u, ...o.z, 'drvo-isp')
        for (let x = u[0] + 0.14; x < u[1] - 0.03; x += 0.14) c.linija(x, o.z[0], x, o.z[1], 'letva')
      },
    })
  }
  for (const z of m.n.zabati) {
    if (z.osa !== P.osa) continue
    const [a, b] = z.lica
    const d = Math.min(...(z.osa === 'x' ? [P.d(0, a), P.d(0, b)] : [P.d(a, 0), P.d(b, 0)]))
    const t = z.tacke.map(([u, v]): T2 => [z.osa === 'x' ? P.u(u, 0) : P.u(0, u), v])
    komadi.push({
      d: d - (z.drvo ? 0.02 : 0.01),
      crtaj: () => {
        c.poligon(t, z.drvo ? 'drvo-isp' : 'isp fasada')
        if (z.drvo) {
          const [l, r] = red(Math.min(...t.map((p) => p[0])), Math.max(...t.map((p) => p[0])))
          for (let x = l + 0.137; x < r - 0.03; x += 0.14) {
            const [v0, v1] = visinaNa(t, x)
            if (Number.isFinite(v0)) c.linija(x, v0, x, v1, 'letva')
          }
        }
      },
    })
  }
  for (const r of m.n.krov) {
    const t = r.tacke.map(([x, y, z]): T2 => [P.u(x, y), z])
    const dub = r.tacke.map(([x, y]) => P.d(x, y))
    const povrsina = Math.abs(
      t.reduce((s, p, i) => s + p[0] * t[(i + 1) % t.length][1] - t[(i + 1) % t.length][0] * p[1], 0),
    )
    if (povrsina > 0.05)
      komadi.push({
        d: Math.min(...dub),
        crtaj: () => {
          c.poligon(t, 'krov')
          crijep(c, t)
        },
      })
    for (const i of r.ivice) {
      const [a, b] = [t[i], t[(i + 1) % t.length]]
      if (Math.abs(a[0] - b[0]) < 0.02) continue
      komadi.push({
        d: Math.min(dub[i], dub[(i + 1) % t.length]) - 0.01,
        crtaj: () => c.poligon([a, b, [b[0], b[1] - 0.2], [a[0], a[1] - 0.2]], 'celo'),
      })
    }
  }
  for (const k of komadi.sort((a, b) => b.d - a.d)) k.crtaj()
  const [x0, x1, y0, y1] = m.obuhvat
  const u = red(P.u(x0, y0), P.u(x1, y1))
  c.linija(u[0] - 1.1, TEREN, u[1] + 1.1, TEREN, 'teren')
}

/** Presjek: A gleda ka lijevoj strani kuće, B ka dvorištu. */
export function presjek(c: Crtez, m: Model, koji: 'a' | 'b', ime: (oznaka: string) => string, slojevi: string[]) {
  const { n } = m
  const [osa, na, P] =
    koji === 'a' ? ([0, n.presjek.a, POGLED.desno] as const) : ([1, n.presjek.b, POGLED.ulica] as const)
  const siječe = (p: Pravougaonik) => (osa ? na > p[2] && na < p[3] : na > p[0] && na < p[1])
  const iza = (p: Pravougaonik) => (osa ? p[2] >= na : p[1] <= na)
  const duz = (p: Pravougaonik): T2 => (osa ? [p[0], p[1]] : [p[2], p[3]])
  const svi = m.etaze.flatMap((e) => e.zidovi)

  // dio iza ravni presjeka
  const komadi = [
    ...zidneKomade(
      c,
      m,
      P,
      svi.filter((z) => iza(z.okvir)),
      true,
    ),
    ...kutije(
      c,
      P,
      n.kutije.filter(({ m: [a, b, d, e], vrsta }) => vrsta !== 'streha' && iza([a, b, d, e])),
    ),
  ]
  for (const k of komadi.sort((a, b) => b.d - a.d)) k.crtaj()

  // tlo i temelji
  const osnova = duzPresjeka(n.gabarit, osa, na)
  const natkriveno = duzPresjeka(n.natkriveno, osa, na)
  const [l, r] = (() => {
    const [x0, x1, y0, y1] = m.obuhvat
    return osa ? [x0 - RUB, x1 + RUB] : [y0 - RUB, y1 + RUB]
  })()
  c.prav(l, r, TEREN - 1.05, TEREN, 'isp tlo')
  c.linija(l, TEREN, r, TEREN, 'teren')
  for (const [a, b] of natkriveno) {
    c.prav(a, b, TEREN - 0.2, TEREN, 'sljunak')
    c.prav(a, b, TEREN, -0.02, 'beton')
  }
  const presjeceni = svi.filter((z) => siječe(z.okvir))
  for (const [i, z] of m.etaze[0].zidovi.entries())
    if (siječe(z.okvir) && (z.spoljni || n.nosivi.includes(i))) {
      const [a, b] = duz(z.okvir)
      const s = (a + b) / 2
      if (b - a < 1) c.prav(s - 0.2, s + 0.2, TEREN - 0.8, TEREN, 'beton')
    }
  for (const [a, b] of osnova) {
    c.prav(a + 0.35, b - 0.35, TEREN - 0.2, TEREN, 'sljunak')
    c.prav(a, b, TEREN, -0.17, 'beton')
    c.prav(a, b, -0.17, -0.07, 'izolacija')
    c.prav(a, b, -0.07, 0, 'estrih')
  }
  if (n.garaza && siječe(n.garaza)) {
    const [a, b] = duz(n.garaza)
    c.prav(a, b, TEREN, -0.02, 'isp bijelo')
    c.prav(a, b, -0.41, -0.26, 'beton')
  }

  // zidovi u presjeku, sa otvorima
  for (const z of presjeceni) {
    const [a, b] = duz(z.okvir)
    if (b - a > 1) continue
    const kota = m.etaze[z.etaza].kota
    const o = z.otvori.find((q) => na > q.od && na < q.doMjere)
    const k = z.spoljni ? 'zid-s' : 'zid-u'
    const donja = z.etaza === 0 && z.spoljni && !z.otvori.some((q) => q.vrsta === 'garaza') ? -0.17 : z.z[0]
    if (!o) {
      c.prav(a, b, donja, z.z[1], k)
      continue
    }
    if (kota + o.dno > donja + 0.02) c.prav(a, b, donja, kota + o.dno, k)
    c.prav(a, b, kota + o.vrh, z.z[1], k)
    if (o.vrsta !== 'vrata' && o.vrsta !== 'prolaz') {
      const s = (a + b) / 2
      c.prav(s - 0.035, s + 0.035, kota + o.dno, kota + o.vrh, 'staklo')
      c.linija(a, kota + o.dno, a, kota + o.vrh, 'l3')
      c.linija(b, kota + o.dno, b, kota + o.vrh, 'l3')
    } else for (const x of [a, b]) c.linija(x, kota, x, kota + o.vrh, 'l3')
  }

  // krov
  const kosine = n.krov
    .map((q) => ({ s: presjekRavni(q.tacke as Tacka[], osa, na), nagib: q.nagib, iznad: q.iznad }))
    .filter((q): q is { s: [T2, T2]; nagib: number; iznad: boolean | undefined } => q.s !== null)
  const visinaKrova = (u: number) =>
    Math.max(
      ...kosine.map(({ s: [a, b] }) =>
        u >= a[0] - 0.01 && u <= b[0] + 0.01
          ? a[1] + ((u - a[0]) / (b[0] - a[0])) * (b[1] - a[1])
          : Number.NEGATIVE_INFINITY,
      ),
    )
  for (const { m: q, vrsta } of n.kutije) {
    const p: Pravougaonik = [q[0], q[1], q[2], q[3]]
    if (siječe(p) && vrsta !== 'beton')
      c.prav(...duz(p), q[4], q[5], vrsta === 'ravan' ? 'grede' : vrsta === 'drvo' ? 'drvo-isp' : 'bijelo-l')
    if (siječe(p) && vrsta === 'beton' && q[5] < -0.05) c.prav(...duz(p), q[4], q[5], 'beton')
  }
  // međuspratna ploča, plafoni i izolacija
  for (const e of m.etaze) {
    if (e.kota)
      for (const [a, b] of duzPresjeka(e.pod, osa, na)) {
        c.prav(a, b, e.kota - 0.32, e.kota - 0.07, 'grede')
        c.prav(a, b, e.kota - 0.07, e.kota, 'estrih')
      }
    for (const p of e.plafon)
      if (siječe(p.gdje)) {
        const [a, b] = duz(p.gdje)
        c.prav(a + 0.02, b - 0.02, e.kota + p.z + 0.04, e.kota + p.z + 0.34, 'izolacija')
        c.prav(a + 0.02, b - 0.02, e.kota + p.z, e.kota + p.z + 0.04, 'estrih')
      }
  }
  for (const z of n.zabati) {
    if (z.osa !== (osa ? 'y' : 'x')) continue
    const [v0, v1] = visinaNa(z.tacke, na)
    if (Number.isFinite(v0)) c.prav(...z.lica, v0, v1, z.drvo ? 'drvo-isp' : 'zid-s')
  }
  const zadnja = m.etaze[m.etaze.length - 1]
  // uzduž sljemena se rešetke vide sa čela, na svakih 80 cm
  const uzduz = kosine.every(({ s: [a, b] }) => Math.abs(a[1] - b[1]) < 0.01)
  for (const p of zadnja.plafon)
    if (siječe(p.gdje)) {
      const [a, b] = duz(p.gdje)
      const dno = zadnja.kota + p.z + 0.34
      const polja = Math.max(2, Math.round((b - a) / (uzduz ? 0.8 : 1.5)))
      const X = Array.from({ length: polja + 1 }, (_, i) => a + 0.3 + ((b - a - 0.6) * i) / polja)
      for (const [i, x] of X.entries()) {
        const v = visinaKrova(x) - 0.22
        if (v < dno + 0.15) continue
        c.linija(x, dno, x, v, 'greda')
        const w = X[i + 1]
        if (!uzduz && w !== undefined && visinaKrova(w) - 0.22 > dno + 0.15)
          c.linija(x, i % 2 ? v : dno, w, i % 2 ? dno : visinaKrova(w) - 0.22, 'greda')
      }
    }
  // glavni krov se završava tamo gdje počinje krov erkera
  const vidljive = kosine.flatMap((q) => {
    const gornje = kosine.filter((x) => x.iznad)
    if (q.iznad || !gornje.length) return [q]
    const [a, b] = q.s
    const na01 = (t: number): T2 => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
    const slobodno = (t: number) => {
      const [u, z] = na01(t)
      return !gornje.some(
        ({ s: [p, r] }) => u > p[0] && u < r[0] && p[1] + ((u - p[0]) / (r[0] - p[0])) * (r[1] - p[1]) > z,
      )
    }
    const t = Array.from({ length: 401 }, (_, i) => i / 400).filter(slobodno)
    return t.length ? [{ ...q, s: [na01(t[0]), na01(t[t.length - 1])] as [T2, T2] }] : []
  })
  for (const {
    s: [a, b],
    nagib,
  } of vidljive) {
    const t = 0.18 / Math.cos((nagib * Math.PI) / 180)
    c.poligon([a, b, [b[0], b[1] - t], [a[0], a[1] - t]], 'krov-p')
    if (b[0] - a[0] > 1.6 && Math.abs(b[1] - a[1]) > 0.15) {
      const [u, v] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      const ugao = (-Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
      const vidljivi = (Math.atan(Math.abs(b[1] - a[1]) / (b[0] - a[0])) * 180) / Math.PI
      c.tekst(u, v, `${Math.round(vidljivi)}°`, { v: 2.6, k: 'jako', ugao, dy: -1.4 })
    }
  }
  // stepenice
  if (n.stepenice && !osa && na > n.stepenice.x[0] && na < n.stepenice.x[1]) {
    const { y0, gaz, gazista, visina } = n.stepenice
    const v = visina / (gazista + 1)
    const t: T2[] = [[y0, 0]]
    for (let i = 0; i < gazista; i++) t.push([y0 + i * gaz, (i + 1) * v], [y0 + (i + 1) * gaz, (i + 1) * v])
    t.push([y0 + gazista * gaz, visina - 0.32], [y0 + 0.35, 0])
    c.poligon(t, 'drvo-isp')
  }
  // nazivi prostorija kroz koje presjek prolazi
  for (const e of m.etaze)
    for (const p of e.prostorije) {
      const d = p.dijelovi.filter(siječe).map(duz)
      if (!d.length) continue
      const [a, b] = d.sort((x, y) => y[1] - y[0] - (x[1] - x[0]))[0]
      if (b - a < 0.9) continue
      c.tekst((a + b) / 2, e.kota + (unutra(p) ? 0.5 : 0.9), ime(p.oznaka), { v: 2.3, k: 'jako halo' })
    }

  // visine
  const sljeme = Math.round(Math.max(...kosine.flatMap(({ s }) => s.map((q) => q[1]))) * 100) / 100
  const kote = [TEREN, 0, 2.65, 2.75]
  if (m.etaze.length > 1) kote.splice(2, 2, 2.73, 3.05, 5.65)
  c.lanac(
    'y',
    [TEREN, 0, m.etaze.length > 1 ? 2.73 : 2.65, ...(m.etaze.length > 1 ? [3.05, 5.65] : []), sljeme],
    r + 0.15,
  )
  const desno = r + 0.15 + 5 / c.k
  for (const z of [...new Set([TEREN, 0, ...(m.etaze.length > 1 ? [3.05] : []), sljeme, TEREN - 0.8])])
    c.visina(desno, z)
  // visine otvora na lijevom spoljnom zidu
  const lijevi = presjeceni
    .filter((z) => z.spoljni && duz(z.okvir)[1] - duz(z.okvir)[0] < 1)
    .sort((a, b) => duz(a.okvir)[0] - duz(b.okvir)[0])
  for (const e of m.etaze) {
    const z = lijevi.find((q) => q.etaza === m.etaze.indexOf(e))
    const o = z?.otvori.find((q) => na > q.od && na < q.doMjere)
    if (o) c.lanac('y', [e.kota, e.kota + o.dno, e.kota + o.vrh], duz((z as ZidNacrta).okvir)[0] - 3.5 / c.k)
  }
  c.lanac(
    'x',
    [
      ...new Set(
        presjeceni.filter((z) => z.etaza === 0 && duz(z.okvir)[1] - duz(z.okvir)[0] < 1).flatMap((z) => duz(z.okvir)),
      ),
    ],
    TEREN - 1.05 - 5 / c.k,
  )

  // oznake slojeva
  const [ga, gb] = osnova.reduce((x, y) => (y[1] - y[0] > x[1] - x[0] ? y : x))
  const oznaci = (x: number, z: number, s: string) => {
    if (!s) return
    c.krug(x, z, 2.7, 'mark')
    c.tekst(x, z, s, { v: 2.3, k: 'jako', dy: 0.8 })
  }
  const nijeUGarazi = (u: number) => !n.garaza || !uPravougaoniku(n.garaza, osa ? u : na, osa ? na : u)
  const mjestoPoda = [0.62, 0.7, 0.4, 0.8]
    .map((t) => ga + (gb - ga) * t)
    .find(
      (u) =>
        nijeUGarazi(u) &&
        presjeceni.every((z) => z.etaza > 0 || u < duz(z.okvir)[0] - 0.25 || u > duz(z.okvir)[1] + 0.25),
    )
  if (mjestoPoda !== undefined) oznaci(mjestoPoda, 0.22, slojevi[0])
  const zs = lijevi.find((z) => !z.otvori.some((q) => na > q.od && na < q.doMjere))
  if (zs) oznaci((duz(zs.okvir)[0] + duz(zs.okvir)[1]) / 2, 1.8, slojevi[1])
  const zu = presjeceni.find(
    (z) => !z.spoljni && !z.otvori.some((q) => na > q.od && na < q.doMjere) && duz(z.okvir)[1] - duz(z.okvir)[0] < 1,
  )
  if (zu) oznaci((duz(zu.okvir)[0] + duz(zu.okvir)[1]) / 2, m.etaze[zu.etaza].kota + 1.9, slojevi[2])
  const pl = zadnja.plafon.find((p) => siječe(p.gdje))
  if (pl) {
    const [a, b] = duz(pl.gdje)
    oznaci(a + (b - a) * 0.36, zadnja.kota + pl.z + 0.19, slojevi[3])
  }
  const rk = n.kutije.find(({ m: q, vrsta }) => vrsta === 'ravan' && siječe([q[0], q[1], q[2], q[3]]))
  if (rk) {
    const [a, b] = duz([rk.m[0], rk.m[1], rk.m[2], rk.m[3]])
    oznaci((a + b) / 2, (rk.m[4] + rk.m[5]) / 2, slojevi[4])
  }
  if (m.etaze[1]) {
    const [p] = duzPresjeka(m.etaze[1].pod, osa, na)
    if (p) oznaci(p[0] + (p[1] - p[0]) * 0.36, 2.89, slojevi[5])
  }
  return { sljeme }
}

/** Krov odozgo: ravni, nagibi, oluci i zidovi ispod. */
export function krovOdozgo(c: Crtez, m: Model, voda: string) {
  const { n } = m
  const svi: Pravougaonik[] = [
    ...n.kutije.filter((k) => k.vrsta === 'ravan').map(({ m: q }): Pravougaonik => [q[0], q[1], q[2], q[3]]),
  ]
  for (const p of svi) {
    c.prav(...p, 'krov-r')
    c.prav(p[0] + 0.12, p[1] - 0.12, p[2] + 0.12, p[3] - 0.12, 'l3')
    const [x, y] = [(p[0] + p[1]) / 2, (p[2] + p[3]) / 2]
    c.tekst(x, y, '2 %', { v: 2.8, k: 'jako halo' })
  }
  // ravni idu od niže ka višoj
  const srednja = (t: Tacka[]) => t.reduce((s, q) => s + q[2], 0) / t.length
  for (const r of [...n.krov].sort(
    (a, b) => Number(a.iznad ?? false) - Number(b.iznad ?? false) || srednja(a.tacke) - srednja(b.tacke),
  )) {
    c.poligon(
      r.tacke.map(([x, y]): T2 => [x, y]),
      'krov-r',
    )
  }
  for (const r of n.krov) {
    const [a, b] = [r.tacke[0], r.tacke[1]]
    const s: T2 = [
      r.tacke.reduce((q, t) => q + t[0], 0) / r.tacke.length,
      r.tacke.reduce((q, t) => q + t[1], 0) / r.tacke.length,
    ]
    const e: T2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    // strelica pada okomito na strehu
    const duz = Math.hypot(b[0] - a[0], b[1] - a[1])
    const t: T2 = [(b[0] - a[0]) / duz, (b[1] - a[1]) / duz]
    const v: T2 = [e[0] - s[0], e[1] - s[1]]
    const po = v[0] * t[0] + v[1] * t[1]
    const o: T2 = [v[0] - po * t[0], v[1] - po * t[1]]
    const L = Math.hypot(...o) || 1
    const d: T2 = [o[0] / L, o[1] / L]
    const [p, q]: T2[] = [s, [s[0] + d[0] * Math.min(L * 0.75, 1.5), s[1] + d[1] * Math.min(L * 0.75, 1.5)]]
    c.linija(...p, ...q, 'l2')
    c.poligon(
      [
        [q[0] - d[0] * 0.2 - d[1] * 0.09, q[1] - d[1] * 0.2 + d[0] * 0.09],
        q,
        [q[0] - d[0] * 0.2 + d[1] * 0.09, q[1] - d[1] * 0.2 - d[0] * 0.09],
      ],
      'zid puna',
    )
    c.tekst(...p, `${r.nagib % 1 ? Math.round(r.nagib) : r.nagib}°`, { v: 2.8, k: 'jako halo', dy: -1.2, dx: 3 })
  }
  for (const z of m.etaze.flatMap((e) => e.zidovi)) if (z.spoljni) c.prav(...z.okvir, 'l3 crt')
  for (const [i, [x, y]] of n.oluci.entries()) {
    c.krug(x, y, 1.1, 'voda puna')
    c.tekst(x, y, `${voda}${i + 1}`, { v: 2, k: 'jako halo', dx: x < 3 ? -4 : 4, dy: 0.7 })
  }
  const vrhovi = n.krov.flatMap((r) => r.tacke)
  const sljeme = Math.max(...vrhovi.map((t) => t[2]))
  const s = vrhovi.filter((t) => Math.abs(t[2] - sljeme) < 0.01)
  const [sx, sy] = [s.reduce((q, t) => q + t[0], 0) / s.length, s.reduce((q, t) => q + t[1], 0) / s.length]
  c.krug(sx, sy, 0.6, 'zid puna')
  c.tekst(sx, sy, `+${c.broj(sljeme)}`, { v: 2.6, k: 'jako halo', dx: 7, dy: 3.4 })
  const okvir = [
    ...vrhovi.map((t): T2 => [t[0], t[1]]),
    ...svi.flatMap((p): T2[] => [
      [p[0], p[2]],
      [p[1], p[3]],
    ]),
  ]
  const [x0, x1] = red(Math.min(...okvir.map((t) => t[0])), Math.max(...okvir.map((t) => t[0])))
  const [y0, y1] = red(Math.min(...okvir.map((t) => t[1])), Math.max(...okvir.map((t) => t[1])))
  const [g0, g1, g2, g3] = [
    Math.min(...n.gabarit.map((p) => p[0])),
    Math.max(...n.gabarit.map((p) => p[1])),
    Math.min(...n.gabarit.map((p) => p[2])),
    Math.max(...n.gabarit.map((p) => p[3])),
  ]
  c.lanac('x', [x0, g0, g1, x1], y0 - 8 / c.k)
  c.lanac('x', [x0, x1], y0 - 14 / c.k)
  c.lanac('y', [y0, g2, g3, y1], x0 - 10 / c.k)
  c.lanac('y', [y0, y1], x0 - 16 / c.k)
}
