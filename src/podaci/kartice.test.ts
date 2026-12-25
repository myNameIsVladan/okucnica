import { expect, test } from 'vitest'
import { izaberiKuce, KARTICE, TIPOVI, VELICINE } from './kartice'

const imena = (velicina: string, tip: string) => izaberiKuce(velicina, tip).map((k) => k.ime)

test('ponuda ima 12 različitih kuća, od toga četiri pune', () => {
  expect(new Set(KARTICE.map((k) => k.oznaka)).size).toBe(12)
  expect(KARTICE.filter((k) => k.puna)).toHaveLength(4)
})

test('izbor po veličini i tipu', () => {
  expect(imena('', '')).toHaveLength(12)
  expect(imena('mala', '')).toEqual(['Dunja', 'Trešnja', 'Jasen'])
  expect(imena('mala', 'sprat')).toEqual([])
  expect(imena('velika', 'sprat')).toEqual(['Breza', 'Jela', 'Brijest'])
})

test('svaka kuća pripada tačno jednoj veličini i tipu', () => {
  const zbir = (l: string[], f: (x: string) => unknown[]) => l.reduce((n, x) => n + f(x).length, 0)
  expect(zbir(Object.keys(VELICINE), (v) => imena(v, ''))).toBe(12)
  expect(zbir([...TIPOVI], (tip) => imena('', tip))).toBe(12)
})
