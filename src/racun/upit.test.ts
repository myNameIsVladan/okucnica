import { describe, expect, it } from 'vitest'
import { lipa } from '../podaci/kuce/lipa'
import { podrazumijevano } from './link'
import { greske, upit } from './upit'

const dobar = {
  kuca: 'lipa',
  izbori: podrazumijevano(lipa),
  ime: 'Proba Probić',
  kontakt: '+382 60 000 000',
  mjestoGradnje: 'Nikšić',
}
const lose = (izmjena: object) => {
  const r = upit.safeParse({ ...dobar, ...izmjena })
  return r.success ? {} : greske(r.error)
}

describe('pravila upita', () => {
  it('prima ispravan upit za punu kuću i za karticu', () => {
    expect(lose({})).toEqual({})
    expect(lose({ kuca: 'bor', izbori: undefined })).toEqual({})
  })
  it.each(['ana@primjer.me', '060000000', '+382 (60) 000-000', '060/000-000'])('prima kontakt %s', (kontakt) => {
    expect(lose({ kontakt })).toEqual({})
  })
  it.each(['', 'ana@', '1234567', 'zovite me 060000000', '1234567890123456'])('odbija kontakt „%s“', (kontakt) => {
    expect(lose({ kontakt })).toEqual({ kontakt: 'fali' })
  })
  it('javlja grešku za svako neispravno polje', () => {
    expect(lose({ ime: ' a ', mjestoGradnje: '  ' })).toEqual({ ime: 'fali', mjestoGradnje: 'fali' })
    expect(lose({ ime: undefined })).toEqual({ ime: 'fali' })
    expect(lose({ poruka: 'x'.repeat(1001) })).toEqual({ poruka: 'dugo' })
  })
  it('odbija nepoznatu kuću i izbore', () => {
    expect(lose({ kuca: 'nema', izbori: undefined })).toMatchObject({ kuca: 'nepoznato' })
    expect(lose({ izbori: { ...dobar.izbori, fasada: 'toString' } })).toEqual({ izbori: 'nepoznato' })
    expect(lose({ izbori: undefined })).toEqual({ izbori: 'nepoznato' })
    expect(lose({ kuca: 'bor' })).toEqual({ izbori: 'nepoznato' })
  })
})
