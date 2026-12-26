// Kuća iznutra kao 3D raspored: vodič za fotografije prostorija i film obilaska. Otvara je izrada/obilazak.mjs.
import * as THREE from 'three'
import { napraviMaketu } from '../../src/kuca/maketa'
import { RASPOREDI } from '../../src/podaci/makete'
import { prizemlje, sprat } from '../../src/podaci/makete/breza'
import { raspored as dunja } from '../../src/podaci/makete/dunja'
import { raspored as orah } from '../../src/podaci/makete/orah'
import type { Raspored } from '../../src/podaci/makete/tipovi'
import type { Pravougaonik, Prostorija } from '../../src/podaci/tipovi'
import { KUCE } from '../../src/podaci/kuce'
import kadrovi from './kadrovi.json'

type Kadar = [number[], number[], number, number?, number?]
type Slika = { k: Kadar; omjer: number; t: THREE.Texture; dubina: THREE.Texture; izvor: THREE.Matrix4; bl: number; s: THREE.Scene }

const POMAK = 9.4
const VISINA = 2.62
const kuca = new URLSearchParams(location.search).get('kuca') ?? 'dunja'
const gore = (kadrovi.gore as Record<string, string[]>)[kuca] ?? []

/** Sprat se ne crta iza prizemlja nego sam za sebe, na svom mjestu. */
const spusti = (p: Prostorija, dy: number): Prostorija => ({
  ...p,
  dijelovi: p.dijelovi.map(([a, b, c, d]): Pravougaonik => [a, b, c - dy, d - dy]),
})

async function scena(r: Raspored, sobe: Prostorija[], nivo: number, okolo: Pravougaonik) {
  const s = new THREE.Scene()
  const dno = -0.32 - nivo * 3.05
  const kv = (boja: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0),
      new THREE.MeshStandardMaterial({ color: boja, roughness: 0.9 }),
    )
    m.position.set((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2)
    s.add(m)
  }
  s.add(await napraviMaketu(r, sobe, VISINA))
  // stepenište Breze: rupa u ploči, sa zidovima drugog nivoa
  if (kuca === 'breza') {
    const [z0, z1] = nivo ? [-3.05, 0] : [VISINA, 5.6]
    for (const [a, b, c, d] of [
      [9.15, 9.4, 4.5, 8.5],
      [7.9, 9.4, 8.25, 8.5],
      [nivo ? 7.9 : 7.6, nivo ? 8.1 : 7.7, 4.6, 8.5],
      [7.6, 9.4, 4.5, 4.62],
    ])
      kv('#f3f0ea', a, b, c, d, z0, z1)
    if (nivo) {
      kv('#c79a66', 7, 9.4, 4.5, 8.5, -3.1, -3.05)
      kv('#efece6', 8, 9.4, 4.5, 8.5, VISINA - 0.03, VISINA + 0.08)
    } else kv('#efece6', 7.6, 9.4, 4.5, 8.5, 5.6, 5.7)
  }
  // plafoni; ispod krova terase je drvo
  for (const p of sobe)
    for (const [i, [a, b, c, d]] of (kuca === 'breza' && p.oznaka === 'ulaz'
      ? ([[7, 9.15, 1.75, 4.5], [7, 8.08, 4.5, 6.5]] as Pravougaonik[])
      : p.dijelovi
    ).entries())
      kv(p.oznaka === 'terasa' ? '#c79a66' : '#efece6', a - 0.12, b + 0.12, c - 0.12, d + 0.12, VISINA - 0.02 - i * 0.001, VISINA + 0.08)
  // zavjese uz niske prozore i klizna stakla, sa unutrašnje strane spoljnog zida
  const zavjesa = (osa: 'x' | 'y', a: number, b: number, f: number) => {
    const n = Math.max(3, Math.round((b - a) / 0.055))
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.034, 0.034, 2.52, 12),
        new THREE.MeshStandardMaterial({ color: '#d9cfbf' }),
      )
      const u = a + ((i + 0.5) * (b - a)) / n
      const w = f + (i % 2) * 0.03
      m.position.set(osa === 'x' ? u : w, 1.29, -(osa === 'x' ? w : u))
      s.add(m)
    }
  }
  const [X0, X1, Y0, Y1] = okolo
  const unutra = sobe.filter((p) => !['terasa', 'garaza', 'kupatilo', 'toalet'].includes(p.oznaka)).flatMap((p) => p.dijelovi)
  for (const [osa, , , l0, l1, otvori = []] of r.zidovi)
    for (const [a, b, vrsta, zdno = 0] of otvori) {
      if ((vrsta !== 'p' && vrsta !== 'w') || zdno > 1) continue
      for (const [f, sm] of [[l1, 1], [l0, -1]] as const) {
        const sr = (a + b) / 2
        const [x, y] = osa === 'x' ? [sr, f + sm * 0.2] : [f + sm * 0.2, sr]
        if (!unutra.some(([p, q, c, d]) => x > p && x < q && y > c && y < d)) continue
        const w = Math.min(0.34, (b - a) / 4)
        zavjesa(osa, a - 0.16, a + w - 0.1, f + sm * 0.09)
        zavjesa(osa, b - w + 0.1, b + 0.16, f + sm * 0.09)
      }
    }
  // dvorište, živica, ulica i komšije
  kv('#7f9a5c', -60, 70, -7, 60, dno - 0.4, dno)
  kv('#b9b5ac', -60, 70, -8.6, -7, dno - 0.4, dno + 0.02)
  kv('#55565a', -60, 70, -15, -8.6, dno - 0.4, dno - 0.08)
  kv('#b9b5ac', -60, 70, -40, -15, dno - 0.4, dno + 0.02)
  for (const z of [
    [X0 - 5, X0 - 4.6, -6.6, Y1 + 12],
    [X1 + 4, X1 + 4.4, -6.6, Y1 + 12],
    [X0 - 5, X1 + 4.4, Y1 + 12, Y1 + 12.4],
  ])
    kv('#56733f', z[0], z[1], z[2], z[3], dno, dno + 1.5)
  const komsija = (x: number, y: number, w: number, d: number, h = 3.4) => {
    kv('#e6dccb', x, x + w, y, y + d, dno, dno + h)
    const g = new THREE.Mesh(
      new THREE.ConeGeometry(w * 0.78, 2.6, 4).rotateY(Math.PI / 4),
      new THREE.MeshStandardMaterial({ color: '#a8553a' }),
    )
    g.scale.z = d / w
    g.position.set(x + w / 2, dno + h + 1.3, -(y + d / 2))
    s.add(g)
  }
  for (const [x, y] of [
    [X0 - 18, 2],
    [X1 + 9, 2],
    [X0 - 4, Y1 + 19],
    [X0 + 11, Y1 + 21],
    [X0 - 20, Y1 + 17],
    [-20, -27],
    [-3, -28],
    [13, -27],
  ] as const)
    komsija(x, y, 10, 8.5)
  s.updateMatrixWorld(true)
  return s
}

const mjere: Record<string, Pravougaonik> = { dunja: [0, 9.8, 0, 7], orah: [0, 13.3, 0, 10.4], breza: [0, 12.7, 0, 8.5] }
const sobe = KUCE[kuca].prostorije
const dolje = await scena(
  { dunja, orah, breza: prizemlje }[kuca] ?? dunja,
  sobe.filter((p) => !gore.includes(p.oznaka)),
  0,
  mjere[kuca],
)
const naSpratu = gore.length
  ? await scena(sprat, sobe.filter((p) => gore.includes(p.oznaka)).map((p) => spusti(p, POMAK)), 1, mjere[kuca])
  : dolje
const scenaZa = (ime: string) => (gore.includes(ime) ? naSpratu : dolje)

const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
r.setPixelRatio(1)
const platno = Object.assign(document.createElement('canvas'), { width: 1, height: 1 })
const g = platno.getContext('2d', { alpha: false }) as CanvasRenderingContext2D

/** Četvrti broj kadra spušta sliku (kao šift objektiv), peti kaže odakle se vidi, kad kamera stoji iza zida. */
function kamera(k: Kadar, omjer: number, naprijed = 0) {
  const c = new THREE.PerspectiveCamera(
    (2 * Math.atan(Math.tan((k[2] * Math.PI) / 360) / omjer) * 180) / Math.PI,
    omjer,
    Math.max(0.05, (k[4] ?? 0.05) - (k[4] ? naprijed : 0)),
    90,
  )
  c.position.set(k[0][0], k[0][2], -k[0][1])
  c.lookAt(k[1][0], k[1][2], -k[1][1])
  c.updateMatrixWorld()
  return c
}
function pomjeri(c: THREE.PerspectiveCamera, k: Kadar) {
  c.updateProjectionMatrix()
  c.projectionMatrix.elements[9] = -(k[3] ?? 0)
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
  return c
}
const kadar = (ime: string, uspravno: boolean) =>
  ((uspravno ? kadrovi.uspravno : kadrovi) as unknown as Record<string, Record<string, Kadar>>)[kuca][ime]

/** Vodič: raspored u boji, iz kadra fotografije. */
function vodic(ime: string, w: number, h: number, uspravno = false) {
  const s = scenaZa(ime)
  const sunce = new THREE.DirectionalLight(0xfff0dc, 0.9)
  sunce.position.set(-6, 8, 14)
  const nebo = new THREE.HemisphereLight(0xffffff, 0xd8cfc2, 2.6)
  s.add(sunce, nebo)
  s.background = new THREE.Color(0xdfe9f2)
  r.setSize(w, h)
  r.outputColorSpace = THREE.SRGBColorSpace
  const k = kadar(ime, uspravno)
  r.render(s, pomjeri(kamera(k, w / h), k))
  s.remove(sunce, nebo)
  return r.domElement.toDataURL('image/png').slice(22)
}

// fotografija se projektuje na 3D raspored iste prostorije, pa kamera kroz nju stvarno prolazi
const U = {
  slika: { value: null as THREE.Texture | null },
  dubina: { value: null as THREE.Texture | null },
  izvor: { value: new THREE.Matrix4() },
  bl: { value: 0.05 },
  da: { value: 90 },
}
const projekcija = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: U,
  vertexShader:
    'varying vec4 w; void main(){ w = modelMatrix * vec4(position,1.); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec4 w; uniform sampler2D slika, dubina; uniform mat4 izvor; uniform float bl, da;
  float lin(float d){ return bl*da/(da-d*(da-bl)); }
  void main(){ vec4 p = izvor*w; vec2 u = p.xy/p.w*.5+.5; vec2 v = clamp(u, .001, .999);
    float d = lin(textureLod(dubina, v, 0.).r); float sakriven = smoothstep(.03, .10, (p.w - d)/max(d,.3));
    vec3 c = texture2D(slika, v).rgb;
    if (sakriven > 0.) { // šta stoji iza ivice ne postoji na fotografiji: uzmi najbližu tačku iste dubine
      vec3 z = vec3(0.); float n = 0.;
      for (int i = 0; i < 24; i++) for (int k = 1; k <= 16; k++) {
        float a = float(i)*.2618, h = float(k); vec2 t = v + vec2(cos(a), sin(a)*1.78)*h*h*.0014;
        if (t.x<0.||t.x>1.||t.y<0.||t.y>1.) continue;
        float e = lin(textureLod(dubina, t, 0.).r); float g = exp(-abs(e-p.w)/p.w*22.)/(h*h*h);
        z += textureLod(slika, t, clamp(log2(h*h*.5), 0., 6.)).rgb*g; n += g; }
      if (n > 1e-5) c = mix(c, z/n, sakriven); }
    gl_FragColor = vec4(c, 1.); }`,
})
const sve: Record<string, Slika> = {}

/** Priprema za film: sve plohe dobijaju projekciju, a nebo je velika kugla. */
function spremi(w: number, h: number) {
  r.setSize(w, h)
  r.outputColorSpace = THREE.LinearSRGBColorSpace
  platno.width = w
  platno.height = h
  for (const s of new Set([dolje, naSpratu])) {
    s.background = null
    // manje od daljine koju kamera vidi (90 m), i kad kamera nije u sredini kuće
    s.add(new THREE.Mesh(new THREE.SphereGeometry(70, 48, 24)))
    s.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = projekcija
    })
  }
}
async function dodaj(ime: string, slika: string, omjer: number, uspravno: boolean) {
  const k = kadar(ime, uspravno)
  const ka = pomjeri(kamera(k, omjer), k)
  const cilj = new THREE.WebGLRenderTarget(2048, 1152, {
    depthTexture: new THREE.DepthTexture(2048, 1152, THREE.FloatType),
  })
  r.setRenderTarget(cilj)
  r.clear()
  r.render(scenaZa(ime), ka)
  r.setRenderTarget(null)
  const t = await new THREE.TextureLoader().loadAsync(slika)
  t.colorSpace = THREE.NoColorSpace
  t.anisotropy = 16
  const izvor = new THREE.Matrix4().multiplyMatrices(ka.projectionMatrix, ka.matrixWorldInverse)
  sve[ime] = { k, omjer, t, bl: ka.near, dubina: cilj.depthTexture as THREE.Texture, izvor, s: scenaZa(ime) }
}
/** Pomak: desno, gore, naprijed (m) i okret (stepeni, + desno). */
function crtaj(ime: string, [x, y, z, o]: number[], providnost: number) {
  const S = sve[ime]
  g.globalAlpha = providnost
  U.slika.value = S.t
  U.dubina.value = S.dubina
  U.bl.value = S.bl
  U.izvor.value.copy(S.izvor)
  const c = kamera(S.k, S.omjer, z)
  const n = new THREE.Vector3()
  const d = new THREE.Vector3()
  c.matrixWorld.extractBasis(d, new THREE.Vector3(), n)
  n.y = 0
  n.normalize()
  c.position.addScaledVector(d, x).addScaledVector(n, -z)
  c.position.y += y
  c.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), (-o * Math.PI) / 180)
  c.aspect = platno.width / platno.height
  // uz okret se kadar suzi taman toliko da se ne vidi preko ivice fotografije
  const pola = Math.atan(Math.tan((c.fov * Math.PI) / 360) * c.aspect)
  c.zoom *= Math.tan(pola) / Math.tan(pola - (Math.abs(o) * Math.PI) / 180)
  c.updateMatrixWorld()
  r.render(S.s, pomjeri(c, S.k))
  g.drawImage(r.domElement, 0, 0)
}
function slozi(slojevi: [string, number[], number][]) {
  for (const [ime, pomak, a] of slojevi) if (a > 0) crtaj(ime, pomak, a)
  return platno.toDataURL('image/jpeg', 0.97).slice(23)
}
/** Vodič za sliku osnove: maketa odozgo, iz istog položaja kao na sajtu (src/kuca/osnova3d.ts). */
async function osnova(n: number) {
  const o = KUCE[kuca].osnova
  const s = new THREE.Scene()
  s.background = new THREE.Color(0xffffff)
  const r0 = await RASPOREDI[kuca]()
  s.add(await napraviMaketu(r0, KUCE[kuca].prostorije))
  const sredina = new THREE.Vector3(o.sredina[0], o.sredina[2], -o.sredina[1])
  const sunce = new THREE.DirectionalLight(0xfff0dc, 2)
  sunce.position.set(sredina.x - 9.5, 14, sredina.z + 5)
  sunce.target.position.copy(sredina)
  sunce.castShadow = true
  sunce.shadow.mapSize.set(2048, 2048)
  Object.assign(sunce.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 45 })
  sunce.shadow.normalBias = 0.02
  s.add(new THREE.HemisphereLight(0xffffff, 0xc9cdd4, 1.9), sunce, sunce.target)
  r.shadowMap.enabled = true
  r.shadowMap.type = THREE.PCFSoftShadowMap
  r.setSize(n, n)
  r.outputColorSpace = THREE.SRGBColorSpace
  const c = new THREE.PerspectiveCamera(o.ugao, 1, 10, 80)
  c.position.setFromSphericalCoords(o.daljina, o.nagib, 0).add(sredina)
  c.lookAt(sredina)
  r.render(s, c)
  r.shadowMap.enabled = false
  return r.domElement.toDataURL('image/png').slice(22)
}
Object.assign(window, { vodic, osnova, spremi, dodaj, slozi })
document.title = 'gotovo'
