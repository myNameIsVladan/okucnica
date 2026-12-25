import { describe, expect, it } from 'vitest'
import { vrijemeFilma } from './film'

const VREMENA = [0, 5, 9, 13, 17]

describe('vrijeme filma', () => {
  it('stoji na kadru mjesta tamo gdje vodi dugme tog mjesta', () => {
    for (const [i, v] of VREMENA.entries()) expect(vrijemeFilma(i + 0.3, VREMENA)).toBe(v)
  })
  it('počinje na prvom i završava na posljednjem kadru', () => {
    expect(vrijemeFilma(0, VREMENA)).toBe(0)
    expect(vrijemeFilma(4.9999, VREMENA)).toBe(17)
  })
  it('ide samo naprijed i bez skoka', () => {
    let prije = 0
    for (let t = 0; t < 5; t += 0.01) {
      const v = vrijemeFilma(t, VREMENA)
      expect(v).toBeGreaterThanOrEqual(prije)
      expect(v - prije).toBeLessThan(0.15)
      prije = v
    }
  })
})
