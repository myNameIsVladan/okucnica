import type { Osnova, Prostorija, Tacka } from '../podaci/tipovi'

/** Dokle se osnova naginje, u radijanima. Dalje od ovoga vide se strane kojih na fotografiji nema. */
export const NAJVISE = { okret: 0.3, nagib: [0.28, 0.6] } as const

/** Okrenuta osnova je šira, pa se kadar odmakne toliko da cijela kuća ostane u okviru. */
export const sirenje = (okret: number) => 1 + 0.9 * Math.abs(Math.sin(okret))

/** Gdje se tačka kuće vidi na kvadratnoj slici makete: od 0 do 1, slijeva i odozgo. */
export function naSlici(o: Osnova, [x, y, z]: Tacka, okret = 0, nagib = o.nagib): [number, number] {
  const [sn, cn, so, co] = [Math.sin(nagib), Math.cos(nagib), Math.sin(okret), Math.cos(okret)]
  const [a, b, c] = [x - o.sredina[0], y - o.sredina[1], z - o.sredina[2]]
  const dubina = o.daljina - (a * so * sn - b * co * sn + c * cn)
  const desno = a * co + b * so
  const gore = -a * so * cn + b * co * cn + c * sn
  const mjera = 2 * dubina * Math.tan((o.ugao * Math.PI) / 360) * sirenje(okret)
  return [0.5 + desno / mjera, 0.5 - gore / mjera]
}

export function natpis(o: Osnova, s: Prostorija): Tacka {
  const [x0, x1, y0, y1] = s.dijelovi[0]
  return o.natpisi[s.oznaka] ?? [(x0 + x1) / 2, (y0 + y1) / 2, 0.3]
}

/** Isječak slike makete oko sobe, u odnosu 3:2: lijevo, gore i širina, od 0 do 1. */
export function isjecakSobe(o: Osnova, s: Prostorija) {
  const tacke = s.dijelovi.flatMap(([x0, x1, y0, y1]) =>
    [x0, x1].flatMap((x) => [y0, y1].flatMap((y) => [0, 0.7].map((z) => naSlici(o, [x, y, z])))),
  )
  const [u, v] = [tacke.map((t) => t[0]), tacke.map((t) => t[1])]
  const [lijevo, desno, gore, dolje] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)]
  const w = Math.min(1, Math.max(desno - lijevo, (dolje - gore) * 1.5) * 1.08)
  const h = w / 1.5
  const unutar = (n: number, najvise: number) => Math.max(0, Math.min(najvise, n))
  return { x: unutar((lijevo + desno - w) / 2, 1 - w), y: unutar((gore + dolje - h) / 2, 1 - h), w, h }
}
