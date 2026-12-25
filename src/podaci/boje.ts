import type { Dio, Mjesto, Paket } from './tipovi'

export type Rgba = [number, number, number, number]

export interface Boja {
  /** Množilac svjetla na fotografiji; četvrti broj je koliko prvobitne boje ostaje (kod stolarije: udio nove boje). */
  foto: Rgba
  /** Boja materijala u 3D modelu; četvrti broj je zasićenost drveta. */
  model: Rgba
}

export const DIJELOVI = ['fasada', 'obloga', 'krov', 'stolarija'] as const satisfies readonly Dio[]
export const MJESTA = ['ravnica', 'more', 'planina', 'vece'] as const satisfies readonly Mjesto[]
export const PAKETI = ['kljuc', 'siva'] as const satisfies readonly Paket[]

// Prva boja u svakoj vrsti je podrazumijevana i bez doplate.
export const BOJE: Record<Dio, Record<string, Boja>> = {
  fasada: {
    bijela: { foto: [1, 1, 1, 1], model: [0.76, 0.715, 0.7, 1] },
    pijesak: { foto: [0.8, 0.66, 0.49, 1], model: [0.64, 0.52, 0.37, 1] },
    siva: { foto: [0.47, 0.48, 0.49, 1], model: [0.375, 0.375, 0.37, 1] },
    terakota: { foto: [0.58, 0.29, 0.19, 1], model: [0.47, 0.23, 0.145, 1] },
    maslina: { foto: [0.36, 0.38, 0.27, 1], model: [0.29, 0.3, 0.205, 1] },
    grafit: { foto: [0.13, 0.135, 0.145, 1], model: [0.105, 0.107, 0.11, 1] },
  },
  obloga: {
    hrast: { foto: [1, 1, 1, 1], model: [1.76, 1.67, 1.11, 1] },
    orah: { foto: [0.36, 0.27, 0.23, 0.95], model: [0.64, 0.45, 0.27, 0.95] },
    siva: { foto: [0.62, 0.66, 0.7, 0.12], model: [1.02, 1.09, 1.15, 0.12] },
    crna: { foto: [0.13, 0.13, 0.14, 0.25], model: [0.22, 0.22, 0.235, 0.25] },
  },
  krov: {
    antracit: { foto: [1, 1, 1, 1], model: [0.037, 0.043, 0.056, 1] },
    crvena: { foto: [8.2, 2.7, 1.55, 0], model: [0.33, 0.1, 0.055, 1] },
    smedja: { foto: [3.1, 1.95, 1.35, 0], model: [0.12, 0.072, 0.048, 1] },
    siva: { foto: [3.6, 3.7, 3.9, 0], model: [0.15, 0.155, 0.165, 1] },
  },
  stolarija: {
    antracit: { foto: [0, 0, 0, 0], model: [0.022, 0.024, 0.027, 1] },
    bijela: { foto: [0.6, 0.585, 0.56, 1], model: [0.76, 0.75, 0.72, 1] },
    orah: { foto: [0.17, 0.082, 0.043, 1], model: [0.15, 0.072, 0.038, 1] },
  },
}

export const prvaBoja = (dio: Dio) => Object.keys(BOJE[dio])[0]
