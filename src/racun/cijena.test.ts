import { expect, test } from 'vitest'
import { lipa } from '../podaci/kuce/lipa'
import { cijena, eur } from './cijena'
import { podrazumijevano } from './link'

const osnovno = podrazumijevano(lipa)

test('bez doplata cijena je cijena paketa', () => {
  expect(cijena(lipa, osnovno)).toEqual({ paket: 'kljuc', osnova: 78000, doplate: [], ukupno: 78000 })
  expect(cijena(lipa, { ...osnovno, paket: 'siva' }).ukupno).toBe(54000)
})

test('ključ u ruke sabira sve doplate', () => {
  const c = cijena(lipa, { ...osnovno, fasada: 'grafit', obloga: 'orah', stolarija: 'orah' })
  expect(c.doplate).toEqual([
    { dio: 'fasada', boja: 'grafit', iznos: 400 },
    { dio: 'obloga', boja: 'orah', iznos: 900 },
    { dio: 'stolarija', boja: 'orah', iznos: 1400 },
  ])
  expect(c.ukupno).toBe(80700)
})

test('u sivoj fazi se doplaćuje samo stolarija', () => {
  const c = cijena(lipa, { ...osnovno, paket: 'siva', fasada: 'grafit', obloga: 'orah', stolarija: 'orah' })
  expect(c.ukupno).toBe(55400)
})

test('naselje i stil ne mijenjaju cijenu', () => {
  expect(cijena(lipa, { ...osnovno, mjesto: 'more', stil: 'orah' }).ukupno).toBe(78000)
})

test('iznos se piše sa tačkama', () => {
  expect(eur(900)).toBe('900 €')
  expect(eur(78900)).toBe('78.900 €')
  expect(eur(1078900)).toBe('1.078.900 €')
})
