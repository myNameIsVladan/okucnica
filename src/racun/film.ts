/** Vrijeme u filmu za mjesto na putu: cijeli broj je prostorija, a između dvije film ide ravnomjerno. */
export function vrijemeFilma(x: number, vremena: readonly number[]): number {
  const kraj = vremena.length - 1
  const t = Math.max(0, Math.min(kraj, x))
  const i = Math.min(kraj - 1, Math.floor(t))
  return vremena[i] + (vremena[i + 1] - vremena[i]) * (t - i)
}

/**
 * Gdje obilazak stane kad posjetilac pusti prst. U neprekidnom dijelu filma može bilo gdje, a dalje
 * ide do sljedeće prostorije u smjeru kretanja, da kadar ne ostane na pola pretapanja.
 */
export function mirovanje(x: number, smjer: number, filmDo: number, zadnje: number): number {
  const u = Math.max(0, Math.min(zadnje, x))
  if (u <= filmDo) return u
  return Math.max(0, Math.min(zadnje, smjer > 0 ? Math.ceil(u - 0.12) : Math.floor(u + 0.12)))
}
