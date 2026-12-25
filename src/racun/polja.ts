// Pravila za polja upita. Ista važe u pregledaču i na serveru, pa kupac i server vide iste greške.
export const POLJA = ['ime', 'kontakt', 'mjestoGradnje', 'poruka'] as const
export type Polje = (typeof POLJA)[number]
export type GreskaPolja = 'fali' | 'dugo'

const cifre = (v: string) => v.replace(/\D/g, '').length
export const jeMejl = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
const jeTelefon = (v: string) => /^\+?[\d\s()/.-]+$/.test(v.trim()) && cifre(v) >= 8 && cifre(v) <= 15

const duzina = (v: string, od: number, najvise: number): GreskaPolja | null => {
  const n = v.trim().length
  return n < od ? 'fali' : n > najvise ? 'dugo' : null
}

export const PRAVILA: Record<Polje, (v: string) => GreskaPolja | null> = {
  ime: (v) => duzina(v, 2, 80),
  kontakt: (v) => duzina(v, 1, 120) ?? (jeMejl(v) || jeTelefon(v) ? null : 'fali'),
  mjestoGradnje: (v) => duzina(v, 1, 80),
  poruka: (v) => duzina(v, 0, 1000),
}
