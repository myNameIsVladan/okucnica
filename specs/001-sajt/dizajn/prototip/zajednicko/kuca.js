import * as THREE from 'three'
import { GLTFLoader } from '../proba/lib/GLTFLoader.js'
import { OrbitControls } from '../proba/lib/OrbitControls.js'
import { Sky } from '../proba/lib/Sky.js'

const K3 = { sunce: 1.78, boja: [1, .86, .68], amb: [1.58, 1.13, 1.02], odsjaj: .45, eks: 1 }      // izmjereno prema fotografiji: osunčana i sjenovita fasada
// Napravljeno iz proba/proba.js za pravce dizajna: isti crtež i 3D, bez dugmadi probe.
const B = new URL('../proba/', import.meta.url).href
const $ = (s) => document.querySelector(s), poz = $('#pozornica')
const MIRNO = matchMedia('(prefers-reduced-motion: reduce)').matches

// ---------- izbor ----------
// fasada, obloga, krov: množilac svjetla na fotografiji, zatim koliko prvobitne boje ostaje; a: boja u 3D modelu
const I = {
  mjesto: { naziv: 'Naselje', stavke: { ravnica: 'U ravnici', more: 'Uz more', planina: 'Na planini', vece: 'Uveče' } },
  fasada: { naziv: 'Fasada', stavke: {
    bijela: ['Bijela', '#ece7df', [1, 1, 1, 1], [.76, .715, .70]], pijesak: ['Pijesak', '#d9c7a6', [.80, .66, .49, 1], [.64, .52, .37]], siva: ['Siva', '#a3a4a6', [.47, .48, .49, 1], [.375, .375, .37]],
    terakota: ['Terakota', '#bd7f63', [.58, .29, .19, 1], [.47, .23, .145]], maslina: ['Maslina', '#8b8d72', [.36, .38, .27, 1], [.29, .30, .205]], grafit: ['Grafit', '#56575a', [.13, .135, .145, 1], [.105, .107, .11]] } },
  obloga: { naziv: 'Drvo', stavke: { hrast: ['Hrast', '#b98650', [1, 1, 1, 1], [1.76, 1.67, 1.11, 1]], orah: ['Orah', '#6b412a', [.36, .27, .23, .95], [.64, .45, .27, .95]], siva: ['Sivo drvo', '#8d8c89', [.62, .66, .70, .12], [1.02, 1.09, 1.15, .12]], crna: ['Crno drvo', '#3a3837', [.13, .13, .14, .25], [.22, .22, .235, .25]] } },
  krov: { naziv: 'Krov', stavke: { antracit: ['Antracit', '#3a3f47', [1, 1, 1, 1], [.037, .043, .056]], crvena: ['Crvena', '#a8553a', [8.2, 2.7, 1.55, 0], [.33, .10, .055]], smedja: ['Smeđa', '#6a5140', [3.1, 1.95, 1.35, 0], [.12, .072, .048]], siva: ['Siva', '#85888c', [3.6, 3.7, 3.9, 0], [.15, .155, .165]] } },
  stolarija: { naziv: 'Prozori i garaža', stavke: { antracit: ['Antracit', '#33363a', [0, 0, 0, 0], [.022, .024, .027]], bijela: ['Bijela', '#eceae5', [.60, .585, .56, 1], [.76, .75, .72]], orah: ['Orah', '#6e4a30', [.17, .082, .043, 1], [.15, .072, .038]] } },
}
const MJ = { ravnica: { y: .0352, s: 1 }, more: { y: .0393, s: 1.02 }, planina: { y: .0378, s: 1.05 }, vece: { y: .0124, s: .36 }, siva: { y: .0352, s: 1 } }
const st = { mjesto: 'ravnica', fasada: 'bijela', obloga: 'hrast', krov: 'antracit', stolarija: 'antracit', paket: 'kljuc', ...poz.dataset }
for (const [k, v] of new URLSearchParams(location.search)) if (I[k]?.stavke[v] || (k === 'paket' && ['siva', 'kljuc'].includes(v))) st[k] = v

// ---------- fotografija koja se boji uživo ----------
const W = 1672, H = 941, foto = $('#foto'), gl = foto.getContext('webgl', { alpha: false, antialias: false })
const VS = 'attribute vec2 p;varying vec2 u;uniform vec4 k;void main(){u=k.xy+(p*vec2(.5,-.5)+.5)*k.zw;gl_Position=vec4(p,0,1);}'
const FS = `precision highp float;varying vec2 u;uniform sampler2D A,B,mA,mB;uniform float t;uniform vec4 fa,ob,kr,so;uniform vec4 par;
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 sr(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 boji(sampler2D F,sampler2D M,vec2 y){vec3 I=lin(texture2D(F,u).rgb);vec3 m=texture2D(M,vec2(u.x,u.y*.5)).rgb;float s=texture2D(M,vec2(u.x,u.y*.5+.5)).r;float Y=dot(I,vec3(.2126,.7152,.0722));
 vec3 o=I+m.r*(mix(vec3(Y),I,fa.a)*fa.rgb-I)+m.g*(mix(vec3(Y),I,ob.a)*ob.rgb-I)+m.b*(mix(vec3(Y),I,kr.a)*kr.rgb-I);
 return o+s*so.a*(pow(clamp(Y/y.x,.05,12.),.38)*so.rgb*y.y-I);}
void main(){vec3 a=boji(A,mA,par.xy);if(t>0.)a=mix(a,boji(B,mB,par.zw),t);gl_FragColor=vec4(sr(a),1);}`
const sh = (v, s) => { const o = gl.createShader(v); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o }
let loc, teks = {}
function pokreni() {
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  loc = Object.fromEntries(['k', 'A', 'B', 'mA', 'mB', 't', 'fa', 'ob', 'kr', 'so', 'par'].map((n) => [n, gl.getUniformLocation(pr, n)])); ['A', 'mA', 'B', 'mB'].forEach((n, i) => gl.uniform1i(loc[n], i)); teks = {}
}
// ako pregledač izgubi grafiku: ostaje obična fotografija ispod, a boje se vrate kad se grafika vrati
const rez = $('#rezerva'), BEZ = !gl
const gubitak = () => { poz.classList.add('bezboja'); rez.src = `${B}slike/${st.mjesto}.webp` }
foto.addEventListener('webglcontextlost', (e) => { e.preventDefault(); anim++; gubitak() })
foto.addEventListener('webglcontextrestored', async () => { pokreni(); izMj = st.mjesto; uMj = null; tMj = 0; for (const k in sad) sad[k] = [...I[IME[k]].stavke[st[IME[k]]][2]]; await crtaj(); poz.classList.remove('bezboja') })
if (BEZ) gubitak(); else pokreni()
const slika = (u) => new Promise((d, g) => { const i = new Image(); i.onload = () => d(i); i.onerror = g; i.src = u })
async function mjesto(n) {
  if (BEZ || gl.isContextLost()) return []
  return teks[n] ??= Promise.all([slika(n === 'siva' ? `${B}../zajednicko/slike/faza-6-krov.webp` : `${B}slike/${n}.webp`), slika(`${B}slike/maska-${n === 'siva' ? 'ravnica' : n}.webp`)]).then((l) => l.map((i) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i)
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t }))
}
const sad = { fa: [1, 1, 1, 1], ob: [1, 1, 1, 1], kr: [1, 1, 1, 1], so: [0, 0, 0, 0] }, IME = { fa: 'fasada', ob: 'obloga', kr: 'krov', so: 'stolarija' }
for (const k in sad) sad[k] = [...I[IME[k]].stavke[st[IME[k]]][2]]
let izMj = st.mjesto, uMj = null, tMj = 0, kadar = [0, 0, 1, 1]
async function crtaj() {
  if (BEZ || gl.isContextLost()) return gubitak()
  const a = await mjesto(izMj), b = uMj ? await mjesto(uMj) : a
  ;[a[0], a[1], b[0], b[1]].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t) })
  gl.viewport(0, 0, foto.width, foto.height); gl.uniform4f(loc.k, ...kadar); gl.uniform1f(loc.t, tMj); for (const n in sad) gl.uniform4f(loc[n], ...sad[n])
  const p = MJ[izMj], q = MJ[uMj || izMj]; gl.uniform4f(loc.par, p.y, p.s, q.y, q.s); gl.drawArrays(gl.TRIANGLES, 0, 3)
}
const blago = (x) => x * x * (3 - 2 * x)
let anim = 0
function kreni(ms, korak) { return new Promise((d) => { const j = ++anim, t0 = performance.now(); const f = (n) => { if (j !== anim) return d(false); const x = MIRNO ? 1 : Math.min(1, (n - t0) / ms); korak(blago(x)); x < 1 ? requestAnimationFrame(f) : d(true) }; f(t0) }) }
async function primijeni(kat) {
  if (kat === 'mjesto') {
    const n = st.mjesto; await mjesto(n); if (uMj) { if (tMj > .5) izMj = uMj; uMj = null; tMj = 0 } if (n === izMj) return crtaj()
    Object.entries(IME).forEach(([k, v]) => { sad[k] = [...I[v].stavke[st[v]][2]] }); uMj = n
    if (await kreni(700, (x) => { tMj = x; crtaj() })) { izMj = n; uMj = null; tMj = 0; crtaj() }
  } else {
    if (uMj) { izMj = uMj; uMj = null; tMj = 0 }
    const od = structuredClone(sad), ka = Object.fromEntries(Object.entries(IME).map(([k, v]) => [k, I[v].stavke[st[v]][2]]))
    // kad se okviri vraćaju na prvobitne, ostaje boja a gubi se samo učešće
    if (!ka.so[3]) ka.so = [...od.so.slice(0, 3), 0]; else if (!od.so[3]) od.so = [...ka.so.slice(0, 3), 0]
    kreni(420, (x) => { for (const k in sad) sad[k] = od[k].map((v, i) => v + (ka[k][i] - v) * x); crtaj() })
  }
  oboji3d()
}

// ---------- 3D model u istom kadru ----------
const V = (x, y, z) => new THREE.Vector3(x, z, -y)                          // mjere iz modela: Z je gore
const OKO = V(-3.4, -16.8, 4.3), _C = V(6.15, 3.6, 2.05), CILJ = OKO.clone().add(_C.clone().sub(OKO).multiplyScalar(1.15)), FOV = 2 * Math.atan(18 / 34 * H / W) * 180 / Math.PI
let oko, r3, sc, kam, kon, mat = null, svj = { amb: { value: new THREE.Vector3(1, 1, 1) }, zas: { value: 1 } }
async function model() {
  r3 = new THREE.WebGLRenderer({ canvas: $('#model'), antialias: true, alpha: true, powerPreference: 'high-performance' })
  r3.shadowMap.enabled = true; r3.shadowMap.type = THREE.PCFSoftShadowMap; r3.toneMapping = THREE.LinearToneMapping
  sc = new THREE.Scene(); kam = new THREE.PerspectiveCamera(FOV, W / H, .5, 400); kam.position.copy(OKO); kam.lookAt(CILJ)
  const S = V(-.62, -.62, .60).normalize(), nebo = new Sky(); nebo.scale.setScalar(300); Object.assign(nebo.material.uniforms.turbidity, { value: 3 }); nebo.material.uniforms.rayleigh.value = 1.2; nebo.material.uniforms.mieCoefficient.value = .004; nebo.material.uniforms.mieDirectionalG.value = .8; nebo.material.uniforms.sunPosition.value.copy(S)
  const es = new THREE.Scene(); es.add(nebo); const tl = new THREE.Mesh(new THREE.CircleGeometry(280, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(.16, .17, .11) })); tl.rotation.x = -Math.PI / 2; tl.position.y = -2; es.add(tl)
  const okol = () => { const pm = new THREE.PMREMGenerator(r3); sc.environment = pm.fromScene(es, 0, .1, 600).texture; pm.dispose() }; okol()
  r3.domElement.addEventListener('webglcontextlost', () => { if (radi) $('#nazad').onclick() })
  r3.domElement.addEventListener('webglcontextrestored', () => setTimeout(() => { okol(); r3.render(sc, kam) }, 60))
  const su = new THREE.DirectionalLight(new THREE.Color(1, .93, .82), 4); su.position.copy(CILJ).addScaledVector(S, 40); su.target.position.copy(CILJ); su.castShadow = true; su.shadow.mapSize.set(2048, 2048); const c = su.shadow.camera; c.left = c.bottom = -15; c.right = c.top = 15; c.near = 10; c.far = 75; su.shadow.bias = -.0004; su.shadow.normalBias = .02; su.shadow.radius = 1.6; sc.add(su, su.target); svj.su = su
  const tx = async (u, sx) => { const t = await new THREE.TextureLoader().loadAsync(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(sx, sx); t.anisotropy = 8; return t }
  const [g, drvo, beton, trava] = await Promise.all([new GLTFLoader().loadAsync(B + 'model/lipa.glb'), tx(B + 'slike/t-obloga.jpg', .42), tx(B + 'slike/t-beton.jpg', .5), tx(B + 'slike/t-trava.jpg', 1)])
  drvo.rotation = Math.PI / 2
  const M = (o) => new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, vertexColors: true, ...o }), crna = new THREE.Color(.012, .012, .013)
  mat = { fasada: M({ roughness: .95 }), krov: M({ roughness: .62 }), obloga: M({ map: drvo, roughness: .72 }), alu: M({ roughness: .42 }), garaza: M({ roughness: .5 }), kamen: M({ color: new THREE.Color(.17, .17, .175) }), beton: M({ map: beton, color: new THREE.Color(1.5, 1.45, 1.38) }), tlo: M({ map: trava, transparent: true, roughness: 1 }),
    lim: M({ color: new THREE.Color(.028, .03, .034), roughness: .45 }), crna: M({ color: crna, roughness: .5 }), sljunak: M({ color: new THREE.Color(.24, .24, .24) }), zid: M({ color: new THREE.Color(.5, .47, .42) }), zavjesa: M({ color: new THREE.Color(.8, .77, .7), side: 2 }), sijalica: new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.1, 1.2) }),
    staklo: new THREE.MeshPhysicalMaterial({ color: new THREE.Color(.03, .04, .045), roughness: .03, metalness: 0, transparent: true, opacity: .42, envMapIntensity: 1.1, specularIntensity: 1, ior: 1.7 }) }
  // meko svjetlo neba i odbijeno svjetlo su upisani u model (rgb), a ton komada u četvrti kanal
  for (const [n, m] of Object.entries(mat)) if (m.vertexColors) m.customProgramCacheKey = () => n, m.onBeforeCompile = (s) => {
    s.uniforms.amb = svj.amb; if (n === 'obloga') s.uniforms.zas = svj.zas
    s.fragmentShader = `uniform vec3 amb;${n === 'obloga' ? 'uniform float zas;' : ''}${n === 'tlo' ? 'varying vec2 vP;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float sm(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}' : ''}\n` + s.fragmentShader
      .replace('#include <map_fragment>', n === 'obloga' ? '#include <map_fragment>\n vec3 q=diffuseColor.rgb/max(diffuse,vec3(.001));diffuseColor.rgb=mix(vec3(dot(q,vec3(.2126,.7152,.0722))),q,zas)*diffuse;' : '#include <map_fragment>')
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor.a;' + (n === 'tlo' ? 'diffuseColor.a=smoothstep(22.,12.,length(vP-vec2(6.,-5.5)));float g1=sm(vP*.55)*.6+sm(vP*1.7+7.)*.4,g2=sm(vP*.28+19.);diffuseColor.rgb*=mix(vec3(.74,.80,.78),vec3(1.24,1.18,1.2),g1);diffuseColor.rgb*=mix(vec3(1.),vec3(1.25,1.04,1.1),smoothstep(.66,.95,g2)*.5);' : ''))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n vec3 am=vColor.rgb*2.6*amb;reflectedLight.indirectDiffuse=am*material.diffuseColor;reflectedLight.indirectSpecular*=clamp(dot(am,vec3(.33))*2.2,0.,1.);')
    if (n === 'tlo') s.vertexShader = 'varying vec2 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP=position.xz;')
  }
  mat.streha = mat.fasada; mat.plafon = mat.fasada; mat.namj = mat.tamno = mat.zid
  g.scene.traverse((o) => { if (!o.isMesh) return; const n = o.material.name; o.material = mat[n] || mat.zid; o.castShadow = !['staklo', 'sijalica'].includes(n); o.receiveShadow = n !== 'staklo'; if (n === 'staklo') o.renderOrder = 2 }); sc.add(g.scene)
  // travnjak je u modelu; prilaz i staza u istim mjerama kao na slici, a svjetlo uzimaju od najbliže tačke travnjaka
  const tlo = g.scene.getObjectByName('tlo'), tp = tlo.geometry.attributes.position, tc = tlo.geometry.attributes.color, uv = new Float32Array(tp.count * 2); for (let i = 0; i < tp.count; i++) { uv[2 * i] = tp.getX(i) / 2.1; uv[2 * i + 1] = tp.getZ(i) / 2.1 } tlo.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); trava.repeat.set(1, 1); tlo.castShadow = false
  const pl = M({ map: beton }); pl.onBeforeCompile = mat.beton.onBeforeCompile; pl.customProgramCacheKey = mat.beton.customProgramCacheKey; mat.prilaz = pl
  const ploca = (x0, x1, y0, y1) => { const G = new THREE.BoxGeometry(x1 - x0, .06, y1 - y0, Math.ceil((x1 - x0) / .5), 1, Math.ceil((y1 - y0) / .5)), c = V((x0 + x1) / 2, (y0 + y1) / 2, .004); G.translate(c.x, c.y, c.z); const p = G.attributes.position, b = new Float32Array(p.count * 4), u = G.attributes.uv; for (let i = 0; i < p.count; i++) { let n = 0, d = 1e9; for (let k = 0; k < tp.count; k++) { const e = (tp.getX(k) - p.getX(i)) ** 2 + (tp.getZ(k) - p.getZ(i)) ** 2; if (e < d) { d = e; n = k } } b.set([tc.getX(n), tc.getY(n), tc.getZ(n), 1], i * 4); u.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4) } G.setAttribute('color', new THREE.BufferAttribute(b, 4)); const m = new THREE.Mesh(G, pl); m.receiveShadow = true; m.renderOrder = 1; sc.add(m) }
  ploca(7.95, 11.6, -7, .05); ploca(5.56, 7.95, -1.6, 0); for (let i = 0; i < 5; i++) ploca(5.95, 7.35, -2.6 - i * .95, -1.9 - i * .95)
  // zidne lampe, pale se samo uveče
  svj.lampe = [[1.82, 3.2], [8.02, -.4], [11.45, -.4], [.21, 5.4], [7.35, 2.6], [7.35, .9]].map(([x, y]) => { const l = new THREE.PointLight(new THREE.Color(1, .66, .34), 1.5, 5, 1.8); l.position.copy(V(x, y, 2.05)); l.visible = false; sc.add(l); return l })
  oko = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 70 * Math.PI * 941 / 1672, 96, 1, true), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, depthWrite: false, color: 0xffffff })); oko.position.set(6, 4.3, -6); oko.renderOrder = -1; oko.visible = false; sc.add(oko)
  kon = new OrbitControls(kam, r3.domElement); kon.target.copy(CILJ); kon.update(); kon.enableDamping = !MIRNO; kon.dampingFactor = .07; kon.enablePan = false; kon.enableZoom = false; kon.minPolarAngle = .75; kon.maxPolarAngle = 1.5; kon.rotateSpeed = .55; kon.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }
  r3.domElement.style.touchAction = 'pan-y'; kon.addEventListener('start', u3d); oboji3d(); velicina()
}
const oks = {}
async function okolina(n) {
  if (!oko) return; try { const t = await (oks[n] ??= new THREE.TextureLoader().loadAsync(`${B}slike/okolina-${n}.webp`).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t }))
    if (st.mjesto !== n) return; oko.material.map = t; oko.position.y = { vece: -3, planina: 2.2 }[n] ?? 4.3; oko.material.needsUpdate = true; oko.visible = true; if (!radi) r3.render(sc, kam) } catch { oko.visible = false }
}
let radi = false, vraca = false
function u3d() { vraca = false; poz.classList.add('u3d'); $('#nazad').hidden = false; if (!radi) { radi = true; petlja() } }
function petlja() { if (!radi) return; if (!vraca) kon.update(); r3.render(sc, kam); requestAnimationFrame(petlja) }
$('#nazad').onclick = () => {
  kon.enableDamping = false; kon.update(); kon.enableDamping = !MIRNO      // bez zaostalog okretanja
  vraca = true; const s0 = new THREE.Spherical().setFromVector3(kam.position.clone().sub(CILJ)), s1 = new THREE.Spherical().setFromVector3(OKO.clone().sub(CILJ)); s1.theta = s0.theta + Math.atan2(Math.sin(s1.theta - s0.theta), Math.cos(s1.theta - s0.theta)); const t0 = performance.now(), T = MIRNO ? 1 : 750
  const f = (n) => { if (!vraca) return; const x = blago(Math.min(1, (n - t0) / T)); kam.position.setFromSpherical(new THREE.Spherical(s0.radius + (s1.radius - s0.radius) * x, s0.phi + (s1.phi - s0.phi) * x, s0.theta + (s1.theta - s0.theta) * x)).add(CILJ); kam.lookAt(CILJ); if (x < 1) return requestAnimationFrame(f); poz.classList.remove('u3d'); $('#nazad').hidden = true; setTimeout(() => { if (vraca) { radi = false; vraca = false; kon.update() } }, 550) }
  requestAnimationFrame(f)
}
function oboji3d() {
  if (!mat) return; const b = (k) => I[k].stavke[st[k]][3], P = (m, c) => m.color.setRGB(c[0], c[1], c[2])
  P(mat.fasada, b('fasada')); P(mat.krov, b('krov')); P(mat.alu, b('stolarija')); P(mat.garaza, b('stolarija').map((c) => c * 1.2)); P(mat.obloga, b('obloga')); svj.zas.value = b('obloga')[3]; P(mat.prilaz, [1.77, 1.53, 1.5]); P(mat.tlo, [.50, .53, .078])
  const v = st.mjesto === 'vece'; svj.su.intensity = v ? .12 : K3.sunce; svj.su.color.setRGB(...(v ? [.6, .7, 1] : K3.boja)); svj.amb.value.set(...(v ? [.34, .315, .37] : K3.amb)); svj.lampe.forEach((l) => { l.visible = v }); mat.sijalica.color.setRGB(...(v ? [3, 2.1, 1.2] : [.5, .48, .44]))
  mat.zavjesa.emissive.setRGB(...(v ? [.62, .36, .15] : [0, 0, 0])); mat.zid.emissive.setRGB(...(v ? [.40, .22, .09] : [0, 0, 0])); mat.staklo.emissive.setRGB(...(v ? [.16, .085, .03] : [0, 0, 0])); mat.staklo.opacity = v ? .22 : .42; for (const m of Object.values(mat)) if (m.vertexColors) m.needsUpdate = st.uvece !== v; st.uvece = v
 ; sc.environmentIntensity = v ? .2 : K3.odsjaj; r3.toneMappingExposure = K3.eks; if (!radi) r3.render(sc, kam)
  okolina(st.mjesto)
}

// ---------- kadar: slika i model se isijecaju na isti način ----------
function velicina() {
  const w = poz.clientWidth, h = poz.clientHeight, d = Math.min(devicePixelRatio, 2), s = Math.max(w / W, h / H), fw = W * s, fh = H * s, x = (fw - w) * (w < 760 ? .50 : .5), y = Math.max(0, Math.min(fh - h, .74 * fh - h))
  foto.width = w * d; foto.height = h * d; kadar = [x / fw, y / fh, w / fw, h / fh]; crtaj()
  if (kon) { r3.setPixelRatio(Math.min(d, 1.5)); r3.setSize(w, h, false); kam.aspect = fw / fh; kam.setViewOffset(fw, fh, x, y, w, h); r3.render(sc, kam) }
}
new ResizeObserver(velicina).observe(poz)


// ---------- veza sa stranicom ----------
const javi = () => document.dispatchEvent(new CustomEvent('kuca', { detail: st }))
function postavi(k, v) { st[k] = v; if (k !== 'paket') primijeni(k); const p = new URLSearchParams(location.search); p.set(k, v); history.replaceState(null, '', '?' + p + location.hash); javi() }
// primjer cijena: osnovni paket i doplate
const PAKET = { kljuc: ['Ključ u ruke', 78000], siva: ['Siva faza', 54000] }, DOPLATA = { fasada: { grafit: 400 }, obloga: { orah: 900, siva: 600, crna: 700 }, stolarija: { orah: 1400 } }
const eur = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.') + ' €'
function cijena(paket = st.paket) {
  const s = []; for (const [k, d] of Object.entries(DOPLATA)) { if (paket === 'siva' && k !== 'stolarija') continue; const n = d[st[k]]; if (n) s.push([`${I[k].naziv}: ${I[k].stavke[st[k]][0].toLowerCase()}`, n]) }
  return { osnova: PAKET[paket], stavke: s, ukupno: PAKET[paket][1] + s.reduce((a, x) => a + x[1], 0) }
}
function grupa(k, el, crtez) {
  const dug = Object.entries(I[k].stavke).map(([s, v]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = s; crtez(b, v); b.onclick = () => postavi(k, s); el.append(b); return b })
  const osv = () => dug.forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === st[k])); document.addEventListener('kuca', osv); osv()
}
const sazetak = () => `Kuća Lipa, 130 m²\nNaselje: ${I.mjesto.stavke[st.mjesto]}\n${['fasada', 'obloga', 'krov', 'stolarija'].map((k) => `${I[k].naziv}: ${I[k].stavke[st[k]][0]}`).join('\n')}\nPaket: ${PAKET[st.paket][0]}\nOkvirna cijena (primjer): ${eur(cijena().ukupno)}`
export { st, I, PAKET, DOPLATA, postavi, cijena, eur, grupa, sazetak, javi }
// fotografija cijele kuće u izabranim bojama, za sažetak upita
// 'siva' je kuća pod krovom na istom placu: na njoj se boji samo krov
export async function fotografija(mj = st.mjesto) {
  if (BEZ || gl.isContextLost()) return ''
  anim++; await Promise.all([mjesto(mj), mjesto(st.mjesto)]); izMj = mj; uMj = null; tMj = 0; for (const k in sad) sad[k] = mj === 'siva' && k !== 'kr' ? (k === 'so' ? [0, 0, 0, 0] : [1, 1, 1, 1]) : [...I[IME[k]].stavke[st[IME[k]]][2]]
  foto.width = 1200; foto.height = 675; kadar = [0, 0, 1, 1]; await crtaj(); const u = foto.toDataURL('image/jpeg', .86); izMj = st.mjesto; for (const k in sad) sad[k] = [...I[IME[k]].stavke[st[IME[k]]][2]]; velicina(); return u
}
export function kreniSve() {
  if (st.mjesto !== 'ravnica') rez.src = `${B}slike/${st.mjesto}.webp`
  javi(); crtaj().then(() => { poz.classList.add('spremna'); return model() }).then(() => { document.body.classList.add('ima3d'); ['ravnica', 'more', 'planina', 'vece'].forEach(mjesto) }).catch((e) => { console.error(e); document.body.classList.add('nema3d') })
  const kop = $('#kopiraj'); if (kop) kop.onclick = async () => { const t = kop.textContent; try { await navigator.clipboard.writeText(sazetak()); kop.textContent = 'Kopirano' } catch { kop.textContent = 'Kopiranje nije uspjelo' } setTimeout(() => { kop.textContent = t }, 1800) }
}
