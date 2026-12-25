/** Osam faza gradnje; opisi su u tekstovima, a slike u public/media/<kuća>/faze. Posljednja je gotova kuća. */
export const FAZE = [
  { oznaka: 'plac', slika: 'faza-1-plac' },
  { oznaka: 'iskop', slika: 'faza-2-iskop' },
  { oznaka: 'salovanje', slika: 'faza-3-salovanje' },
  { oznaka: 'ploca', slika: 'faza-4-temelj' },
  { oznaka: 'zidovi', slika: 'faza-5-zidovi' },
  { oznaka: 'krov', slika: 'faza-6-krov' },
  { oznaka: 'fasada', slika: 'faza-7-fasada' },
  { oznaka: 'gotova', slika: null },
] as const

/** Dijelovi gradnje i koliko faza svaki obuhvata. */
export const DIJELOVI_GRADNJE = [
  { oznaka: 'temelj', faza: 4 },
  { oznaka: 'siva', faza: 2 },
  { oznaka: 'kljuc', faza: 2 },
] as const
