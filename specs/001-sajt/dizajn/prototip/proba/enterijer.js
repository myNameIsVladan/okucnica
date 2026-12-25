import * as THREE from 'three'
import { maketa } from '../ekrani/maketa.js'
export const PUT = { // položaj, pogled (x desno, y ka dvorištu, z nagore), vidni ugao po širini
  ulaz: [[6.85, 6.2, 1.5], [2.6, 8.15, 1.18], 81],
  kuhinja: [[3.7, 8.05, 1.5], [2.8, 4.3, 1.1], 80],
  trpeza: [[4.65, 7.35, 1.46], [1.2, 7.25, 1.1], 76],
  dnevna: [[5.85, 6.45, 1.42], [2.95, 9.85, 1.02], 81],
  terasa: [[4.6, 11.0, 1.5], [2.75, 13.9, 1.05], 84],
}

export const kamera = ([p, c, f], omjer) => { const k = new THREE.PerspectiveCamera(2 * Math.atan(Math.tan(f * Math.PI / 360) / omjer) * 180 / Math.PI, omjer, .05, 90); k.position.set(p[0], p[2], -p[1]); k.lookAt(c[0], c[2], -c[1]); k.updateMatrixWorld(); return k }
// kuća sa plafonom, zavjesama, lampama i dvorištem
export async function enterijer() {
const s = new THREE.Scene(); s.add(await maketa(2.62))
const kv = (b, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0), new THREE.MeshStandardMaterial({ color: b, roughness: .9 })); m.position.set((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2); s.add(m) }
kv('#efece6', 0, 11.7, .1, 11.2, 2.6, 2.7); kv('#c79a66', 1.3, 5.3, 11.2, 13.9, 2.5, 2.62)              // plafon i drveni plafon terase
for (let y = 8.64; y < 10.93; y += .09) kv('#b98a58', 1.655, 1.675, y, y + .06, 0, 2.6)                   // zid iza garniture
kv('#d9c9b2', 1.68, 1.71, 9.05, 10.25, 1.18, 1.98); kv('#a8502f', 1.705, 1.714, 9.08, 10.22, 1.21, 1.45)   // slika
for (const d of [-.45, .45]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .17, .22, 32), new THREE.MeshStandardMaterial({ color: '#3a3733' })); m.position.set(1.62 + d, 1.63, -7.2); s.add(m); kv('#222', 1.615 + d, 1.625 + d, 7.195, 7.205, 1.74, 2.6) }
const zavjesa = (osa, a, b, f0) => { const N = Math.round((b - a) / .055); for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.034, .034, 2.52, 12), new THREE.MeshStandardMaterial({ color: '#d9cfbf' })), u = a + (i + .5) * (b - a) / N, w = f0 + (i % 2) * .03; m.position.set(osa === 'x' ? u : w, 1.29, -(osa === 'x' ? w : u)); s.add(m) } }
zavjesa('x', 1.68, 2.02, 10.86); zavjesa('x', 4.78, 5.32, 10.86); zavjesa('y', 6.06, 6.24, .33); zavjesa('y', 8.16, 8.34, .33)
kv('#7f9a5c', -30, 40, 13.72, 40, -.3, -.12); kv('#7f9a5c', -30, -.01, -20, 40, -.3, -.12); kv('#56733f', -14, 30, 22, 23, -.1, 1.7); kv('#56733f', -9, -8, -4, 22, -.1, 1.7); kv('#7f9a5c', -30, 5, -20, 3.5, -.3, -.12); kv('#56733f', -9, 5, -4.6, -3.8, -.1, 1.5) // dvorište i živica
const kuca = (x, y, w, d) => { kv('#e6dccb', x, x + w, y, y + d, 0, 3.6); const g = new THREE.Mesh(new THREE.ConeGeometry(w * .78, 2.6, 4).rotateY(Math.PI / 4), new THREE.MeshStandardMaterial({ color: '#a8553a' })); g.scale.z = d / w; g.position.set(x + w / 2, 4.9, -(y + d / 2)); s.add(g) }
kuca(-3, 29, 10, 8); kuca(-26, 4, 9, 9); kuca(-6, -26, 10, 8); kuca(-24, 24, 9, 8)
return s
}
