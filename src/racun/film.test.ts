import { describe, expect, it } from 'vitest'
import { mirovanje, vrijemeFilma } from './film'

const VREMENA = [0, 5, 9, 13, 17]

describe('vrijeme filma', () => {
  it('na svakoj prostoriji je na njenom kadru, a van puta ostaje na kraju', () => {
    for (const [i, v] of VREMENA.entries()) expect(vrijemeFilma(i, VREMENA)).toBe(v)
    expect(vrijemeFilma(-1, VREMENA)).toBe(0)
    expect(vrijemeFilma(9, VREMENA)).toBe(17)
  })
  it('ide naprijed ravnomjerno, bez zastoja i skoka', () => {
    for (let x = 0.01; x < 4; x += 0.01) {
      const korak = vrijemeFilma(x, VREMENA) - vrijemeFilma(x - 0.01, VREMENA)
      expect(korak).toBeGreaterThan(0.03)
      expect(korak).toBeLessThan(0.06)
    }
  })
})

describe('mirovanje poslije prsta', () => {
  it('u filmu ostaje gdje je stao', () => expect(mirovanje(2.4, 1, 4, 11)).toBe(2.4))
  it('između fotografija ide do sljedeće u smjeru kretanja', () => {
    expect(mirovanje(6.3, 1, 4, 11)).toBe(7)
    expect(mirovanje(6.7, -1, 4, 11)).toBe(6)
    expect(mirovanje(4.4, -1, 4, 11)).toBe(4)
  })
  it('jedva pomjeren prst vraća na istu fotografiju', () => {
    expect(mirovanje(6.05, 1, 4, 11)).toBe(6)
    expect(mirovanje(5.95, -1, 4, 11)).toBe(6)
  })
  it('ne izlazi iz kuće', () => {
    expect(mirovanje(14, 1, 4, 11)).toBe(11)
    expect(mirovanje(-2, -1, 0, 11)).toBe(0)
  })
})
