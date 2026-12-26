import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RASPOREDI } from '../podaci/makete'
import type { Prostorija, PunaKuca } from '../podaci/tipovi'
import { NAJVISE, sirenje } from '../racun/pogled'
import { animator } from './kretanje'
import { napraviMaketu } from './maketa'

const TACAKA = 2048
/** Najviše pravougaonika od kojih je sastavljena jedna soba. */
const DIJELOVA = 6

interface Dijelovi {
  okvir: HTMLElement
  /** Slika makete; platno se stavlja odmah iza nje, a njena širina je mjera kvadrata. */
  slika: HTMLImageElement
  naPomak: (okret: number, nagib: number) => void
  naSobu: (soba: Prostorija) => void
  naGubitak: () => void
}

/** Sredina kuće i stranica kvadrata tla u koji staje i njena sjenka. */
function podloga(ploca: [number, number, number, number][]) {
  const [x0, x1] = [Math.min(...ploca.map((p) => p[0])), Math.max(...ploca.map((p) => p[1]))]
  const [y0, y1] = [Math.min(...ploca.map((p) => p[2])), Math.max(...ploca.map((p) => p[3]))]
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, strana: Math.max(24, x1 - x0 + 8, y1 - y0 + 8) }
}

/** Mekana sjenka ispod kuće, malo pomjerena od svjetla. */
function sjenka(ploca: [number, number, number, number][], tlo: ReturnType<typeof podloga>) {
  const c = document.createElement('canvas')
  const n = 512
  const m = n / tlo.strana
  c.width = c.height = n
  const g = c.getContext('2d') as CanvasRenderingContext2D
  g.shadowColor = 'rgb(32 48 84 / .34)'
  g.shadowBlur = 26
  // sam oblik je van platna, vidi se samo njegova sjenka
  g.shadowOffsetX = n * 2 + 9
  g.shadowOffsetY = 5
  g.beginPath()
  for (const [x0, x1, y0, y1] of ploca)
    g.rect((x0 - tlo.x) * m + n / 2 - n * 2, (tlo.y - y1) * m + n / 2, (x1 - x0) * m, (y1 - y0) * m)
  g.fill()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function svjetla(scena: THREE.Scene, sredina: THREE.Vector3, domet: number) {
  const sunce = new THREE.DirectionalLight(0xfff0dc, 2.4)
  sunce.position.set(sredina.x - 9.5, 14, sredina.z + 5.5)
  sunce.target.position.copy(sredina)
  sunce.castShadow = true
  sunce.shadow.mapSize.set(TACAKA, TACAKA)
  Object.assign(sunce.shadow.camera, { left: -domet, right: domet, top: domet, bottom: -domet, near: 1, far: 45 })
  sunce.shadow.bias = -0.0004
  sunce.shadow.normalBias = 0.02
  sunce.shadow.radius = 4
  scena.add(new THREE.HemisphereLight(0xffffff, 0xc9cdd4, 2), sunce, sunce.target)
}

/** Maketa koja se naginje. U mirnom položaju se vidi fotografija nalijepljena na oblik, pa izgleda isto kao slika. */
export async function napraviOsnovu(d: Dijelovi, kuca: PunaKuca) {
  const { okvir, slika } = d
  const o = kuca.osnova
  const put = `/media/${kuca.oznaka}/osnova`
  const sredina = new THREE.Vector3(o.sredina[0], o.sredina[2], -o.sredina[1])
  const tan = Math.tan((o.ugao * Math.PI) / 360)
  const novaKamera = () => {
    const k = new THREE.PerspectiveCamera(o.ugao, 1, 10, 60)
    k.position.setFromSphericalCoords(o.daljina, o.nagib, 0).add(sredina)
    k.lookAt(sredina)
    k.updateMatrixWorld()
    return k
  }
  const kamera = novaKamera()
  const snimak = novaKamera()

  const raspored = await RASPOREDI[kuca.oznaka]()
  const [maketa, foto] = await Promise.all([
    napraviMaketu(raspored, kuca.prostorije),
    new THREE.TextureLoader().loadAsync(`${put}/maketa-tekstura.webp`),
  ])
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  r.shadowMap.enabled = true
  r.shadowMap.type = THREE.PCFSoftShadowMap
  const platno = r.domElement
  platno.setAttribute('aria-hidden', 'true')
  const scena = new THREE.Scene()
  scena.add(maketa)
  const mjera = podloga(raspored.ploca)
  svjetla(scena, sredina, mjera.strana / 2)
  foto.anisotropy = 8
  const tlo = new THREE.Mesh(
    new THREE.PlaneGeometry(mjera.strana, mjera.strana).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: sjenka(raspored.ploca, mjera), transparent: true, depthWrite: false }),
  )
  tlo.position.set(mjera.x, -0.16, -mjera.y)
  scena.add(tlo)

  // dubina iz položaja fotografije: kaže koji dijelovi makete se na njoj vide
  const dubina = new THREE.WebGLRenderTarget(TACAKA, TACAKA, {
    depthTexture: new THREE.DepthTexture(TACAKA, TACAKA, THREE.FloatType),
  })
  const staklo = maketa.getObjectByName('staklo')
  const providno = [tlo, ...(staklo ? [staklo] : [])]
  const izmjeriDubinu = () => {
    for (const p of providno) p.visible = false
    r.setRenderTarget(dubina)
    r.render(scena, snimak)
    r.setRenderTarget(null)
    for (const p of providno) p.visible = true
  }
  const NIGDJE = 99
  const u = {
    foto: { value: foto },
    dubina: { value: null as THREE.Texture | null },
    izFoto: { value: new THREE.Matrix4().multiplyMatrices(snimak.projectionMatrix, snimak.matrixWorldInverse) },
    oko: { value: snimak.position },
    soba: { value: Array.from({ length: DIJELOVA }, () => new THREE.Vector4(NIGDJE, NIGDJE, NIGDJE, NIGDJE)) },
    tiho: { value: 0 },
    // isti razmak u metrima i kad je kamera dalje
    prag: { value: 0.0009 * (31.6 / o.daljina) ** 2 },
  }
  izmjeriDubinu()
  u.dubina.value = dubina.depthTexture
  maketa.traverse((e) => {
    if (!(e instanceof THREE.Mesh)) return
    const udio = e === staklo ? '1.' : 'vidi'
    ;(e.material as THREE.Material).onBeforeCompile = (c) => {
      Object.assign(c.uniforms, u)
      c.vertexShader = c.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vMjesto;')
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvMjesto=(modelMatrix*vec4(transformed,1.)).xyz;',
        )
      c.fragmentShader = c.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vMjesto;
          uniform sampler2D foto, dubina;
          uniform mat4 izFoto;
          uniform vec4 soba[${DIJELOVA}];
          uniform vec3 oko;
          uniform float tiho, prag;`,
        )
        .replace(
          '#include <dithering_fragment>',
          `#include <dithering_fragment>
          vec4 naFoto = izFoto * vec4(vMjesto, 1.);
          vec3 n = naFoto.xyz / naFoto.w * .5 + .5;
          float vidi = 0.;
          for (int i = 0; i < 4; i++) {
            vec2 e = vec2(i < 2 ? -.4 : .4, (i == 0 || i == 2) ? -.4 : .4) / ${TACAKA}.;
            vidi += step(n.z - prag, texture2D(dubina, n.xy + e).r) * .25;
          }
          vidi *= smoothstep(.03, .16, dot(normalize(cross(dFdx(vMjesto), dFdy(vMjesto))), normalize(oko - vMjesto)));
          gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(foto, n.xy).rgb, ${udio});
          float unutra = 0.;
          for (int i = 0; i < ${DIJELOVA}; i++) {
            vec4 b = soba[i];
            unutra = max(unutra, step(b.x, vMjesto.x) * step(vMjesto.x, b.y) * step(b.z, -vMjesto.z) * step(-vMjesto.z, b.w));
          }
          float svjetlina = dot(gl_FragColor.rgb, vec3(.3, .59, .11));
          vec3 blijedo = mix(vec3(svjetlina), vec3(.93, .95, .97), .52);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, blijedo, tiho * (1. - unutra));`,
        )
    }
  })
  r.shadowMap.autoUpdate = false
  r.shadowMap.needsUpdate = true

  const kontrole = new OrbitControls(kamera, platno)
  kontrole.target.copy(sredina)
  kontrole.enableZoom = kontrole.enablePan = false
  ;[kontrole.minPolarAngle, kontrole.maxPolarAngle] = NAJVISE.nagib
  kontrole.minAzimuthAngle = -NAJVISE.okret
  kontrole.maxAzimuthAngle = NAJVISE.okret
  kontrole.rotateSpeed = 0.4
  kontrole.update()
  platno.style.touchAction = 'pan-y'

  const nacrtaj = () => {
    const okret = kontrole.getAzimuthalAngle()
    kamera.fov = (2 * Math.atan(((tan * okvir.clientHeight) / slika.clientWidth) * sirenje(okret)) * 180) / Math.PI
    kamera.updateProjectionMatrix()
    r.render(scena, kamera)
    d.naPomak(okret, kontrole.getPolarAngle())
  }
  const velicina = () => {
    if (!okvir.clientWidth || !okvir.clientHeight) return
    r.setPixelRatio(Math.min(devicePixelRatio, 2))
    r.setSize(okvir.clientWidth, okvir.clientHeight)
    kamera.aspect = okvir.clientWidth / okvir.clientHeight
    nacrtaj()
  }
  kontrole.addEventListener('change', nacrtaj)
  slika.after(platno)
  velicina()
  new ResizeObserver(velicina).observe(okvir)

  // dodir na samu sobu, ako nije bilo prevlačenja
  let dolje: [number, number] | null = null
  const zrak = new THREE.Raycaster()
  const ravan = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.35)
  const v = new THREE.Vector3()
  platno.addEventListener('pointerdown', (e) => {
    dolje = [e.clientX, e.clientY]
  })
  platno.addEventListener('click', (e) => {
    if (!dolje || Math.hypot(e.clientX - dolje[0], e.clientY - dolje[1]) > 6) return
    const b = platno.getBoundingClientRect()
    zrak.setFromCamera(
      new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2),
      kamera,
    )
    if (!zrak.ray.intersectPlane(ravan, v)) return
    const soba = kuca.prostorije.find((s) =>
      s.dijelovi.some(([x0, x1, y0, y1]) => v.x > x0 && v.x < x1 && -v.z > y0 && -v.z < y1),
    )
    if (soba) d.naSobu(soba)
  })
  platno.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    d.naGubitak()
  })

  const { kreni } = animator()
  return {
    /** Ostatak kuće izblijedi oko izabrane sobe; bez sobe se vidi cijela osnova. */
    istakni(soba: Prostorija | null) {
      if (soba)
        for (const [i, p] of u.soba.value.entries()) {
          const [x0, x1, y0, y1] = soba.dijelovi[i] ?? [NIGDJE, NIGDJE, NIGDJE, NIGDJE]
          p.set(x0 - 0.13, x1 + 0.13, y0 - 0.13, y1 + 0.13)
        }
      const od = u.tiho.value
      const cilj = soba ? 1 : 0
      kreni(260, (x) => {
        u.tiho.value = od + (cilj - od) * x
        nacrtaj()
      })
    },
  }
}
