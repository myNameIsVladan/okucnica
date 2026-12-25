import { expect, it } from 'vitest'
import { kartica } from '../podaci/kartice'
import { lipa } from '../podaci/kuce/lipa'
import type { Kartica } from '../podaci/tipovi'
import { tekst } from '../tekst'
import { podrazumijevano } from './link'
import { sazetak } from './sazetak'

const t = tekst('me')
const k = (o: string) => kartica(o) as Kartica

it('nosi kuću, sve izbore, doplate, cijenu sa oznakom primjer i link na istu kuću', () => {
  const izbori = {
    ...podrazumijevano(lipa),
    mjesto: 'more',
    fasada: 'grafit',
    obloga: 'orah',
    stil: 'gradski',
  } as const
  expect(sazetak(k('lipa'), lipa, izbori, t, 'https://primjer.me').tekst).toBe(
    [
      'Kuća Lipa',
      'Naselje: Uz more',
      'Fasada: Grafit',
      'Drvo: Orah',
      'Krov: Antracit',
      'Prozori i garaža: Antracit',
      'Enterijer: Gradski',
      'Ključ u ruke: 78.000 €',
      'Fasada: grafit: +400 €',
      'Drvo: orah: +900 €',
      'Okvirno, primjer: 79.300 €',
      'https://primjer.me/kuce/lipa?mjesto=more&fasada=grafit&obloga=orah&stil=gradski',
    ].join('\n'),
  )
})

it('za karticu bez pune stranice nosi površinu, tip i cijenu od', () => {
  const s = sazetak(k('bor'), undefined, null, t, 'https://primjer.me')
  expect(s.tekst).toBe(
    'Kuća Bor\nPovršina: 104 m²\nTip: sa potkrovljem\nSpavaće sobe: 3\nCijena od, primjer: 63.000 €\nhttps://primjer.me/kuce',
  )
})
