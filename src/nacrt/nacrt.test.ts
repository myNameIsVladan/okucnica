import { expect, test } from 'vitest'
import { kartica } from '../podaci/kartice'
import { KUCE } from '../podaci/kuce'
import { NACRTI } from '../podaci/nacrti'
import { napravi, povrsinaP, unutra, uPravougaoniku } from './geometrija'
import { napraviListove } from './listovi'
import { prodori } from './osnova'

const kuce = Object.values(KUCE)

test.each(kuce)('$oznaka: površina pod objektom i spratovi daju bruto površinu sa kartice', (kuca) => {
  const n = NACRTI[kuca.oznaka]
  // sprat se računa po spoljnim zidovima, sa otvorom za stepenice
  const sprat = n.etaze.length > 1 ? povrsinaP([n.etaze[1].plafon[0].gdje]) : 0
  const zbir = povrsinaP(n.gabarit) + povrsinaP(n.natkriveno) + sprat
  expect(Math.abs(zbir - (kartica(kuca.oznaka)?.m2 ?? 0))).toBeLessThan(1)
})

test.each(kuce)('$oznaka: prostorije su u gabaritu, otvori u zidu i svaki otvor ima oznaku', (kuca) => {
  const m = napravi(kuca, NACRTI[kuca.oznaka])
  for (const e of m.etaze)
    for (const p of e.prostorije.filter(unutra))
      for (const [a, b, c, d] of p.dijelovi)
        expect(
          m.n.gabarit.some((g) => uPravougaoniku(g, (a + b) / 2, (c + d) / 2)),
          p.oznaka,
        ).toBe(true)
  for (const o of m.otvori) {
    expect(o.od).toBeGreaterThanOrEqual(o.zid[1] - 0.001)
    expect(o.doMjere).toBeLessThanOrEqual(o.zid[2] + 0.001)
    if (o.vrsta !== 'prolaz') expect(o.oznaka).toMatch(/^[PSUGV]\d+$/)
  }
})

test.each(kuce)('$oznaka: svako kupatilo i kuhinja imaju priključak na odvod', (kuca) => {
  const m = napravi(kuca, NACRTI[kuca.oznaka])
  const p = prodori(m)
  const mokre = kuca.prostorije.filter((x) => ['kupatilo', 'toalet'].includes(x.oznaka)).length
  expect(p.filter((x) => x.vrsta === 'wc')).toHaveLength(mokre)
  expect(p.filter((x) => x.vrsta === 'sudopera')).toHaveLength(1)
})

test.each(kuce)('$oznaka: isti listovi na oba jezika, bez praznih vrijednosti', (kuca) => {
  const [me, en] = [napraviListove(kuca, 'me'), napraviListove(kuca, 'en')]
  expect(me).toHaveLength(kuca.oznaka === 'breza' ? 18 : 15)
  expect(en.map((l) => l.oznaka)).toEqual(me.map((l) => l.oznaka))
  expect(new Set(me.map((l) => l.oznaka)).size).toBe(me.length)
  for (const l of [...me, ...en]) expect(l.svg).not.toMatch(/NaN|undefined|Infinity/)
})
