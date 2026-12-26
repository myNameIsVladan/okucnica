import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Alat, Materijal, Pod, Raspored } from '../podaci/makete/tipovi'
import type { Prostorija } from '../podaci/tipovi'

const BOJE: Record<Materijal, string> = {
  zid: '#f3f0ea',
  rez: '#2a313b',
  hrast: '#b98a58',
  front: '#e4ddd1',
  ploca: '#5b5752',
  lan: '#cfc3b0',
  jastuk: '#e9e2d6',
  posteljina: '#f4f1ea',
  prekrivac: '#a9b09a',
  rdja: '#a8502f',
  tepih: '#e6dfd2',
  crno: '#26282b',
  keramika: '#fafaf8',
  biljka: '#5d7446',
  biljka2: '#7b8f5b',
  saksija: '#cfc8bd',
  auto: '#7f8b97',
  autostaklo: '#20262d',
  guma: '#1c1d1f',
  plavo: '#7e93ad',
  garaza: '#363b42',
  metal: '#b9bdc2',
  voda: '#dfe9ec',
  staklo: '#cfe0e8',
}
const SJAJNO: Materijal[] = ['keramika', 'auto', 'autostaklo']
/** Koliko metara pokriva jedna slika poda. */
const MJERA_PODA: Record<Pod, number> = { parket: 2, plocice: 1.6, kamen: 1.8, beton: 3 }
const VISINA_VRATA = 2.1
const VISINA_STAKLA = 2.25

/** Kuća bez krova: zidovi presječeni na zadatoj visini, podovi i namještaj. */
export async function napraviMaketu(r: Raspored, prostorije: Prostorija[], visina = 1.2) {
  const grupa = new THREE.Group()
  const gomile = new Map<Materijal, THREE.BufferGeometry[]>()
  const presjeceno = visina < 2
  // sve se siječe na visini zidova, osim auta
  let vrh = visina

  const dodaj = (m: Materijal, g: THREE.BufferGeometry) => {
    const cisto = g.index ? g.toNonIndexed() : g
    for (const ime of Object.keys(cisto.attributes))
      if (ime !== 'position' && ime !== 'normal') cisto.deleteAttribute(ime)
    const gomila = gomile.get(m)
    if (gomila) gomila.push(cisto)
    else gomile.set(m, [cisto])
  }

  const kvadar: Alat['kvadar'] = (m, x0, x1, y0, y1, z0, z1, zaobli = 0, meko = 0) => {
    if (z0 >= vrh || x1 <= x0 || y1 <= y0) return
    const gore = Math.min(z1, vrh)
    const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2]
    if (!zaobli) {
      dodaj(m, new THREE.BoxGeometry(x1 - x0, gore - z0, y1 - y0).translate(x, (z0 + gore) / 2, -y))
      return
    }
    const s = Math.min(meko, (gore - z0) / 2.05, zaobli * 0.95)
    const w = (x1 - x0) / 2 - s
    const h = (y1 - y0) / 2 - s
    const q = Math.max(0.001, Math.min(zaobli - s, w, h))
    const oblik = new THREE.Shape()
      .moveTo(-w + q, -h)
      .lineTo(w - q, -h)
      .absarc(w - q, -h + q, q, -Math.PI / 2, 0)
      .lineTo(w, h - q)
      .absarc(w - q, h - q, q, 0, Math.PI / 2)
      .lineTo(-w + q, h)
      .absarc(-w + q, h - q, q, Math.PI / 2, Math.PI)
      .lineTo(-w, -h + q)
      .absarc(-w + q, -h + q, q, Math.PI, Math.PI * 1.5) as THREE.Shape
    dodaj(
      m,
      new THREE.ExtrudeGeometry(oblik, {
        depth: gore - z0 - 2 * s,
        bevelEnabled: s > 0,
        bevelSize: s,
        bevelThickness: s,
        bevelSegments: 4,
        curveSegments: 7,
      })
        .translate(0, 0, s)
        .rotateX(-Math.PI / 2)
        .translate(x, z0, -y),
    )
  }
  const valjak: Alat['valjak'] = (m, x, y, poluprecnik, z0, z1, rGore = poluprecnik) => {
    if (z0 >= visina) return
    const gore = Math.min(z1, visina)
    dodaj(m, new THREE.CylinderGeometry(rGore, poluprecnik, gore - z0, 36).translate(x, (z0 + gore) / 2, -y))
  }
  const lisce: Alat['lisce'] = (x, y, z, R, listova, klica) => {
    // isti raspored listova pri svakom otvaranju, da se poklopi sa slikom
    let sjeme = klica * 7.3
    const slucajno = () => {
      sjeme = (sjeme * 16807 + 11) % 2147483647
      return (sjeme % 1000) / 1000
    }
    for (let i = 0; i < listova; i++) {
      const ugao = slucajno() * 6.28
      const d = Math.sqrt(slucajno()) * R
      const velicina = 0.05 + slucajno() * 0.07
      dodaj(
        slucajno() > 0.45 ? 'biljka' : 'biljka2',
        new THREE.IcosahedronGeometry(velicina, 0)
          .scale(1, 0.55, 1)
          .rotateY(ugao)
          .translate(x + Math.cos(ugao) * d, z + (1 - d / R) * 0.3 + slucajno() * 0.1, -(y + Math.sin(ugao) * d)),
      )
    }
  }
  const alat: Alat = {
    visina,
    kvadar,
    valjak,
    lisce,
    biljka(x, y, R, z, klica) {
      valjak('saksija', x, y, 0.14, 0, z, 0.18)
      lisce(x, y, z + 0.1, R, 46, klica)
    },
    stolica(x, y, dx, dy, m = 'lan') {
      kvadar(m, x - 0.23, x + 0.23, y - 0.23, y + 0.23, 0.4, 0.48, 0.07, 0.03)
      kvadar(
        m,
        x + (dx > 0 ? 0.17 : -0.23),
        x + (dx < 0 ? -0.17 : 0.23),
        y + (dy > 0 ? 0.17 : -0.23),
        y + (dy < 0 ? -0.17 : 0.23),
        0.48,
        0.82,
        0.03,
        0.015,
      )
      for (const a of [-0.19, 0.19]) for (const b of [-0.19, 0.19]) valjak('crno', x + a, y + b, 0.012, 0, 0.4)
    },
    krevet(uzglavlje, x0, x1, y0, y1, prekrivac = 'prekrivac', jastuka = 2) {
      kvadar('hrast', x0, x1, y0, y1, 0.06, 0.26, 0.05, 0.01)
      kvadar('posteljina', x0 + 0.04, x1 - 0.04, y0 + 0.04, y1 - 0.04, 0.26, 0.5, 0.09, 0.06)
      if (uzglavlje === 'desno') {
        kvadar('lan', x1 - 0.02, x1 + 0.06, y0 - 0.04, y1 + 0.04, 0.05, 1.05, 0.03, 0.02)
        kvadar(prekrivac, x0 + 0.01, x1 - 0.72, y0 + 0.005, y1 - 0.005, 0.28, 0.55, 0.1, 0.07)
        kvadar('jastuk', x1 - 0.92, x1 - 0.7, y0 + 0.005, y1 - 0.005, 0.3, 0.565, 0.08, 0.06)
        const w = (y1 - y0 - 0.16) / jastuka
        for (let i = 0; i < jastuka; i++) {
          const od = y0 + 0.08 + i * w
          kvadar('jastuk', x1 - 0.56, x1 - 0.1, od + 0.03, od + w - 0.03, 0.48, 0.64, 0.12, 0.07)
        }
      } else {
        kvadar('lan', x0 - 0.04, x1 + 0.04, y1 - 0.02, y1 + 0.06, 0.05, 1.05, 0.03, 0.02)
        kvadar(prekrivac, x0 + 0.005, x1 - 0.005, y0 + 0.01, y1 - 0.72, 0.28, 0.55, 0.1, 0.07)
        kvadar('jastuk', x0 + 0.005, x1 - 0.005, y1 - 0.92, y1 - 0.7, 0.3, 0.565, 0.08, 0.06)
        const w = (x1 - x0 - 0.12) / jastuka
        for (let i = 0; i < jastuka; i++) {
          const od = x0 + 0.06 + i * w
          kvadar('jastuk', od + 0.03, od + w - 0.03, y1 - 0.56, y1 - 0.1, 0.48, 0.64, 0.12, 0.07)
        }
      }
    },
    ormar(x0, x1, y0, y1, vrata, duz) {
      const [w, h] = duz === 'x' ? [(x1 - x0) / vrata, 0] : [0, (y1 - y0) / vrata]
      const [rx, ry] = duz === 'x' ? [0.004, 0] : [0, 0.004]
      for (let i = 0; i < vrata; i++)
        kvadar(
          'front',
          x0 + i * w + rx,
          (w ? x0 + (i + 1) * w : x1) - rx,
          y0 + i * h + ry,
          (h ? y0 + (i + 1) * h : y1) - ry,
          0.04,
          2.3,
        )
    },
    nocni(x, y) {
      kvadar('hrast', x - 0.22, x + 0.22, y - 0.2, y + 0.2, 0.12, 0.45, 0.03, 0.01)
      valjak('crno', x, y, 0.05, 0.45, 0.47)
      valjak('keramika', x, y, 0.11, 0.56, 0.76, 0.08)
    },
    wc(x, y, uz) {
      if (uz === 'desno') {
        kvadar('keramika', x + 0.26, x + 0.4, y - 0.19, y + 0.19, 0, 0.82, 0.03, 0.02)
        kvadar('keramika', x - 0.22, x + 0.3, y - 0.18, y + 0.18, 0.1, 0.43, 0.17, 0.03)
      } else {
        // gore je isto kao dolje, samo okrenuto ka dvorištu
        const s = uz === 'dolje' ? 1 : -1
        const red = (a: number, b: number): [number, number] => (s > 0 ? [y + a, y + b] : [y - b, y - a])
        kvadar('keramika', x - 0.19, x + 0.19, ...red(-0.4, -0.26), 0, 0.82, 0.03, 0.02)
        kvadar('keramika', x - 0.18, x + 0.18, ...red(-0.3, 0.22), 0.1, 0.43, 0.17, 0.03)
      }
    },
    umivaonik(x0, x1, y0, y1) {
      kvadar('hrast', x0, x1, y0, y1, 0.3, 0.8, 0.01)
      kvadar('keramika', x0 - 0.01, x1, y0 - 0.01, y1 + 0.01, 0.8, 0.86, 0.03, 0.02)
      kvadar('voda', x0 + 0.06, x1 - 0.12, y0 + 0.09, y1 - 0.09, 0.855, 0.863, 0.08)
      valjak('metal', x1 - 0.07, (y0 + y1) / 2, 0.015, 0.86, 1)
    },
    auto(x, y) {
      vrh = 3
      for (const s of [-1, 1]) {
        for (const t of [0.85, 3.45])
          dodaj(
            'guma',
            new THREE.CylinderGeometry(0.33, 0.33, 0.22, 28)
              .rotateZ(Math.PI / 2)
              .translate(x + s * 0.8, 0.33, -(y + t)),
          )
        kvadar('auto', x + s - 0.1, x + s + 0.1, y + 1.32, y + 1.46, 0.82, 0.96, 0.04, 0.03)
        kvadar('keramika', x + s * 0.66 - 0.17, x + s * 0.66 + 0.17, y + 0.02, y + 0.16, 0.6, 0.7, 0.04, 0.02)
      }
      kvadar('auto', x - 0.91, x + 0.91, y, y + 4.25, 0.22, 0.84, 0.38, 0.13)
      kvadar('autostaklo', x - 0.76, x + 0.76, y + 1.12, y + 3.72, 0.8, 1.32, 0.3, 0.16)
      kvadar('auto', x - 0.64, x + 0.64, y + 1.62, y + 3.3, 0.9, 1.4, 0.2, 0.1)
      vrh = visina
    },
  }

  for (const [osa, od, kraj, lice0, lice1, otvori = []] of r.zidovi) {
    const sredina = (lice0 + lice1) / 2
    const duz = (m: Materijal, a: number, b: number, z0: number, z1: number, debljina?: number) => {
      const [c0, c1] = debljina ? [sredina - debljina, sredina + debljina] : [lice0, lice1]
      if (osa === 'x') kvadar(m, a, b, c0, c1, z0, z1)
      else kvadar(m, c0, c1, a, b, z0, z1)
    }
    /** Puni dio zida, sa tamnim presjekom gdje je isječen. */
    const puno = (a: number, b: number, z1: number) => {
      duz('zid', a, b, 0, z1)
      if (!presjeceno) return
      const gore = Math.min(z1, visina)
      const [x0, x1, y0, y1] = osa === 'x' ? [a, b, lice0, lice1] : [lice0, lice1, a, b]
      dodaj(
        'rez',
        new THREE.BoxGeometry(x1 - x0, 0.014, y1 - y0).translate((x0 + x1) / 2, gore + 0.007, -(y0 + y1) / 2),
      )
    }
    let dokle = od
    for (const [a, b, vrsta, dno = 0, gore = VISINA_STAKLA] of otvori) {
      if (a > dokle) puno(dokle, a, 9)
      dokle = b
      if (!presjeceno) duz('zid', a, b, vrsta === 'w' ? gore : vrsta ? VISINA_STAKLA : VISINA_VRATA, 9)
      if (vrsta === 'w') {
        puno(a, b, dno)
        if (dno >= visina) continue
      }
      if (vrsta === 'p' || vrsta === 'w') {
        const polja = Math.max(1, Math.round((b - a) / 1.1))
        for (let i = 0; i <= polja; i++) {
          const e = a + ((b - a) * i) / polja
          duz('crno', Math.max(a, e - 0.025), Math.min(b, e + 0.025), dno, gore, 0.035)
        }
        duz('crno', a, b, dno, dno + 0.05, 0.035)
        duz('crno', a, b, gore - 0.05, gore, 0.035)
        duz('staklo', a, b, dno + 0.05, gore - 0.05, 0.008)
      }
      if (vrsta === 'u') {
        duz('hrast', a, a + 1.02, 0, VISINA_STAKLA, 0.035)
        duz('crno', a + 1.02, a + 1.08, 0, VISINA_STAKLA, 0.04)
        duz('staklo', a + 1.08, b, 0, VISINA_STAKLA, 0.01)
      }
      if (vrsta === 'g') for (let i = 0; i < 5; i++) duz('garaza', a, b, i * 0.48 + 0.006, i * 0.48 + 0.474, 0.03)
    }
    if (kraj > dokle) puno(dokle, kraj, 9)
  }
  if (presjeceno) for (const [x, y, w, h] of r.krila) kvadar('front', x, x + w, y, y + h, 0.01, VISINA_VRATA)
  for (const [i, p] of r.ploca.entries()) kvadar('zid', ...p, -0.13, -0.002 * (i + 1))
  r.namjesti(alat)

  const podovi = new Map<Pod, THREE.BufferGeometry[]>()
  for (const s of prostorije) {
    const pod = r.podovi[s.oznaka] ?? 'parket'
    for (const [x0, x1, y0, y1] of s.dijelovi) {
      const g = new THREE.BoxGeometry(x1 - x0 + 0.12, 0.12, y1 - y0 + 0.12)
        .translate((x0 + x1) / 2, -0.06, -(y0 + y1) / 2)
        .toNonIndexed()
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++)
        g.attributes.uv.setXY(i, p.getX(i) / MJERA_PODA[pod], -p.getZ(i) / MJERA_PODA[pod])
      const gomila = podovi.get(pod)
      if (gomila) gomila.push(g)
      else podovi.set(pod, [g])
    }
  }
  await Promise.all(
    [...podovi].map(async ([pod, dijelovi]) => {
      const t = await new THREE.TextureLoader().loadAsync(`/media/podovi/${pod}.webp`)
      t.colorSpace = THREE.SRGBColorSpace
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      t.anisotropy = 8
      const mreza = new THREE.Mesh(
        mergeGeometries(dijelovi),
        new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }),
      )
      mreza.receiveShadow = true
      grupa.add(mreza)
    }),
  )
  for (const [m, dijelovi] of gomile) {
    const staklo = m === 'staklo'
    const mreza = new THREE.Mesh(
      mergeGeometries(dijelovi),
      new THREE.MeshStandardMaterial({
        color: BOJE[m],
        roughness: staklo ? 0.1 : SJAJNO.includes(m) ? 0.35 : 0.9,
        metalness: m === 'metal' ? 0.3 : 0,
        ...(staklo && { transparent: true, opacity: 0.34 }),
      }),
    )
    mreza.name = m
    mreza.castShadow = !staklo
    mreza.receiveShadow = true
    grupa.add(mreza)
  }
  return grupa
}
