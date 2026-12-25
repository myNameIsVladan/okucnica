/** Dio svakog mjesta u kojem film stoji na njegovom kadru; između se kamera kreće. */
const STIZE = 0.15
const KRECE = 0.45

/**
 * Vrijeme u filmu za mjesto na putu: t ide od 0 do broja mjesta, a vremena kažu
 * u kojoj je sekundi filma svako mjesto. Film zastane na mjestu, pa krene ka sljedećem.
 */
export function vrijemeFilma(t: number, vremena: readonly number[]): number {
  const i = Math.max(0, Math.min(vremena.length - 1, Math.floor(t)))
  const u = t - i
  const put = 1 - KRECE + STIZE
  const dio = (od: number, x: number) => {
    if (vremena[od] === undefined || vremena[od + 1] === undefined) return vremena[i]
    const y = Math.max(0, Math.min(1, x))
    return vremena[od] + (vremena[od + 1] - vremena[od]) * ((y + y * y * (3 - 2 * y)) / 2)
  }
  if (u < STIZE) return dio(i - 1, (u + 1 - KRECE) / put)
  if (u > KRECE) return dio(i, (u - KRECE) / put)
  return vremena[i]
}
