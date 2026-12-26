import type { T2 } from '../podaci/nacrti'
import type { Pravougaonik } from '../podaci/tipovi'
import { sara } from './sare'

/** Zaokruženo na stoti dio milimetra papira, da crtež bude mali. */
const m = (n: number) => String(Math.round(n * 100) / 100)
const cisto = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')

export interface Slovo {
  /** Visina slova u milimetrima. */
  v?: number
  k?: string
  sidro?: 'start' | 'middle' | 'end'
  ugao?: number
}

/** Sve mjere su milimetri papira. */
export const tekstMm = (x: number, y: number, s: string, { v = 2.4, k = '', sidro = 'start', ugao = 0 }: Slovo = {}) =>
  `<text x="${m(x)}" y="${m(y)}" font-size="${v}"${sidro === 'start' ? '' : ` text-anchor="${sidro}"`}${k && ` class="${k}"`}${ugao ? ` transform="rotate(${m(ugao)} ${m(x)} ${m(y)})"` : ''}>${cisto(s)}</text>`
export const linijaMm = (x0: number, y0: number, x1: number, y1: number, k = 'l2') =>
  `<path class="${k}" d="M${m(x0)} ${m(y0)}L${m(x1)} ${m(y1)}"/>`
export const pravMm = (x: number, y: number, w: number, h: number, k = 'l2') =>
  `<rect class="${k}" x="${m(x)}" y="${m(y)}" width="${m(w)}" height="${m(h)}"/>${sara(k, x, y, w, h)}`

/** Približna širina teksta; slova Hanken Groteska su u prosjeku pola visine. */
export const sirina = (s: string, v: number) => s.length * v * 0.53
export function prelom(s: string, w: number, v: number) {
  const redovi: string[] = []
  let red = ''
  for (const rijec of s.split(' ')) {
    const proba = red ? `${red} ${rijec}` : rijec
    if (red && sirina(proba, v) > w) {
      redovi.push(red)
      red = rijec
    } else red = proba
  }
  return red ? [...redovi, red] : redovi
}

export type Osa = 'x' | 'y'

/** Crtež u razmjeri: metri kuće postaju milimetri papira, y ide nagore. */
export class Crtez {
  readonly d: string[] = []
  /** Dijelovi papira koje natpisi izbjegavaju: x od, x do, y od, y do u milimetrima. */
  readonly zauzeto: Pravougaonik[] = []
  constructor(
    readonly ox: number,
    readonly oy: number,
    /** Milimetara papira po metru. */
    readonly k: number,
    readonly zarez = true,
  ) {}
  X = (x: number) => this.ox + x * this.k
  Y = (y: number) => this.oy - y * this.k
  dodaj(...s: string[]) {
    this.d.push(...s)
  }
  linija(x0: number, y0: number, x1: number, y1: number, k = 'l2') {
    this.dodaj(linijaMm(this.X(x0), this.Y(y0), this.X(x1), this.Y(y1), k))
  }
  prav(x0: number, x1: number, y0: number, y1: number, k = 'l2') {
    this.dodaj(
      pravMm(
        this.X(Math.min(x0, x1)),
        this.Y(Math.max(y0, y1)),
        Math.abs(x1 - x0) * this.k,
        Math.abs(y1 - y0) * this.k,
        k,
      ),
    )
  }
  poligon(t: readonly T2[], k = 'l2', zatvoren = true) {
    this.dodaj(
      `<path class="${k}" d="M${t.map(([x, y]) => `${m(this.X(x))} ${m(this.Y(y))}`).join('L')}${zatvoren ? 'Z' : ''}"/>`,
    )
  }
  krug(x: number, y: number, rMm: number, k = 'l2') {
    this.dodaj(`<circle class="${k}" cx="${m(this.X(x))}" cy="${m(this.Y(y))}" r="${m(rMm)}"/>`)
  }
  tekst(x: number, y: number, s: string, o: Slovo & { dx?: number; dy?: number } = {}) {
    this.dodaj(tekstMm(this.X(x) + (o.dx ?? 0), this.Y(y) + (o.dy ?? 0), s, { sidro: 'middle', ...o }))
  }
  zauzmi(x0: number, x1: number, y0: number, y1: number) {
    this.zauzeto.push([this.X(x0), this.X(x1), this.Y(y1), this.Y(y0)])
  }
  /** Mjesto za natpis u prostoriji gdje najmanje pokriva crtež, a najbliže je sredini. */
  slobodnoMjesto(dijelovi: readonly Pravougaonik[], w: number, h: number): T2 {
    const mm = dijelovi.map((d): Pravougaonik => [this.X(d[0]), this.X(d[1]), this.Y(d[3]), this.Y(d[2])])
    const [g] = [...mm].sort((a, b) => (b[1] - b[0]) * (b[3] - b[2]) - (a[1] - a[0]) * (a[3] - a[2]))
    const [sx, sy] = [(g[0] + g[1]) / 2, (g[2] + g[3]) / 2]
    let najbolje: T2 = [sx, sy]
    let cijena = Number.POSITIVE_INFINITY
    for (const [x0, x1, y0, y1] of mm)
      for (let x = x0 + w / 2 + 0.6; x <= x1 - w / 2 - 0.6; x += 1)
        for (let y = y0 + h / 2 + 0.6; y <= y1 - h / 2 - 0.6; y += 1) {
          let pokriva = 0
          for (const [a, b, c, d] of this.zauzeto)
            pokriva +=
              Math.max(0, Math.min(x + w / 2, b) - Math.max(x - w / 2, a)) *
              Math.max(0, Math.min(y + h / 2, d) - Math.max(y - h / 2, c))
          const c = pokriva * 3 + Math.hypot(x - sx, y - sy)
          if (c < cijena) [cijena, najbolje] = [c, [x, y]]
        }
    return [(najbolje[0] - this.ox) / this.k, (this.oy - najbolje[1]) / this.k]
  }
  broj(n: number, d = 2) {
    const s = n.toFixed(d)
    return this.zarez ? s.replace('.', ',') : s
  }
  /** Mjera u centimetrima, kako se piše na građevinskim crtežima. */
  cm(n: number) {
    const s = String(Math.round(n * 1000) / 10)
    return this.zarez ? s.replace('.', ',') : s
  }

  /** Niz mjera duž ose; mjesto je položaj linije na drugoj osi, u metrima. */
  lanac(osa: Osa, tacke: readonly number[], mjesto: number, k = 'kota') {
    const t = [...tacke].sort((a, b) => a - b).filter((x, i, sve) => i === 0 || x - sve[i - 1] > 0.012)
    if (t.length < 2) return
    const P = (u: number): T2 => (osa === 'x' ? [this.X(u), this.Y(mjesto)] : [this.X(mjesto), this.Y(u)])
    const [a, b] = [P(t[0]), P(t[t.length - 1])]
    this.zauzeto.push(
      osa === 'x'
        ? [a[0], b[0], a[1] - 3, a[1] + 0.8]
        : [a[0] - 3, a[0] + 0.8, Math.min(a[1], b[1]), Math.max(a[1], b[1])],
    )
    this.dodaj(linijaMm(...a, ...b, k))
    for (const u of t) {
      const [x, y] = P(u)
      this.dodaj(
        linijaMm(x - 0.8, y + 0.8, x + 0.8, y - 0.8, 'crtica'),
        osa === 'x' ? linijaMm(x, y - 1.4, x, y + 1.4, k) : linijaMm(x - 1.4, y, x + 1.4, y, k),
      )
    }
    let spusti = false
    for (let i = 1; i < t.length; i++) {
      const s = this.cm(t[i] - t[i - 1])
      const usko = (t[i] - t[i - 1]) * this.k < sirina(s, 2.1) + 0.8
      spusti = usko && !spusti
      const [x, y] = P((t[i] + t[i - 1]) / 2)
      const v = usko ? 1.7 : 2.1
      const pomak = spusti ? v + 0.55 : -0.7
      this.dodaj(
        osa === 'x'
          ? tekstMm(x, y + pomak, s, { v, k: 'broj', sidro: 'middle' })
          : tekstMm(x + pomak, y, s, { v, k: 'broj', sidro: 'middle', ugao: -90 }),
      )
    }
  }
  /** Oznaka visinske kote: trougao i vrijednost. */
  visina(x: number, z: number, opis = '', lijevo = false) {
    const [a, b, s] = [this.X(x), this.Y(z), lijevo ? -1 : 1]
    const znak = Math.abs(z) < 0.005 ? '±' : z > 0 ? '+' : '−'
    this.dodaj(
      `<path class="kota puna" d="M${m(a)} ${m(b)}l-1.2 -1.7h2.4Z"/>`,
      linijaMm(a - s * 2, b, a + s * 13, b, 'kota'),
      tekstMm(a + s * 2, b - 0.6, `${znak}${this.broj(Math.abs(z))}`, {
        v: 2.3,
        k: 'broj jako',
        sidro: lijevo ? 'end' : 'start',
      }),
    )
    if (opis) this.dodaj(tekstMm(a + s * 2, b + 2.4, opis, { v: 1.9, k: 'tiho', sidro: lijevo ? 'end' : 'start' }))
  }
}
