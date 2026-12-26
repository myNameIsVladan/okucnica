import type { Alat } from '../podaci/makete/tipovi'
import type { Etaza, PodaciNacrta, T2 } from '../podaci/nacrti'
import type { Crtez } from './crtac'

export type VrstaPrikljucka = 'wc' | 'umivaonik' | 'kada' | 'tus' | 'sudopera' | 'ves'
export interface Prikljucak {
  vrsta: VrstaPrikljucka
  x: number
  y: number
}

/** Isti namještaj kao na 3D osnovi, nacrtan odozgo; usput se bilježe mjesta za vodu i radne ploče. */
export function namjestaj(c: Crtez, etaza: Etaza, stepenice?: PodaciNacrta['stepenice']) {
  const komadi: { z: number; s: string[] }[] = []
  const voda: Prikljucak[] = []
  const ploce: [number, number, number, number][] = []
  const stavi = (z: number, crtaj: () => void) => {
    const prije = c.d.length
    crtaj()
    komadi.push({ z, s: c.d.splice(prije) })
  }
  const prav = (x0: number, x1: number, y0: number, y1: number, z: number, k = 'nam') =>
    stavi(z, () => {
      c.prav(x0, x1, y0, y1, k)
      c.zauzmi(x0, x1, y0, y1)
    })
  const naStepenicama = (x: number, y: number) =>
    stepenice &&
    x > stepenice.x[0] - 0.1 &&
    x < stepenice.x[1] + 0.1 &&
    y > stepenice.y0 - 0.02 &&
    y < stepenice.y0 + stepenice.gaz * stepenice.gazista + 0.1
  const PRESKOCI = new Set(['tepih', 'jastuk', 'rdja', 'prekrivac', 'plavo', 'saksija', 'posteljina'])
  const alat: Alat = {
    visina: 1.2,
    kvadar(m, x0, x1, y0, y1, z0, z1) {
      const w = x1 - x0
      const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2]
      if (PRESKOCI.has(m) || z1 <= 0.03 || z0 < 0 || z0 > 1.9 || naStepenicama(x, y)) return
      if (m === 'crno' && z0 < 0.1) return
      if (m === 'metal' && z0 > 0.9 && w < 0.1) return
      if (m === 'hrast' && z0 === 0 && z1 < 0.71) return
      if (m === 'keramika' && z0 === 0 && z1 < 0.1) voda.push({ vrsta: 'tus', x, y })
      if (m === 'keramika' && z0 === 0 && z1 > 0.5 && z1 < 0.6) voda.push({ vrsta: 'kada', x, y })
      if (m === 'keramika' && z0 === 0 && z1 === 0.85) voda.push({ vrsta: 'ves', x, y })
      if (m === 'crno' && z0 === 0.92 && z1 === 0.928) voda.push({ vrsta: 'sudopera', x, y })
      if (m === 'ploca') ploce.push([x0, x1, y0, y1])
      const stub = (m === 'hrast' || m === 'zid') && z1 > 2
      prav(x0, x1, y0, y1, z1, stub ? 'zid puna' : 'nam')
      // visoki elementi imaju dijagonalu, kao na crtežima kuhinje
      if (m === 'front' && z1 > 2) stavi(z1, () => c.linija(x0, y0, x1, y1, 'nam'))
    },
    valjak(m, x, y, r, z0, z1) {
      if (PRESKOCI.has(m) || r < 0.06 || z0 > 1.9 || z1 < 0.1) return
      stavi(z1, () => c.krug(x, y, r * c.k, 'nam'))
      c.zauzmi(x - r, x + r, y - r, y + r)
    },
    lisce() {},
    biljka(x, y, r) {
      stavi(1, () => {
        c.krug(x, y, r * c.k, 'nam')
        c.krug(x, y, r * c.k * 0.45, 'nam')
      })
    },
    stolica(x, y, dx, dy) {
      prav(x - 0.22, x + 0.22, y - 0.22, y + 0.22, 0.48)
      prav(
        x + (dx > 0 ? 0.16 : -0.22),
        x + (dx < 0 ? -0.16 : 0.22),
        y + (dy > 0 ? 0.16 : -0.22),
        y + (dy < 0 ? -0.16 : 0.22),
        0.82,
      )
    },
    krevet(uzglavlje, x0, x1, y0, y1, _p, jastuka = 2) {
      prav(x0, x1, y0, y1, 0.5)
      const desno = uzglavlje === 'desno'
      const w = ((desno ? y1 - y0 : x1 - x0) - 0.1) / jastuka
      for (let i = 0; i < jastuka; i++) {
        const od = (desno ? y0 : x0) + 0.05 + i * w
        if (desno) prav(x1 - 0.5, x1 - 0.08, od + 0.05, od + w - 0.05, 0.6)
        else prav(od + 0.05, od + w - 0.05, y1 - 0.5, y1 - 0.08, 0.6)
      }
      stavi(0.6, () =>
        desno ? c.linija(x1 - 0.62, y0, x1 - 0.62, y1, 'nam') : c.linija(x0, y1 - 0.62, x1, y1 - 0.62, 'nam'),
      )
    },
    ormar(x0, x1, y0, y1, vrata, duz) {
      prav(x0, x1, y0, y1, 2.3)
      stavi(2.3, () => {
        for (let i = 1; i < vrata; i++) {
          const t = i / vrata
          if (duz === 'x') c.linija(x0 + (x1 - x0) * t, y0, x0 + (x1 - x0) * t, y1, 'nam')
          else c.linija(x0, y0 + (y1 - y0) * t, x1, y0 + (y1 - y0) * t, 'nam')
        }
        if (duz === 'x') c.linija(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, 'nam crtk')
        else c.linija((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, 'nam crtk')
      })
    },
    nocni(x, y) {
      prav(x - 0.22, x + 0.22, y - 0.2, y + 0.2, 0.45)
      stavi(0.7, () => c.krug(x, y, 0.1 * c.k, 'nam'))
    },
    wc(x, y, uz) {
      voda.push({ vrsta: 'wc', x, y })
      // vodokotlić je uz zid: desno je +x, dolje je manji y
      const s: T2 = uz === 'desno' ? [1, 0] : uz === 'dolje' ? [0, -1] : [0, 1]
      const kotlic = [x + s[0] * 0.33, y + s[1] * 0.33]
      const [a, b] = s[0] ? [0.07, 0.19] : [0.19, 0.07]
      prav(kotlic[0] - a, kotlic[0] + a, kotlic[1] - b, kotlic[1] + b, 0.8)
      stavi(0.43, () => {
        const [rx, ry] = s[0] ? [0.25, 0.18] : [0.18, 0.25]
        const [cx, cy] = [c.X(x), c.Y(y)]
        c.dodaj(`<ellipse class="nam" cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${rx * c.k}" ry="${ry * c.k}"/>`)
      })
    },
    umivaonik(x0, x1, y0, y1) {
      const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2]
      voda.push({ vrsta: 'umivaonik', x, y })
      prav(x0, x1, y0, y1, 0.86)
      stavi(0.87, () =>
        c.dodaj(
          `<ellipse class="nam" cx="${c.X(x).toFixed(2)}" cy="${c.Y(y).toFixed(2)}" rx="${((x1 - x0) * 0.33 * c.k).toFixed(2)}" ry="${((y1 - y0) * 0.33 * c.k).toFixed(2)}"/>`,
        ),
      )
    },
    auto(x, y) {
      prav(x - 0.91, x + 0.91, y, y + 4.25, 0.84)
      prav(x - 0.74, x + 0.74, y + 1.12, y + 3.72, 1.32)
      prav(x - 0.64, x + 0.64, y + 1.62, y + 3.3, 1.4)
    },
  }
  etaza.raspored.namjesti(alat)
  return {
    voda,
    ploce,
    crtaj: () => {
      for (const k of komadi.sort((a, b) => a.z - b.z)) c.dodaj(...k.s)
    },
  }
}
