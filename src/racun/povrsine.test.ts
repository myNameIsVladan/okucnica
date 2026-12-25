import { expect, test } from 'vitest'
import { kartica } from '../podaci/kartice'
import { KUCE } from '../podaci/kuce'
import { lipa } from '../podaci/kuce/lipa'
import { broj, povrsina, zbir } from './povrsine'

const soba = (oznaka: string) => {
  const p = lipa.prostorije.find((x) => x.oznaka === oznaka)
  if (!p) throw new Error(oznaka)
  return p
}

test('površina sobe je zbir njenih dijelova', () => {
  expect(povrsina(soba('soba1'))).toBeCloseTo(3.58 * 3.13, 5)
  expect(povrsina(soba('soba3'))).toBeCloseTo(3.13 * 2.35 + 1.28 * 1.05, 5)
})

test('Lipa: korisna površina odgovara onoj uz osnovu', () => {
  const z = zbir(lipa)
  expect(broj(z.unutra)).toBe('97,0')
  expect(broj(z.napolju)).toBe('17,1')
  expect(z.unutra + z.napolju + z.zidovi).toBeCloseTo(lipa.bruto, 5)
})

test.each(Object.values(KUCE))('$oznaka: bruto površina odgovara kartici, a sobe se ne preklapaju', (kuca) => {
  expect(Math.round(kuca.bruto)).toBe(kartica(kuca.oznaka)?.m2)
  expect(zbir(kuca).zidovi).toBeGreaterThan(0)
  const svi = kuca.prostorije.flatMap((p) => p.dijelovi)
  for (const [i, a] of svi.entries())
    for (const b of svi.slice(i + 1)) {
      const sirina = Math.min(a[1], b[1]) - Math.max(a[0], b[0])
      const dubina = Math.min(a[3], b[3]) - Math.max(a[2], b[2])
      expect(sirina > 0.001 && dubina > 0.001).toBe(false)
    }
})

test('broj se piše sa zarezom', () => {
  expect(broj(11.25)).toBe('11,3')
  expect(broj(4)).toBe('4,0')
})
