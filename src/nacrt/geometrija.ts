import type { Otvor, Zid } from '../podaci/makete/tipovi'
import type { Etaza, PodaciNacrta, T2 } from '../podaci/nacrti'
import type { Pravougaonik, Prostorija, PunaKuca, Tacka } from '../podaci/tipovi'

export type VrstaOtvora = 'prozor' | 'staklo' | 'ulaz' | 'garaza' | 'vrata' | 'prolaz'
export interface OtvorNacrta {
  zid: Zid
  od: number
  doMjere: number
  dno: number
  vrh: number
  vrsta: VrstaOtvora
  etaza: number
  spoljni: boolean
  oznaka: string
  krilo?: [number, number, number, number]
}
export interface ProstorijaNacrta extends Prostorija {
  broj: number
  etaza: number
}
export interface ZidNacrta {
  zid: Zid
  spoljni: boolean
  etaza: number
  /** Kote donje i gornje ivice. */
  z: T2
  okvir: Pravougaonik
  otvori: OtvorNacrta[]
}

export const uPravougaoniku = ([x0, x1, y0, y1]: Pravougaonik, x: number, y: number, e = 0) =>
  x > x0 - e && x < x1 + e && y > y0 - e && y < y1 + e
export const povrsinaP = (p: readonly Pravougaonik[]) => p.reduce((s, [a, b, c, d]) => s + (b - a) * (d - c), 0)
export const najveci = (p: Prostorija) => [...p.dijelovi].sort((a, b) => povrsinaP([b]) - povrsinaP([a]))[0]
export const okvirSvega = (p: readonly Pravougaonik[]): Pravougaonik => [
  Math.min(...p.map((x) => x[0])),
  Math.max(...p.map((x) => x[1])),
  Math.min(...p.map((x) => x[2])),
  Math.max(...p.map((x) => x[3])),
]
export const okvirZida = ([osa, a, b, l0, l1]: Zid): Pravougaonik => (osa === 'x' ? [a, b, l0, l1] : [l0, l1, a, b])

const VISINE = { p: [0, 2.25], u: [0, 2.25], g: [-0.26, 2.1], w: [0.85, 2.25], vrata: [0, 2.1] } as const
const SLOVO: Record<VrstaOtvora, string> = { prozor: 'P', staklo: 'S', ulaz: 'U', garaza: 'G', vrata: 'V', prolaz: '' }

/** Sprat Breze na osnovi stoji iza prizemlja; ovdje se vraća na svoje mjesto. */
const POMAK_SPRATA = 9.4

export function prostorijeNacrta(kuca: PunaKuca, etaza: number, etaza1: boolean): Prostorija[] {
  const naSpratu = (p: Prostorija) => p.dijelovi[0][2] >= POMAK_SPRATA
  if (!etaza1) return kuca.prostorije
  return kuca.prostorije
    .filter((p) => naSpratu(p) === (etaza === 1))
    .map((p) => ({
      ...p,
      dijelovi: etaza
        ? p.dijelovi.map(([a, b, c, d]): Pravougaonik => [a, b, c - POMAK_SPRATA, d - POMAK_SPRATA])
        : p.dijelovi,
    }))
}

function krilo(zid: Zid, od: number, doMjere: number, etaza: Etaza) {
  const [osa, , , l0, l1] = zid
  return etaza.raspored.krila.find(([x, y, w, h]) => {
    const [duz, preko] = osa === 'x' ? [x + w / 2, y + h / 2] : [y + h / 2, x + w / 2]
    const popreko = osa === 'x' ? h > w : w > h
    return popreko && duz > od - 0.12 && duz < doMjere + 0.12 && Math.abs(preko - (l0 + l1) / 2) < 0.65
  })
}

/** Sve što crteži, šema otvora i količine čitaju o kući. */
export function napravi(kuca: PunaKuca, n: PodaciNacrta) {
  let broj = 0
  const etaze = n.etaze.map((e, i) => {
    const prostorije = prostorijeNacrta(kuca, i, n.etaze.length > 1).map(
      (p): ProstorijaNacrta => ({ ...p, broj: ++broj, etaza: i }),
    )
    const zidovi = e.raspored.zidovi.map((zid): ZidNacrta => {
      const [, , , l0, l1, otvori = []] = zid
      const spoljni = l1 - l0 >= 0.19
      const okvir = okvirZida(zid)
      const [sx, sy] = [(okvir[0] + okvir[1]) / 2, (okvir[2] + okvir[3]) / 2]
      const vrh = e.vrhDio && uPravougaoniku(e.vrhDio.gdje, sx, sy, 0.01) ? e.vrhDio.vrh : e.vrhZida
      const plafon = e.plafon.find((p) => uPravougaoniku(p.gdje, sx, sy, 0.01))?.z ?? vrh - 0.05
      return {
        zid,
        spoljni,
        etaza: i,
        okvir,
        z: [spoljni ? (i ? e.kota - 0.3 : -0.32) : e.kota, e.kota + (spoljni ? vrh : plafon)],
        otvori: otvori.map((o: Otvor): OtvorNacrta => {
          const [od, doMjere, v, dno, gore] = o
          const [d, g] = VISINE[v ?? 'vrata']
          const k = v ? undefined : krilo(zid, od, doMjere, e)
          const vrsta: VrstaOtvora = v
            ? ({ p: 'staklo', w: 'prozor', u: 'ulaz', g: 'garaza' } as const)[v]
            : k
              ? 'vrata'
              : 'prolaz'
          return { zid, od, doMjere, dno: dno ?? d, vrh: gore ?? g, vrsta, etaza: i, spoljni, oznaka: '', krilo: k }
        }),
      }
    })
    return { ...e, prostorije, zidovi }
  })

  const otvori = etaze.flatMap((e) => e.zidovi.flatMap((z) => z.otvori))
  const kljuc = (o: OtvorNacrta) =>
    [o.vrsta, (o.doMjere - o.od).toFixed(2), (o.vrh - o.dno).toFixed(2), o.dno.toFixed(2)].join('|')
  const tipovi = new Map<string, OtvorNacrta[]>()
  for (const o of otvori) if (o.vrsta !== 'prolaz') tipovi.set(kljuc(o), [...(tipovi.get(kljuc(o)) ?? []), o])
  const brojac: Record<string, number> = {}
  const red: VrstaOtvora[] = ['ulaz', 'garaza', 'staklo', 'prozor', 'vrata']
  const stolarija = [...tipovi.values()]
    .sort(
      (a, b) => red.indexOf(a[0].vrsta) - red.indexOf(b[0].vrsta) || b[0].doMjere - b[0].od - (a[0].doMjere - a[0].od),
    )
    .map((svi) => {
      const slovo = SLOVO[svi[0].vrsta]
      brojac[slovo] = (brojac[slovo] ?? 0) + 1
      const oznaka = `${slovo}${brojac[slovo]}`
      for (const o of svi) o.oznaka = oznaka
      const { od, doMjere, dno, vrh, vrsta } = svi[0]
      return { oznaka, vrsta, w: doMjere - od, h: vrh - dno, dno, kom: svi.length, svi }
    })

  /** Prostorija na mjestu, ili ništa kad je napolju. */
  const prostorijaNa = (etaza: number, x: number, y: number) =>
    etaze[etaza].prostorije.find((p) => p.dijelovi.some((d) => uPravougaoniku(d, x, y, 0.02)))
  /** Zid je na toj strani okrenut ka spolja kad između njega i kraja placa nema drugog zida. */
  const slobodno = (z: ZidNacrta, u: number, strana: 1 | -1) => {
    const [osa, , , l0, l1] = z.zid
    const lice = strana > 0 ? l1 : l0
    return !etaze[z.etaza].zidovi.some((q) => {
      if (q === z) return false
      const [a, b, c, d] = q.okvir
      const [d0, d1, p0, p1] = osa === 'x' ? [a, b, c, d] : [c, d, a, b]
      return u > d0 && u < d1 && (strana > 0 ? p0 >= lice - 0.01 : p1 <= lice + 0.01)
    })
  }
  const obuhvat = okvirSvega([...n.gabarit, ...n.natkriveno])
  return { kuca, n, etaze, otvori, stolarija, prostorijaNa, slobodno, obuhvat }
}
export type Model = ReturnType<typeof napravi>

/** Unutrašnje prostorije; terasa i trijem su napolju. */
export const unutra = (p: Prostorija) => p.zona !== 'napolju'

export function duzina3(a: Tacka, b: Tacka) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}
export function povrsina3(t: Tacka[]) {
  let [x, y, z] = [0, 0, 0]
  for (let i = 1; i < t.length - 1; i++) {
    const u = [0, 1, 2].map((j) => t[i][j] - t[0][j])
    const v = [0, 1, 2].map((j) => t[i + 1][j] - t[0][j])
    x += u[1] * v[2] - u[2] * v[1]
    y += u[2] * v[0] - u[0] * v[2]
    z += u[0] * v[1] - u[1] * v[0]
  }
  return Math.hypot(x, y, z) / 2
}

/** Presjek poligona sa ravni ose = c: krajevi duži (druga osa, visina). */
export function presjekRavni(t: Tacka[], osa: 0 | 1, c: number): [T2, T2] | null {
  const p: T2[] = []
  for (let i = 0; i < t.length; i++) {
    const [a, b] = [t[i], t[(i + 1) % t.length]]
    const [da, db] = [a[osa] - c, b[osa] - c]
    if (da * db > 0 || da === db) continue
    const s = da / (da - db)
    p.push([a[1 - osa] + s * (b[1 - osa] - a[1 - osa]), a[2] + s * (b[2] - a[2])])
  }
  if (p.length < 2) return null
  p.sort((a, b) => a[0] - b[0])
  const [l, d] = [p[0], p[p.length - 1]]
  return d[0] - l[0] > 0.02 ? [l, d] : null
}

/** Spojeni intervali. */
export function spoji(i: T2[], e = 0.02): T2[] {
  const r: T2[] = []
  for (const [a, b] of [...i].sort((x, y) => x[0] - y[0])) {
    const z = r[r.length - 1]
    if (z && a <= z[1] + e) z[1] = Math.max(z[1], b)
    else r.push([a, b])
  }
  return r
}
/** Dijelovi intervala koje pravougaonici zauzimaju na pravoj osa = c. */
export const duzPresjeka = (p: readonly Pravougaonik[], osa: 0 | 1, c: number): T2[] =>
  spoji(
    p
      .filter((x) => (osa ? c > x[2] && c < x[3] : c > x[0] && c < x[1]))
      .map((x): T2 => (osa ? [x[0], x[1]] : [x[2], x[3]])),
  )

export function kolicine(m: Model) {
  const { n, etaze, stolarija, kuca } = m
  const zid = (s: boolean) => etaze.flatMap((e) => e.zidovi).filter((z) => z.spoljni === s)
  const mreza = (z: ZidNacrta[]) =>
    z.reduce((s, q) => {
      const visina = q.spoljni ? q.z[1] - Math.max(q.z[0], -0.02) : q.z[1] - q.z[0]
      return s + (q.zid[2] - q.zid[1]) * visina - q.otvori.reduce((o, x) => o + (x.doMjere - x.od) * (x.vrh - x.dno), 0)
    }, 0)
  const trake = etaze[0].zidovi
    .filter((z, i) => z.spoljni || n.nosivi.includes(i))
    .reduce((s, z) => s + z.zid[2] - z.zid[1], 0)
  const osnova = povrsinaP(n.gabarit)
  const zastakljeno = stolarija
    .filter((s) => ['prozor', 'staklo', 'ulaz'].includes(s.vrsta))
    .reduce((s, x) => s + x.w * x.h * x.kom, 0)
  const pod: Record<string, number> = {}
  for (const e of etaze)
    for (const p of e.prostorije.filter(unutra)) {
      const v = e.raspored.podovi[p.oznaka] ?? 'parket'
      pod[v] = (pod[v] ?? 0) + povrsinaP(p.dijelovi)
    }
  const mokre = etaze.flatMap((e) => e.prostorije).filter((p) => ['kupatilo', 'toalet'].includes(p.oznaka))
  const ravan = n.kutije.filter((k) => k.vrsta === 'ravan')
  return {
    osnova,
    natkriveno: povrsinaP(n.natkriveno),
    bruto: kuca.bruto,
    trake,
    iskop: trake * 0.4 * 0.8 + osnova * 0.2,
    betonTrake: trake * 0.4 * 0.8 + n.stubovi.length * 0.5 * 0.5 * 0.8,
    betonPloca: (osnova + povrsinaP(n.natkriveno)) * 0.15,
    sljunak: (osnova + povrsinaP(n.natkriveno)) * 0.2,
    spoljni: mreza(zid(true)),
    unutrasnji: mreza(zid(false)),
    kosi: n.krov.reduce((s, r) => s + povrsina3(r.tacke), 0),
    ravni: ravan.reduce((s, { m: [a, b, c, d] }) => s + (b - a) * (d - c), 0),
    oluci: n.krov.reduce(
      (s, r) =>
        s +
        r.ivice.reduce((z, i) => {
          const [a, b] = [r.tacke[i], r.tacke[(i + 1) % r.tacke.length]]
          return Math.abs(a[2] - b[2]) < 0.01 ? z + duzina3(a, b) : z
        }, 0),
      0,
    ),
    zastakljeno,
    pod,
    plocice: mokre.reduce((s, p) => {
      const [a, b, c, d] = najveci(p)
      return s + 2 * (b - a + d - c) * 2.1
    }, 0),
    sljeme: Math.max(...n.krov.flatMap((r) => r.tacke.map((t) => t[2]))),
    zapremina: osnova * 3.07 + (etaze[1] ? povrsinaP([[1.4, 9.4, 1.5, 8.5]]) * 3.05 : 0),
  }
}
export type Kolicine = ReturnType<typeof kolicine>
