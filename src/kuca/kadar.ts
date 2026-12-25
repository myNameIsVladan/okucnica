/** Mjere fotografija naselja; 3D model koristi isti isječak, pa se poklapa sa slikom. */
export const SIRINA = 1672
export const VISINA = 941

export interface Isjecak {
  /** Veličina cijele fotografije kad popuni pozornicu. */
  punaSirina: number
  punaVisina: number
  /** Gornji lijevi ugao vidljivog dijela. */
  x: number
  y: number
}

/** Kuća stoji u donjem dijelu fotografije, pa se na širokom ekranu odsijeca više neba nego travnjaka. */
export function isjecak(w: number, h: number): Isjecak {
  const razmjera = Math.max(w / SIRINA, h / VISINA)
  const punaSirina = SIRINA * razmjera
  const punaVisina = VISINA * razmjera
  return {
    punaSirina,
    punaVisina,
    x: (punaSirina - w) / 2,
    y: Math.max(0, Math.min(punaVisina - h, 0.74 * punaVisina - h)),
  }
}
