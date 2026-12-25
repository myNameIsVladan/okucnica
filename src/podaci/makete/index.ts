import type { Raspored } from './tipovi'

/** Raspored namještaja se učitava tek kad se pravi 3D osnova. */
export const RASPOREDI: Record<string, () => Promise<Raspored>> = {
  lipa: () => import('./lipa').then((m) => m.raspored),
}
