// osnova Lipe: realistična maketa sa namještajem, sobe se biraju na njoj
import * as THREE from 'three'
import { OrbitControls } from '../proba/lib/OrbitControls.js'
import { SOBE, br } from './podaci.js'
import { maketa } from './maketa.js'
// kadar mirne osnove: kvadrat, blago nagnut od ulice; isti kadar koristi i slika koja se lijepi na maketu
const C = new THREE.Vector3(6.05, .2, -6.55), NAGIB = .42, DALJ = 31.6, FOV = 26
const mjesto = (n, a = 0) => new THREE.Vector3(Math.sin(a) * Math.sin(n), Math.cos(n), Math.cos(a) * Math.sin(n)).multiplyScalar(DALJ).add(C)
export const KADAR = () => { const k = new THREE.PerspectiveCamera(FOV, 1, 10, 60); k.position.copy(mjesto(NAGIB)); k.lookAt(C); return k }
export function svjetla(s, soba) {
  s.add(new THREE.HemisphereLight(0xffffff, soba ? 0xd8cfc2 : 0xc9cdd4, soba ? 3 : 2)); const su = new THREE.DirectionalLight(0xfff0dc, soba ? .6 : 2.4); su.position.set(-3.5, 14, -1); su.target.position.copy(C); su.castShadow = !soba; su.shadow.mapSize.set(2048, 2048); Object.assign(su.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); su.shadow.bias = -.0004; su.shadow.normalBias = .02; su.shadow.radius = 4; s.add(su, su.target)
}
const MIRNO = matchMedia('(prefers-reduced-motion: reduce)').matches
// gdje stoji natpis kad bi sredina sobe pala na važan komad namještaja: x, visina, -y
const OZNAKA = { 'Dnevna soba i trpeza': [4.6, .1, -7.5], 'Spavaća soba 3': [9.2, .3, -11.35], Hodnik: [7.6, .1, -9.2], Kuhinja: [3, .1, -5.2], Ulaz: [6.75, .1, -5.1], Trijem: [6.7, .1, -1.6], Terasa: [3.2, .3, -11.75] }
const H = 1.2, tan = Math.tan(FOV * Math.PI / 360)
const kratko = (o) => o.ime.replace('Spavaća soba', 'Soba').replace(' i trpeza', '')
// gdje je soba na slici makete, od 0 do 1
export function naSlici(o) {
  const k = KADAR(); k.updateMatrixWorld(); const v = new THREE.Vector3(); let [a, b, c, d] = [1, 1, 0, 0]
  for (const [x0, x1, y0, y1] of o.p) for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [0, .7]) { v.set(x, z, -y).project(k); const p = (v.x + 1) / 2, q = (1 - v.y) / 2; a = Math.min(a, p); c = Math.max(c, p); b = Math.min(b, q); d = Math.max(d, q) }
  return [a, b, c, d]
}
// mekana sjenka ispod makete, malo pomjerena od svjetla
function sjenka() {
  const c = document.createElement('canvas'), N = 512, m = N / 24; c.width = c.height = N; const g = c.getContext('2d'); g.shadowColor = 'rgb(32 48 84 / .34)'; g.shadowBlur = 26; g.shadowOffsetX = N * 2 + 9; g.shadowOffsetY = 5
  g.beginPath(); for (const [x0, x1, y0, y1] of [[1.4, 11.7, 3.6, 13.72], [0, 1.7, 5.8, 8.6], [5.55, 11.7, 0, 3.7]]) g.rect((x0 + 6) * m - N * 2, (12 - y1 + 7) * m, (x1 - x0) * m, (y1 - y0) * m); g.fill()
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
// Maketa: u mirnom položaju se vidi fotografija nalijepljena na oblik; pri naginjanju se oblik okreće ispod nje.
export async function osnova(el, naSobu) {
  const dir = '../zajednicko/slike/maketa.webp', mirna = new Image(); mirna.src = dir; mirna.alt = 'Osnova Lipe sa namještajem, pogled odozgo'; mirna.className = 'mirna'; el.prepend(mirna)
  const v = new THREE.Vector3(), k = KADAR(), pr = KADAR(); pr.updateMatrixWorld(); let q = 1, crtaj = () => oznake()
  const oz = SOBE.map((o) => { const b = document.createElement('button'), [x0, x1, y0, y1] = o.p[0]; b.type = 'button'; b.className = 'oznaka'; b.innerHTML = `<span>${kratko(o)}</span><b>${br(o.m2)} m²</b>`; b.setAttribute('aria-label', `${o.ime}, ${br(o.m2)} m²`); b.onclick = () => izaberi(o, true); el.append(b); return { b, t: new THREE.Vector3(...(OZNAKA[o.ime] ?? [(x0 + x1) / 2, .3, -(y0 + y1) / 2])) } })
  const oznake = () => { const w = el.clientWidth, h = el.clientHeight; for (const { b, t } of oz) { v.copy(t).project(k); b.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px)` } }
  // okrenuta osnova je šira, pa se kadar malo odmakne
  const sirina = () => { const a = Math.atan2(k.position.x - C.x, k.position.z - C.z); k.fov = 2 * Math.atan(tan * el.clientHeight / q * (1 + .28 * Math.abs(Math.sin(a)))) * 180 / Math.PI; k.updateProjectionMatrix(); k.updateMatrixWorld() }
  let vel = () => { const w = el.clientWidth, h = el.clientHeight; q = Math.min(h / .98, w / .92); mirna.style.width = mirna.style.height = `${q}px`; k.aspect = w / h; sirina(); crtaj() }
  const U = { foto: { value: null }, dub: { value: null }, pr: { value: new THREE.Matrix4().multiplyMatrices(pr.projectionMatrix, pr.matrixWorldInverse) }, ima: { value: 0 }, oko: { value: pr.position }, soba: { value: [0, 1, 2].map(() => new THREE.Vector4(99, 99, 99, 99)) }, tiho: { value: 0 } }
  let anim = 0, pusti = null
  const izaberi = (o, klik) => {
    oz.forEach(({ b }, i) => b.setAttribute('aria-pressed', SOBE[i] === o)); naSobu(o); if (!klik) return
    const cilj = pusti === o ? 0 : 1; pusti = cilj ? o : null      // drugi dodir na istu sobu vraća cijelu osnovu
    U.soba.value.forEach((r, i) => { const p = o.p[i]; p ? r.set(p[0] - .13, p[1] + .13, p[2] - .13, p[3] + .13) : r.set(99, 99, 99, 99) }); const od = U.tiho.value, t0 = performance.now(), n = ++anim, trk = MIRNO ? 1 : 260
    const korak = (t) => { if (n !== anim) return; const s = Math.min(1, Math.max(0, (t - t0) / trk)); U.tiho.value = od + (cilj - od) * (1 - (1 - s) ** 3); crtaj(); if (s < 1) requestAnimationFrame(korak) }; requestAnimationFrame(korak)
  }
  new ResizeObserver(() => vel()).observe(el); vel()
  // 3D se pravi tek kad se kupac približi osnovi; do tada, i ako grafika ne radi, stoji slika
  const kreni = async () => {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.domElement.setAttribute('aria-hidden', 'true')
    const s = new THREE.Scene(), [m, foto] = await Promise.all([maketa(H), new THREE.TextureLoader().loadAsync('../zajednicko/slike/maketa-tekstura.webp')]); s.add(m); svjetla(s); foto.anisotropy = 8; U.foto.value = foto
    const tlo = new THREE.Mesh(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sjenka(), transparent: true, depthWrite: false })); tlo.position.set(6, -.16, -7); s.add(tlo)
    const D = 2048, meta = new THREE.WebGLRenderTarget(D, D, { depthTexture: new THREE.DepthTexture(D, D, THREE.FloatType) }), staklo = m.getObjectByName('staklo'); staklo.visible = tlo.visible = false; r.setRenderTarget(meta); r.render(s, pr); r.setRenderTarget(null); staklo.visible = tlo.visible = true; U.dub.value = meta.depthTexture
    m.traverse((o) => { if (!o.isMesh) return; const st = o === staklo ? '1.' : 'vidi'; o.material.onBeforeCompile = (c) => {
      Object.assign(c.uniforms, U); c.vertexShader = c.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSv;').replace('#include <project_vertex>', '#include <project_vertex>\nvSv=(modelMatrix*vec4(transformed,1.)).xyz;')
      c.fragmentShader = c.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSv;uniform sampler2D foto,dub;uniform mat4 pr;uniform float ima,tiho;uniform vec4 soba[3];uniform vec3 oko;')
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          vec4 pq=pr*vec4(vSv,1.);vec3 pn=pq.xyz/pq.w*.5+.5;float vidi=0.;for(int i=0;i<4;i++){vec2 e=vec2(i<2?-.4:.4,(i==0||i==2)?-.4:.4)/${D}.;vidi+=step(pn.z-.0009,texture2D(dub,pn.xy+e).r)*.25;}
          vidi*=smoothstep(.03,.16,dot(normalize(cross(dFdx(vSv),dFdy(vSv))),normalize(oko-vSv)));
          gl_FragColor.rgb=mix(gl_FragColor.rgb,texture2D(foto,pn.xy).rgb,ima*${st});
          float un=0.;for(int i=0;i<3;i++){vec4 b=soba[i];un=max(un,step(b.x,vSv.x)*step(vSv.x,b.y)*step(b.z,-vSv.z)*step(-vSv.z,b.w));}
          float sv=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(sv),vec3(.93,.95,.97),.52),tiho*(1.-un));`)
    } })
    U.ima.value = 1; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; el.insertBefore(r.domElement, mirna.nextSibling)
    const kon = new OrbitControls(k, r.domElement); kon.target.copy(C); kon.enableZoom = kon.enablePan = false; kon.minPolarAngle = .16; kon.maxPolarAngle = .74; kon.minAzimuthAngle = -.44; kon.maxAzimuthAngle = .44; kon.rotateSpeed = .4; r.domElement.style.touchAction = 'pan-y'; kon.update()
    crtaj = () => { r.render(s, k); oznake() }; const v0 = vel; vel = () => { r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(el.clientWidth, el.clientHeight); v0() }; kon.addEventListener('change', () => { sirina(); crtaj() }); vel(); el.classList.add('ima3d')
    // dodir na samu sobu, ako nije bilo prevlačenja
    let dolje = null; const zrak = new THREE.Raycaster(), ravan = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.35)
    r.domElement.addEventListener('pointerdown', (e) => { dolje = [e.clientX, e.clientY] }); r.domElement.addEventListener('click', (e) => {
      if (!dolje || Math.hypot(e.clientX - dolje[0], e.clientY - dolje[1]) > 6) return; const b = r.domElement.getBoundingClientRect(); zrak.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), k)
      if (!zrak.ray.intersectPlane(ravan, v)) return; const o = SOBE.find((x) => x.p.some(([x0, x1, y0, y1]) => v.x > x0 && v.x < x1 && -v.z > y0 && -v.z < y1)); if (o) izaberi(o, true)
    })
    r.domElement.addEventListener('webglcontextlost', () => el.classList.remove('ima3d'))
  }
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); kreni().catch((g) => { console.error(g); el.classList.add('bez3d') }) } }, { rootMargin: '900px' }); io.observe(el)
  return izaberi
}
