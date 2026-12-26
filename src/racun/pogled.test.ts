import * as THREE from 'three'
import { expect, test } from 'vitest'
import { KUCE } from '../podaci/kuce'
import { lipa } from '../podaci/kuce/lipa'
import { RASPOREDI } from '../podaci/makete'
import { isjecakSobe, NAJVISE, naSlici, natpis, sirenje } from './pogled'

const o = lipa.osnova

test.each([
  [0, o.nagib],
  [NAJVISE.okret, 0.3],
  [-NAJVISE.okret, 0.6],
])('račun se poklapa sa kamerom u 3D-u (okret %f, nagib %f)', (okret, nagib) => {
  const c = new THREE.Vector3(o.sredina[0], o.sredina[2], -o.sredina[1])
  const ugao = (2 * Math.atan(Math.tan((o.ugao * Math.PI) / 360) * sirenje(okret)) * 180) / Math.PI
  const k = new THREE.PerspectiveCamera(ugao, 1, 1, 100)
  k.position.setFromSphericalCoords(o.daljina, nagib, okret).add(c)
  k.lookAt(c)
  k.updateMatrixWorld()
  const v = new THREE.Vector3(9.2, 0.3, -11.35).project(k)
  const [x, y] = naSlici(o, [9.2, 11.35, 0.3], okret, nagib)
  expect(x).toBeCloseTo((v.x + 1) / 2, 6)
  expect(y).toBeCloseTo((1 - v.y) / 2, 6)
})

test.each(Object.values(KUCE))('$oznaka: natpis stoji u svojoj sobi, a isječak je unutar slike', (kuca) => {
  for (const s of kuca.prostorije) {
    const [x, y] = natpis(kuca.osnova, s)
    expect(s.dijelovi.some(([x0, x1, y0, y1]) => x > x0 && x < x1 && y > y0 && y < y1)).toBe(true)
    const i = isjecakSobe(kuca.osnova, s)
    expect(Math.min(i.x, i.y)).toBeGreaterThanOrEqual(0)
    expect(Math.max(i.x + i.w, i.y + i.h)).toBeLessThanOrEqual(1.0001)
  }
})

test.each(Object.values(KUCE))('$oznaka: i nagnuta osnova cijela staje u okvir', ({ osnova, prostorije }) => {
  const uglovi = prostorije.flatMap((s) =>
    s.dijelovi.flatMap(([x0, x1, y0, y1]) =>
      [x0 - 0.3, x1 + 0.3].flatMap((x) => [y0 - 0.3, y1 + 0.3].map((y) => [x, y, 0.6] as [number, number, number])),
    ),
  )
  for (const okret of [-1, -0.5, 0, 0.5, 1].map((x) => x * NAJVISE.okret))
    for (const nagib of [...NAJVISE.nagib, osnova.nagib])
      for (const u of uglovi) {
        const [x, y] = naSlici(osnova, u, okret, nagib)
        // okvir je širok 92 %, a visok 98 % slike; vidi .mirna u ekrani.css
        expect(Math.abs(x - 0.5)).toBeLessThan(0.48)
        expect(Math.abs(y - 0.5)).toBeLessThan(0.5)
      }
})

test.each(Object.values(KUCE))('$oznaka: zidovi na maketi ne ulaze u sobe i sobe su zatvorene', async (kuca) => {
  const r = await RASPOREDI[kuca.oznaka]()
  const zidovi = r.zidovi.map(([osa, a, b, c, d]) => (osa === 'x' ? [a, b, c, d] : [c, d, a, b]))
  const unutar = ([x0, x1, y0, y1]: number[], x: number, y: number) =>
    x > x0 - 0.001 && x < x1 + 0.001 && y > y0 - 0.001 && y < y1 + 0.001
  for (const s of kuca.prostorije.filter((p) => p.zona !== 'napolju')) {
    for (const [x0, x1, y0, y1] of s.dijelovi) {
      for (const [a, b, c, d] of zidovi) {
        const preko = Math.min(Math.min(x1, b) - Math.max(x0, a), Math.min(y1, d) - Math.max(y0, c))
        expect(preko, `${s.oznaka} i zid ${[a, b, c, d]}`).toBeLessThanOrEqual(0.001)
      }
      // odmah iza svake ivice sobe je zid, ista soba ili otvoren prolaz u dnevnom dijelu
      const korak = 0.1
      const ugao = 0.15 // toliko od ugla smiju da se sastaju krajevi zidova
      const iza: [number, number][] = []
      for (let x = x0 + ugao; x < x1 - ugao; x += korak) iza.push([x, y0 - 0.05], [x, y1 + 0.05])
      for (let y = y0 + ugao; y < y1 - ugao; y += korak) iza.push([x0 - 0.05, y], [x1 + 0.05, y])
      const rupe = iza.filter(
        ([x, y]) =>
          !zidovi.some((w) => unutar(w, x, y)) &&
          !uzStepenice(kuca.oznaka, s.oznaka, x) &&
          !kuca.prostorije.some((p) => p.dijelovi.some((d) => unutar(d, x, y)) && spojeno(s.oznaka, p.oznaka)),
      )
      // jedna tačka je procjep uži od 20 cm na spoju dva prolaza
      expect(rupe.length, `${s.oznaka}: ${rupe.join(' | ')}`).toBeLessThanOrEqual(1)
    }
  }
})

/** Galerija na spratu je prema stepenicama otvorena, sa ogradom. */
const uzStepenice = (kuca: string, soba: string, x: number) => kuca === 'breza' && soba === 'hodnik' && x > 8.1

/** Prostorije bez zida između sebe. */
const spojeno = (a: string, b: string) =>
  a === b || ['dnevna+kuhinja', 'dnevna+hodnik'].includes([a, b].sort().join('+'))
