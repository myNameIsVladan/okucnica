/** Šrafure kao prave linije: SVG pattern bi u PDF ušao kao slika preko cijelog lista. Mjere su milimetri papira. */
type Crtaj = (x: number, y: number, w: number, h: number) => string
const m = (n: number) => String(Math.round(n * 100) / 100)

/** Kose linije pod 45° isječene na pravougaonik; faza je vezana za papir, da se šare na sudarima nastavljaju. */
const kose =
  (korak: number, pomaci = [0]): Crtaj =>
  (x, y, w, h) => {
    let d = ''
    for (const p of pomaci)
      for (let c = Math.ceil((x + y - p) / korak) * korak + p; c < x + w + y + h; c += korak) {
        const [x0, x1] = [Math.max(x, c - y - h), Math.min(x + w, c - y)]
        if (x1 - x0 > 0.05) d += `M${m(x0)} ${m(c - x0)}L${m(x1)} ${m(c - x1)}`
      }
    return d
  }

const cikcak: Crtaj = (x, y, w, h) => {
  const uspravno = h > w
  const [duz, preko] = uspravno ? [h, w] : [w, h]
  const n = Math.max(1, Math.round(duz / Math.min(Math.max(preko * 0.6, 0.8), 2.4)))
  return Array.from({ length: n + 1 }, (_, i) => {
    const [a, b] = [(duz * i) / n, i % 2 ? preko : 0]
    return `${i ? 'L' : 'M'}${m(x + (uspravno ? b : a))} ${m(y + (uspravno ? a : b))}`
  }).join('')
}

/** Isti raspored tačaka u svakom polju mreže, samo one koje cijele staju. */
const zrna =
  (korak: number, oblici: readonly (readonly [number, number, number, string])[]): Crtaj =>
  (x, y, w, h) => {
    let d = ''
    for (let i = 0; i * korak < w; i++)
      for (let j = 0; j * korak < h; j++)
        for (const [a, b, r, s] of oblici) {
          const [px, py] = [x + i * korak + a, y + j * korak + b]
          if (px >= x + 0.1 && py - r >= y + 0.1 && px + r <= x + w - 0.1 && py + r <= y + h - 0.1)
            d += `M${m(px)} ${m(py)}${s}`
        }
    return d
  }

const SARE: Record<string, Crtaj> = {
  zs: kose(1.4),
  'zid-s': kose(1.4),
  grede: kose(1.4),
  tlo: kose(4, [0, 0.9, 1.8]),
  izolacija: cikcak,
  beton: zrna(5, [
    [0.6, 1.2, 0.8, 'l.7 -.7l.3 .9Z'],
    [3.4, 2.9, 0.8, 'l.7 -.5l.1 .8Z'],
    [1.4, 4.1, 0.8, 'l.6 -.6l.2 .7Z'],
    [2.7, 0.8, 0.2, 'h.15'],
    [4.5, 1.4, 0.2, 'h.15'],
    [2.4, 2.4, 0.2, 'h.15'],
  ]),
  sljunak: zrna(3, [
    [0.2, 0.9, 1.1, 'a.55 .45 0 1 0 1.1 0a.55 .45 0 1 0 -1.1 0'],
    [1.7, 2.1, 1, 'a.45 .4 0 1 0 .9 0a.45 .4 0 1 0 -.9 0'],
  ]),
}

export function sara(klase: string, x: number, y: number, w: number, h: number) {
  const ime = klase.split(' ').find((k) => k in SARE)
  const d = ime && SARE[ime](x, y, w, h)
  return d ? `<path class="sara sara-${ime}" d="${d}"/>` : ''
}
