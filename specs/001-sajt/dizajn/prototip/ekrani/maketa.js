// Maketa Lipe: zidovi iz modela kuće, podovi i probni namještaj. Mjere su u metrima; x ide desno, y od ulice ka dvorištu.
// Kuhinja, trpeza i dnevna stoje isto kao u modelu po kojem su pravljene slike enterijera (blender/lipa.py).
import * as THREE from 'three'
import { mergeGeometries } from '../proba/lib/BufferGeometryUtils.js'
import { SOBE } from './podaci.js'
// [osa, od, do, lice0, lice1, [[otvor od, do, vrsta]]]  vrsta: p staklo od poda, w prozor sa parapetom (visina od, do), u ulazna, g garažna, bez oznake sobna vrata ili prolaz
const Z = [
  ['x', 1.4, 7.75, 3.6, 3.85, [[2.35, 4.95, 'w', .95, 2.1], [6, 7.45, 'u']]], ['x', 7.75, 11.7, 0, .25, [[8.3, 11.2, 'g']]], ['y', .25, 3.85, 7.75, 7.95], ['y', .25, 13.47, 11.45, 11.7, [[1.2, 1.8, 'w', 1.45, 2.25], [6.6, 8, 'w', .85, 2.25], [10.35, 10.95, 'w', 1.45, 2.25], [12, 13.4, 'w', .85, 2.25]]], ['x', 5.1, 11.7, 13.47, 13.72, [[6.15, 7.65, 'w', .85, 2.25], [9.05, 10.85, 'w', .85, 2.25]]], ['y', 11.2, 13.47, 5.1, 5.35, [[11.75, 13.15, 'p']]], ['x', 1.4, 5.35, 10.95, 11.2, [[1.75, 4.85, 'p']]],
  ['y', 8.6, 10.95, 1.4, 1.65], ['y', 3.85, 5.8, 1.4, 1.65], ['x', 0, 1.65, 5.8, 6.05, [[.42, 1.1, 'p']]], ['x', 0, 1.65, 8.35, 8.6, [[.42, 1.1, 'p']]], ['y', 6.05, 8.35, 0, .25, [[6.15, 8.25, 'p']]],
  ['y', 3.85, 5.95, 4.28, 4.4], ['y', 3.85, 5.95, 5.72, 5.84, [[4.7, 5.5]]], ['x', 4.28, 7.87, 5.95, 6.07, [[6.25, 7.4]]], ['y', 3.85, 8.3, 7.75, 7.87, [[7.25, 8.15]]], ['x', 7.75, 11.45, 5.05, 5.17], ['x', 7.75, 11.45, 8.3, 8.42], ['y', 8.55, 11.07, 6.35, 6.47], ['x', 5.35, 6.35, 10.95, 11.07], ['x', 6.35, 9.72, 9.95, 10.07, [[6.95, 7.85], [8.35, 9.25]]], ['y', 8.42, 11.12, 9.6, 9.72, [[8.7, 9.5]]], ['y', 10.07, 13.47, 8.2, 8.32], ['x', 9.6, 11.45, 11, 11.12],
]
const BOJE = { zid: '#f3f0ea', rez: '#2a313b', hrast: '#b98a58', front: '#e4ddd1', ploca: '#5b5752', lan: '#cfc3b0', jastuk: '#e9e2d6', posteljina: '#f4f1ea', prekrivac: '#a9b09a', rdja: '#a8502f', tepih: '#e6dfd2', crno: '#26282b', keramika: '#fafaf8', biljka: '#5d7446', biljka2: '#7b8f5b', saksija: '#cfc8bd', auto: '#7f8b97', autostaklo: '#20262d', guma: '#1c1d1f', plavo: '#7e93ad', garaza: '#363b42', metal: '#b9bdc2', voda: '#dfe9ec' }
const PODOVI = { parket: 2, plocice: 1.6, kamen: 1.8, beton: 3 }
const POD = { Ulaz: 'plocice', Kuhinja: 'plocice', Kupatilo: 'plocice', Toalet: 'plocice', Garaža: 'beton', Terasa: 'kamen', Trijem: 'kamen' }

export async function maketa(H = 1.2) {
  const g = new THREE.Group(), gomile = {}, mat = {}; let vrh = H      // sve se siječe na visini zidova, osim auta
  const u = (b, o) => { (gomile[b] ??= []).push(o.index ? o.toNonIndexed() : o) }
  // kvadar; r zaobljuje uglove odozgo, s zaobljuje i gornju ivicu
  const k = (b, x0, x1, y0, y1, z0, z1, r = 0, s = 0) => {
    if (z0 >= vrh || x1 <= x0 || y1 <= y0) return; z1 = Math.min(z1, vrh); let o
    if (!r) { o = new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0).translate((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2) } else {
      s = Math.min(s, (z1 - z0) / 2.05, r * .95); const w = (x1 - x0) / 2 - s, h = (y1 - y0) / 2 - s, q = Math.max(.001, Math.min(r - s, w, h)), S = new THREE.Shape()
      S.moveTo(-w + q, -h).lineTo(w - q, -h).absarc(w - q, -h + q, q, -Math.PI / 2, 0).lineTo(w, h - q).absarc(w - q, h - q, q, 0, Math.PI / 2).lineTo(-w + q, h).absarc(-w + q, h - q, q, Math.PI / 2, Math.PI).lineTo(-w, -h + q).absarc(-w + q, -h + q, q, Math.PI, Math.PI * 1.5)
      o = new THREE.ExtrudeGeometry(S, { depth: z1 - z0 - 2 * s, bevelEnabled: s > 0, bevelSize: s, bevelThickness: s, bevelSegments: 4, curveSegments: 7 }).translate(0, 0, s).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, z0, -(y0 + y1) / 2)
    }
    u(b, o)
  }
  const v = (b, x, y, r, z0, z1, r1 = r) => { if (z0 < H) u(b, new THREE.CylinderGeometry(r1, r, Math.min(z1, H) - z0, 36).translate(x, (z0 + Math.min(z1, H)) / 2, -y)) }
  const list = (x, y, z, R, n, kl) => { let sj = kl * 7.3; const rnd = () => (sj = (sj * 16807 + 11) % 2147483647, (sj % 1000) / 1000); for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * R, r = .05 + rnd() * .07; u(rnd() > .45 ? 'biljka' : 'biljka2', new THREE.IcosahedronGeometry(r, 0).scale(1, .55, 1).rotateY(a).translate(x + Math.cos(a) * d, z + (1 - d / R) * .3 + rnd() * .1, -(y + Math.sin(a) * d))) } }
  const biljka = (x, y, R = .3, z = .34, kl = 1) => { v('saksija', x, y, .14, 0, z, .18); list(x, y, z + .1, R, 46, kl) }
  const stolica = (x, y, dx, dy, b = 'lan') => { k(b, x - .23, x + .23, y - .23, y + .23, .4, .48, .07, .03); k(b, x + (dx > 0 ? .17 : -.23), x + (dx < 0 ? -.17 : .23), y + (dy > 0 ? .17 : -.23), y + (dy < 0 ? -.17 : .23), .48, .82, .03, .015); for (const a of [-.19, .19]) for (const c of [-.19, .19]) v('crno', x + a, y + c, .012, 0, .4) }
  // krevet: gl je strana uzglavlja ('d' desno, 'g' gore), prostor je [x0,x1,y0,y1]
  const krevet = (gl, x0, x1, y0, y1, pr = 'prekrivac', jast = 2) => {
    k('hrast', x0, x1, y0, y1, .06, .26, .05, .01); k('posteljina', x0 + .04, x1 - .04, y0 + .04, y1 - .04, .26, .5, .09, .06)
    if (gl === 'd') { k('lan', x1 - .02, x1 + .06, y0 - .04, y1 + .04, .05, 1.05, .03, .02); k(pr, x0 + .01, x1 - .72, y0 + .005, y1 - .005, .28, .55, .1, .07); k('jastuk', x1 - .92, x1 - .7, y0 + .005, y1 - .005, .3, .565, .08, .06); const w = (y1 - y0 - .16) / jast; for (let i = 0; i < jast; i++) k('jastuk', x1 - .56, x1 - .1, y0 + .08 + i * w + .03, y0 + .08 + (i + 1) * w - .03, .48, .64, .12, .07) }
    else { k('lan', x0 - .04, x1 + .04, y1 - .02, y1 + .06, .05, 1.05, .03, .02); k(pr, x0 + .005, x1 - .005, y0 + .01, y1 - .72, .28, .55, .1, .07); k('jastuk', x0 + .005, x1 - .005, y1 - .92, y1 - .7, .3, .565, .08, .06); const w = (x1 - x0 - .12) / jast; for (let i = 0; i < jast; i++) k('jastuk', x0 + .06 + i * w + .03, x0 + .06 + (i + 1) * w - .03, y1 - .56, y1 - .1, .48, .64, .12, .07) }
  }
  const ormar = (x0, x1, y0, y1, n, uz) => { for (let i = 0; i < n; i++) uz === 'y' ? k('front', x0, x1, y0 + (y1 - y0) * i / n + .004, y0 + (y1 - y0) * (i + 1) / n - .004, .04, 2.3) : k('front', x0 + (x1 - x0) * i / n + .004, x0 + (x1 - x0) * (i + 1) / n - .004, y0, y1, .04, 2.3) }
  const nocni = (x, y) => { k('hrast', x - .22, x + .22, y - .2, y + .2, .12, .45, .03, .01); v('crno', x, y, .05, .45, .47); v('keramika', x, y, .11, .56, .76, .08) }
  const wc = (x, y, sm) => { const [a, b] = sm === 'd' ? [1, 0] : [0, -1]; a ? (k('keramika', x + .26, x + .4, y - .19, y + .19, 0, .82, .03, .02), k('keramika', x - .22, x + .3, y - .18, y + .18, .1, .43, .17, .03)) : (k('keramika', x - .19, x + .19, y - .4, y - .26, 0, .82, .03, .02), k('keramika', x - .18, x + .18, y - .3, y + .22, .1, .43, .17, .03)) }
  const umiv = (x0, x1, y0, y1) => { k('hrast', x0, x1, y0, y1, .3, .8, .01); k('keramika', x0 - .01, x1, y0 - .01, y1 + .01, .8, .86, .03, .02); k('voda', x0 + .06, x1 - .12, y0 + .09, y1 - .09, .855, .863, .08); v('metal', x1 - .07, (y0 + y1) / 2, .015, .86, 1) }

  // zidovi, stakla i vrata
  for (const [o, a, b, f0, f1, ot = []] of Z) {
    let t = a; const c = (f0 + f1) / 2, K = (p, q, c0 = f0, c1 = f1) => (o === 'x' ? [p, q, c0, c1] : [c0, c1, p, q])
    // puni dio zida, sa tamnim presjekom gdje je isječen
    const puno = (p, q, z0, z1) => { k('zid', ...K(p, q), z0, z1); if (H < 2 && z0 < H) { const v = Math.min(z1, H), [x0, x1, y0, y1] = K(p, q); u('rez', new THREE.BoxGeometry(x1 - x0, .014, y1 - y0).translate((x0 + x1) / 2, v + .007, -(y0 + y1) / 2)) } }
    for (const [p, q, vr, z0 = 0, z1 = 2.25] of [...ot, [b, b]]) {
      if (p > t) puno(t, p, 0, 9); t = q; if (p === q) continue
      if (H > 2) k('zid', ...K(p, q), vr === 'w' ? z1 : vr ? 2.25 : 2.1, 9)
      if (vr === 'w') { if (z0 >= H) { puno(p, q, 0, z0); continue } puno(p, q, 0, z0) }
      if (vr === 'p' || vr === 'w') { const n = Math.max(1, Math.round((q - p) / 1.1)); for (let i = 0; i <= n; i++) { const e = p + (q - p) * i / n; k('crno', ...K(Math.max(p, e - .025), Math.min(q, e + .025), c - .035, c + .035), z0, z1) } k('crno', ...K(p, q, c - .035, c + .035), z0, z0 + .05); k('crno', ...K(p, q, c - .035, c + .035), z1 - .05, z1); k('staklo', ...K(p, q, c - .008, c + .008), z0 + .05, z1 - .05) }
      if (vr === 'u') { k('hrast', ...K(p, p + 1.02, c - .035, c + .035), 0, 2.25); k('crno', ...K(p + 1.02, p + 1.08, c - .04, c + .04), 0, 2.25); k('staklo', ...K(p + 1.08, q, c - .01, c + .01), 0, 2.25) }
      if (vr === 'g') for (let i = 0; i < 5; i++) k('garaza', ...K(p, q, c - .03, c + .03), i * .48 + .006, i * .48 + .474)
    }
  }
  const krilo = (x, y, w, h) => H < 2 && k('front', x, x + w, y, y + h, .01, 2.1)      // otvorena sobna vrata
  krilo(4.94, 5.46, .78, .04); krilo(7.87, 8.13, .86, .04); krilo(7.81, 10.07, .04, .86); krilo(9.21, 10.07, .04, .86); krilo(9.72, 8.7, .78, .04)
  // podovi
  const tl = new THREE.TextureLoader(), naloga = {}
  for (const s of SOBE) { const p = POD[s.ime] ?? 'parket'; for (const [x0, x1, y0, y1] of s.p) { const o = new THREE.BoxGeometry(x1 - x0 + .12, .12, y1 - y0 + .12).translate((x0 + x1) / 2, -.06, -(y0 + y1) / 2).toNonIndexed(), q = o.attributes.position, uv = o.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / PODOVI[p], -q.getZ(i) / PODOVI[p]); (naloga[p] ??= []).push(o) } }
  await Promise.all(Object.entries(naloga).map(async ([p, l]) => { const t = await tl.loadAsync(`../zajednicko/slike/podovi/${p}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; const m = new THREE.Mesh(mergeGeometries(l), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); m.receiveShadow = true; g.add(m) }))
  if (H > 2) { vrh = 9; k('zid', 0, 11.7, 3.6, 13.72, H, H + .1); vrh = H }
  k('zid', 0, 1.7, 5.8, 8.6, -.12, -.002); k('zid', 1.4, 11.7, 3.6, 13.72, -.13, -.004); k('zid', 5.55, 11.7, 0, 3.7, -.13, -.004)

  // trijem i ulaz
  for (let y = .02; y < 2.45; y += .256) k('hrast', 5.6, 5.7, y, y + .09, 0, 2.6)
  k('crno', 6.15, 7.05, 2.95, 3.5, 0, .02); biljka(7.45, 3.25, .26, .4, 3); biljka(5.95, 3.25, .2, .3, 4)
  k('crno', 6.15, 7, 3.95, 4.45, 0, .015); ormar(7.18, 7.74, 4.65, 5.93, 3, 'y'); k('hrast', 5.86, 6.12, 3.9, 4.6, .38, .44, .02, .01)
  // kuhinja
  k('front', 2.26, 3.655, 3.86, 4.45, .1, .88); k('front', 1.66, 2.25, 4.47, 5.93, .1, .88); k('front', 1.66, 2.25, 3.86, 4.45, .1, .88); k('ploca', 1.65, 3.66, 3.85, 4.48, .88, .92); k('ploca', 1.65, 2.28, 4.48, 5.95, .88, .92)
  for (let i = 0; i < 3; i++) k('front', 3.665, 4.275, 3.86 + i * .69, 3.86 + (i + 1) * .69 - .006, .04, 2.4)
  k('crno', 1.73, 2.2, 4.75, 5.35, .92, .927); for (const [a, b, r] of [[1.86, 4.92, .09], [2.06, 4.9, .07], [1.86, 5.18, .07], [2.06, 5.17, .09]]) v('ploca', a, b, r, .927, .93); k('metal', 2.65, 3.2, 3.95, 4.37, .915, .926, .05); k('crno', 2.7, 3.15, 3.99, 4.33, .92, .928, .05); v('metal', 2.92, 3.92, .014, .92, 1.14)
  v('keramika', 3.45, 4.1, .1, .92, .97, .13); v('rdja', 3.42, 4.1, .045, .95, 1.03); v('rdja', 3.49, 4.14, .04, .95, 1.02)
  // trpeza u erkeru
  k('hrast', .64, 2.6, 6.74, 7.66, .7, .745, .08, .012); for (const s of [-.6, .6]) k('hrast', 1.57 + s, 1.67 + s, 6.9, 7.5, 0, .7); for (const s of [-.62, 0, .62]) for (const d of [-1, 1]) stolica(1.62 + s, 7.2 + d * .66, 0, d)
  v('lan', 1.62, 7.2, .15, .745, .81, .2); for (const [a, b] of [[1.56, 7.17], [1.67, 7.16], [1.62, 7.27]]) v('rdja', a, b, .05, .78, .87)
  // dnevna soba
  k('tepih', 2.35, 5.35, 8.55, 10.72, 0, .022, .04); k('lan', 1.7, 2.67, 8.5, 10.72, .08, .42, .09, .06); k('lan', 1.7, 1.95, 8.42, 10.76, .08, .74, .09, .06); k('lan', 1.7, 2.67, 8.38, 8.6, .08, .58, .09, .06); k('lan', 2.6, 3.4, 9.88, 10.72, .08, .42, .09, .06)
  for (const [a, b, c] of [[8.66, 9.26, 'jastuk'], [9.32, 9.92, 'rdja'], [9.98, 10.58, 'jastuk']]) k(c, 1.93, 2.12, a, b, .42, .8, .08, .06)
  k('rdja', 2.1, 2.71, 8.72, 9.12, .4, .44, .04, .015); v('hrast', 3.95, 9.35, .42, .3, .345); v('hrast', 3.95, 9.35, .16, .02, .3); v('crno', 4.45, 9.78, .27, .38, .41); v('crno', 4.45, 9.78, .1, .02, .38); v('saksija', 3.82, 9.5, .07, .345, .5, .05); list(3.82, 9.5, .52, .1, 9, 5); k('jastuk', 3.95, 4.18, 9.12, 9.28, .345, .36)
  k('hrast', 5.94, 6.345, 8.66, 10.7, .14, .48); k('crno', 6.29, 6.33, 8.98, 10.42, .6, 1.7); biljka(5.95, 10.68, .3, .34, 2); v('crno', 1.98, 8.16, .14, 0, .02); v('crno', 1.98, 8.16, .012, 0, H); v('keramika', 1.98, 8.16, .19, H - .2, H, .13)
  k('jastuk', 6.62, 7.42, 7.7, 8.3, .1, .4, .1, .07); biljka(6.62, 7.3, .22, .3, 8)
  // hodnik
  k('prekrivac', 6.75, 9.35, 8.9, 9.45, 0, .015, .02); k('hrast', 8, 9.4, 8.44, 8.72, .3, .75)
  // spavaće sobe
  k('tepih', 8.95, 10.85, 5.5, 8, 0, .02, .04); krevet('d', 9.35, 11.38, 5.93, 7.57); nocni(11.18, 5.62); nocni(11.18, 7.9); ormar(7.88, 8.48, 5.2, 7.1, 3, 'y')
  krevet('g', 6.72, 8.12, 11.4, 13.4, 'plavo'); nocni(6.42, 13.2); k('tepih', 6.2, 8.18, 10.95, 12.4, 0, .02, .04); ormar(6.48, 6.94, 10.09, 10.79, 2, 'y'); k('hrast', 5.38, 5.93, 11.7, 12.95, .72, .75); k('crno', 5.42, 5.46, 11.74, 12.9, 0, .72); k('crno', 5.5, 5.76, 12.05, 12.6, .75, .765); stolica(6.12, 12.3, 1, 0, 'jastuk')
  krevet('g', 10.45, 11.38, 11.42, 13.4, 'rdja', 1); nocni(10.15, 13.22); v('tepih', 9.4, 12.05, .62, 0, .02); ormar(8.34, 8.92, 11.75, 13.42, 3, 'y'); k('hrast', 9.02, 9.9, 13.02, 13.44, 0, .5); for (const [i, c] of ['plavo', 'rdja', 'prekrivac', 'jastuk'].entries()) k(c, 9.08 + i * .2, 9.22 + i * .2, 13.1, 13.38, .5, .72); v('jastuk', 9.62, 11.86, .13, .02, .2, .08); v('plavo', 9.2, 12.25, .09, .02, .16)
  // kupatilo i toalet
  k('keramika', 9.75, 11.43, 10.24, 10.98, 0, .56, .09, .03); k('voda', 9.86, 11.32, 10.34, 10.88, .5, .563, .22); k('jastuk', 10, 10.8, 9.72, 10.18, 0, .02, .05); wc(11.02, 9.72, 'd'); umiv(10.95, 11.44, 8.5, 9.32)
  wc(5.06, 4.3, 'g'); umiv(4.41, 4.78, 5.28, 5.9)
  // garaža: porodični auto
  const ax = 9.72, ay = .5; vrh = 3; for (const s of [-1, 1]) for (const t of [.85, 3.45]) u('guma', new THREE.CylinderGeometry(.33, .33, .22, 28).rotateZ(Math.PI / 2).translate(ax + s * .8, .33, -(ay + t)))
  k('auto', ax - .91, ax + .91, ay, ay + 4.25, .22, .84, .38, .13); k('autostaklo', ax - .76, ax + .76, ay + 1.12, ay + 3.72, .8, 1.32, .3, .16); k('auto', ax - .64, ax + .64, ay + 1.62, ay + 3.3, .9, 1.4, .2, .1); for (const s of [-1, 1]) k('auto', ax + s * 1 - .1, ax + s * 1 + .1, ay + 1.32, ay + 1.46, .82, .96, .04, .03); for (const s of [-1, 1]) k('keramika', ax + s * .66 - .17, ax + s * .66 + .17, ay + .02, ay + .16, .6, .7, .04, .02)
  vrh = H; k('hrast', 8, 8.4, 2.2, 4.9, .85, .9); k('crno', 8.02, 8.38, 2.22, 4.88, 0, .85); k('metal', 8.06, 8.32, 2.6, 3, .9, 1.1); k('rdja', 8.06, 8.32, 3.3, 3.6, .9, 1.06)
  // terasa
  k('zid', 1.4, 1.7, 13.42, 13.72, 0, 2.6); v('hrast', 3.35, 12.5, .5, .7, .74); v('crno', 3.35, 12.5, .06, 0, .7); for (const [a, b] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) stolica(3.35 + a * .72, 12.5 + b * .72, a, b, 'jastuk'); biljka(4.7, 13.35, .32, .45, 6); biljka(1.8, 11.6, .26, .4, 7)

  for (const [b, l] of Object.entries(gomile)) {
    const cisto = l.map((o) => { for (const n of Object.keys(o.attributes)) if (!['position', 'normal'].includes(n)) o.deleteAttribute(n); return o })
    mat[b] = b === 'staklo' ? new THREE.MeshStandardMaterial({ color: '#cfe0e8', transparent: true, opacity: .34, roughness: .1 }) : new THREE.MeshStandardMaterial({ color: BOJE[b], roughness: ['keramika', 'auto', 'autostaklo'].includes(b) ? .35 : .9, metalness: b === 'metal' ? .3 : 0 })
    const m = new THREE.Mesh(mergeGeometries(cisto), mat[b]); m.castShadow = b !== 'staklo'; m.receiveShadow = true; m.name = b; g.add(m)
  }
  return g
}
