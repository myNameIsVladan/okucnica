import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Sky } from 'three/addons/objects/Sky.js'
import type { Izbori, Mjesto, Pravougaonik, PunaKuca, Tacka } from '../podaci/tipovi'
import { isjecak, SIRINA, VISINA } from './kadar'
import { animator, MIRNO } from './kretanje'
import { napraviMaterijale, svjetlo } from './materijali'

/** Mjere kuće imaju z nagore, a three.js y nagore. */
const tacka = ([x, y, z]: Tacka) => new THREE.Vector3(x, z, -y)

/** Visina cilindra sa okolinom; na planini i uveče je horizont na slici drugačiji. */
const VISINA_OKOLINE: Record<Mjesto, number> = { ravnica: 4.3, more: 4.3, planina: 2.2, vece: -3 }

/** Okolina i teksture su iste za sve kuće. */
const ZAJEDNICKO = '/media/zajednicko'

interface Dijelovi {
  pozornica: HTMLElement
  platno: HTMLCanvasElement
  /** Poziva se kad se 3D prikaže ili sakrije. */
  naPrikaz: (prikazan: boolean) => void
}

/** 3D kuća koja kreće iz istog kadra kao fotografija. Učitava se tek kad je kupac zatraži. */
export async function napraviModel({ pozornica, platno, naPrikaz }: Dijelovi, kuca: PunaKuca, pocetni: Izbori) {
  const put = `/media/${kuca.oznaka}`
  const oko = tacka(kuca.kadar.oko)
  const cilj = oko.clone().add(tacka(kuca.kadar.cilj).sub(oko).multiplyScalar(1.15))
  const ugao = (2 * Math.atan(((18 / kuca.kadar.zariste) * VISINA) / SIRINA) * 180) / Math.PI

  let izbori = pocetni
  const r = new THREE.WebGLRenderer({
    canvas: platno,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  r.shadowMap.enabled = true
  r.shadowMap.type = THREE.PCFSoftShadowMap
  r.toneMapping = THREE.LinearToneMapping
  const scena = new THREE.Scene()
  const kamera = new THREE.PerspectiveCamera(ugao, SIRINA / VISINA, 0.5, 400)
  kamera.position.copy(oko)
  kamera.lookAt(cilj)

  // nebo za odsjaje na staklu i drvetu
  const smjerSunca = tacka([-0.62, -0.62, 0.6]).normalize()
  const nebo = new Sky()
  nebo.scale.setScalar(300)
  Object.assign(nebo.material.uniforms.turbidity, { value: 3 })
  Object.assign(nebo.material.uniforms.rayleigh, { value: 1.2 })
  Object.assign(nebo.material.uniforms.mieCoefficient, { value: 0.004 })
  Object.assign(nebo.material.uniforms.mieDirectionalG, { value: 0.8 })
  nebo.material.uniforms.sunPosition.value.copy(smjerSunca)
  const scenaNeba = new THREE.Scene()
  const polje = new THREE.Mesh(
    new THREE.CircleGeometry(280, 40).rotateX(-Math.PI / 2).translate(0, -2, 0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.16, 0.17, 0.11) }),
  )
  scenaNeba.add(nebo, polje)
  const napraviOdsjaj = () => {
    const pm = new THREE.PMREMGenerator(r)
    scena.environment = pm.fromScene(scenaNeba, 0, 0.1, 600).texture
    pm.dispose()
  }
  napraviOdsjaj()

  const sunce = new THREE.DirectionalLight()
  sunce.position.copy(cilj).addScaledVector(smjerSunca, 40)
  sunce.target.position.copy(cilj)
  sunce.castShadow = true
  sunce.shadow.mapSize.set(2048, 2048)
  Object.assign(sunce.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 10, far: 75 })
  sunce.shadow.bias = -0.0004
  sunce.shadow.normalBias = 0.02
  sunce.shadow.radius = 1.6
  scena.add(sunce, sunce.target)

  const tekstura = async (ime: string, ponavljanje: number) => {
    const t = await new THREE.TextureLoader().loadAsync(`${ZAJEDNICKO}/teksture/${ime}`)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.colorSpace = THREE.SRGBColorSpace
    t.repeat.set(ponavljanje, ponavljanje)
    t.anisotropy = 8
    return t
  }
  const [gltf, drvo, beton, trava] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${put}/model.glb`),
    tekstura('t-obloga.jpg', 0.42),
    tekstura('t-beton.jpg', 0.5),
    tekstura('t-trava.jpg', 1),
  ])
  drvo.rotation = Math.PI / 2
  const materijali = napraviMaterijale({ drvo, beton, trava })

  gltf.scene.updateMatrixWorld(true)
  let travnjak: THREE.Mesh | null = null
  gltf.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    const ime = (o.material as THREE.Material).name
    o.material = materijali.za(ime)
    o.castShadow = !['staklo', 'sijalica', 'tlo'].includes(ime)
    o.receiveShadow = ime !== 'staklo'
    if (ime === 'staklo') o.renderOrder = 2
    if (ime === 'tlo') travnjak = o
  })
  scena.add(gltf.scene)
  if (travnjak) dodajStaze(travnjak, kuca.staze)

  /** Prilaz i staza u istim mjerama kao na slici; svjetlo uzimaju od najbliže tačke travnjaka. */
  function dodajStaze(tlo: THREE.Mesh, staze: Pravougaonik[]) {
    const polozaj = tlo.geometry.attributes.position
    const svjetla = tlo.geometry.attributes.color
    const uv = new Float32Array(polozaj.count * 2)
    const tacke = new Float32Array(polozaj.count * 2)
    const v = new THREE.Vector3()
    for (let i = 0; i < polozaj.count; i++) {
      v.fromBufferAttribute(polozaj, i).applyMatrix4(tlo.matrixWorld)
      tacke.set([v.x, v.z], i * 2)
      uv.set([v.x / 2.1, v.z / 2.1], i * 2)
    }
    tlo.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    for (const [x0, x1, y0, y1] of staze) {
      const g = new THREE.BoxGeometry(x1 - x0, 0.06, y1 - y0, Math.ceil((x1 - x0) / 0.5), 1, Math.ceil((y1 - y0) / 0.5))
      const sredina = tacka([(x0 + x1) / 2, (y0 + y1) / 2, 0.004])
      g.translate(sredina.x, sredina.y, sredina.z)
      const p = g.attributes.position
      const boje = new Float32Array(p.count * 4)
      for (let i = 0; i < p.count; i++) {
        let [najblizi, razmak] = [0, Number.POSITIVE_INFINITY]
        for (let k = 0; k < polozaj.count; k++) {
          const d = (tacke[k * 2] - p.getX(i)) ** 2 + (tacke[k * 2 + 1] - p.getZ(i)) ** 2
          if (d < razmak) [najblizi, razmak] = [k, d]
        }
        boje.set([svjetla.getX(najblizi), svjetla.getY(najblizi), svjetla.getZ(najblizi), 1], i * 4)
        g.attributes.uv.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4)
      }
      g.setAttribute('color', new THREE.BufferAttribute(boje, 4))
      const staza = new THREE.Mesh(g, materijali.prilaz)
      staza.receiveShadow = true
      staza.renderOrder = 1
      scena.add(staza)
    }
  }

  const lampe = kuca.lampe.map(([x, y]) => {
    const l = new THREE.PointLight(new THREE.Color(1, 0.66, 0.34), 0, 5, 1.8)
    l.position.copy(tacka([x, y, 2.05]))
    scena.add(l)
    return l
  })

  // panorama naselja oko kuće
  const okolina = new THREE.Mesh(
    new THREE.CylinderGeometry(70, 70, (70 * Math.PI * VISINA) / SIRINA, 96, 1, true),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, depthWrite: false }),
  )
  okolina.position.set(6, 4.3, -6)
  okolina.renderOrder = -1
  okolina.visible = false
  scena.add(okolina)
  const okoline: Partial<Record<Mjesto, Promise<THREE.Texture>>> = {}
  async function postaviOkolinu(mjesto: Mjesto) {
    okoline[mjesto] ??= new THREE.TextureLoader().loadAsync(`${ZAJEDNICKO}/okolina/${mjesto}.webp`).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace
      t.wrapS = THREE.MirroredRepeatWrapping
      t.repeat.set(2, 1)
      t.generateMipmaps = false
      t.minFilter = THREE.LinearFilter
      return t
    })
    try {
      const t = await okoline[mjesto]
      if (izbori.mjesto !== mjesto) return
      okolina.material.map = t
      okolina.material.needsUpdate = true
      okolina.position.y = VISINA_OKOLINE[mjesto]
      okolina.visible = true
    } catch {
      delete okoline[mjesto]
      okolina.visible = false
    }
    nacrtaj()
  }

  const kontrole = new OrbitControls(kamera, platno)
  kontrole.target.copy(cilj)
  kontrole.update()
  kontrole.enableDamping = !MIRNO
  kontrole.dampingFactor = 0.07
  kontrole.enablePan = kontrole.enableZoom = false
  kontrole.minPolarAngle = 0.75
  kontrole.maxPolarAngle = 1.5
  kontrole.rotateSpeed = 0.55
  platno.style.touchAction = 'pan-y'

  let radi = false
  let prikazan = false
  const { kreni, prekini } = animator()
  const nacrtaj = () => {
    if (!radi) r.render(scena, kamera)
  }
  function petlja() {
    if (!radi) return
    kontrole.update()
    r.render(scena, kamera)
    requestAnimationFrame(petlja)
  }
  function prikazi() {
    prekini()
    kontrole.enabled = true
    if (!prikazan) {
      prikazan = true
      naPrikaz(true)
    }
    if (!radi) {
      radi = true
      petlja()
    }
  }
  kontrole.addEventListener('start', prikazi)

  const sfera = (tackaKamere: THREE.Vector3) => new THREE.Spherical().setFromVector3(tackaKamere.clone().sub(cilj))
  /** Vodi kameru do položaja, najkraćim putem oko kuće. */
  async function idi(kraj: THREE.Spherical, trajanje: number) {
    const pocetak = sfera(kamera.position)
    const luk = Math.atan2(Math.sin(kraj.theta - pocetak.theta), Math.cos(kraj.theta - pocetak.theta))
    // zaostalo okretanje se troši prije nego što preuzmemo kameru
    kontrole.enableDamping = false
    kontrole.update()
    kontrole.enableDamping = !MIRNO
    kontrole.enabled = false
    const gotovo = await kreni(trajanje, (x) => {
      kamera.position
        .setFromSpherical(
          new THREE.Spherical(
            pocetak.radius + (kraj.radius - pocetak.radius) * x,
            pocetak.phi + (kraj.phi - pocetak.phi) * x,
            pocetak.theta + luk * x,
          ),
        )
        .add(cilj)
      kamera.lookAt(cilj)
    })
    kontrole.enabled = true
    return gotovo
  }

  async function vrati() {
    if (!prikazan) return
    if (!(await idi(sfera(oko), 750))) return
    prikazan = false
    naPrikaz(false)
    // model se vidi još toliko dok se fotografija pojavljuje preko njega
    setTimeout(() => {
      if (!prikazan) radi = false
    }, 550)
  }

  function velicina() {
    const w = pozornica.clientWidth
    const h = pozornica.clientHeight
    if (!w || !h) return
    const i = isjecak(w, h)
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    r.setSize(w, h, false)
    kamera.aspect = i.punaSirina / i.punaVisina
    kamera.setViewOffset(i.punaSirina, i.punaVisina, i.x, i.y, w, h)
    r.render(scena, kamera)
  }

  function oboji(novi: Izbori) {
    const novoMjesto = novi.mjesto
    izbori = novi
    materijali.oboji(novi)
    const s = svjetlo(novi.mjesto)
    sunce.intensity = s.sunce
    sunce.color.setRGB(...s.bojaSunca)
    for (const l of lampe) l.intensity = novi.mjesto === 'vece' ? 1.5 : 0
    scena.environmentIntensity = s.odsjaj
    nacrtaj()
    postaviOkolinu(novoMjesto)
  }

  platno.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    prekini()
    radi = false
    if (prikazan) {
      prikazan = false
      naPrikaz(false)
    }
  })
  platno.addEventListener('webglcontextrestored', () => {
    kamera.position.copy(oko)
    kamera.lookAt(cilj)
    napraviOdsjaj()
    r.shadowMap.needsUpdate = true
    nacrtaj()
  })

  // kuća i sunce miruju, pa se sjenka računa jednom, kad je sve u sceni
  r.shadowMap.autoUpdate = false
  r.shadowMap.needsUpdate = true
  oboji(pocetni)
  velicina()
  await r.compileAsync(scena, kamera)
  new ResizeObserver(velicina).observe(pozornica)

  return {
    oboji,
    vrati,
    /** Okreće kuću za zadati ugao: za tastaturu i za dugme. */
    async okreni(radijani: number) {
      prikazi()
      const kraj = sfera(kamera.position)
      kraj.theta += radijani
      await idi(kraj, 420)
    },
  }
}

export type Model = Awaited<ReturnType<typeof napraviModel>>
