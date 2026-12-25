import { expect, test } from 'vitest'
import { lipa } from '../podaci/kuce/lipa'
import { podrazumijevano, procitaj, upisi } from './link'

test('prazna adresa daje podrazumijevane izbore', () => {
  expect(procitaj('', lipa)).toEqual({
    mjesto: 'ravnica',
    fasada: 'bijela',
    obloga: 'hrast',
    krov: 'antracit',
    stolarija: 'antracit',
    paket: 'kljuc',
    stil: 'hrast',
  })
})

test('isti link otvara istu kuću', () => {
  const izbori = {
    mjesto: 'more',
    fasada: 'pijesak',
    obloga: 'orah',
    krov: 'crvena',
    stolarija: 'bijela',
    paket: 'siva',
    stil: 'gradski',
  } as const
  expect(procitaj(upisi(izbori, lipa), lipa)).toEqual(izbori)
})

test('u adresu ulazi samo ono što je promijenjeno', () => {
  expect(upisi(podrazumijevano(lipa), lipa)).toBe('')
  expect(upisi({ ...podrazumijevano(lipa), krov: 'siva' }, lipa)).toBe('?krov=siva')
})

test('nepoznata vrijednost prelazi na podrazumijevanu', () => {
  const x = procitaj('?mjesto=mjesec&fasada=constructor&krov=siva&paket=&stil=toString', lipa)
  expect(x).toEqual({ ...podrazumijevano(lipa), krov: 'siva' })
})

test('kuća sa jednim stilom ne prima tuđ stil', () => {
  const jedan = { ...lipa, stilovi: ['orah' as const] }
  expect(procitaj('?stil=gradski', jedan).stil).toBe('orah')
})
