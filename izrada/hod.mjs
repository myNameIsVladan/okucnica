// node izrada/hod.mjs <kuća> <stil> <film.mp4> [folder za probne kadrove] : produži film kroz ostale prostorije, bez Klinga
// Fotografija prostorije se projektuje na 3D model iste prostorije, pa kamera kroz nju stvarno prođe. Na kraju ispiše vremena za kuca.film.
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { chromium } from '@playwright/test'

const [, , kuca, stil, film, proba] = process.argv
const PROTOTIP = 'specs/001-sajt/dizajn/prototip'
const SLIKE = `${PROTOTIP}/slike/obilazak`
/** Dokle kamera uđe u prostoriju: desno, gore, naprijed (m) i okret (stepeni). Dalje od toga se ivice krive. */
const HOD = {
  hodnik: [-0.05, 0, 0.5, 0],
  soba1: [0.05, 0, 0.7, -9],
  soba2: [-0.08, 0, 0.55, 9],
  soba3: [0.05, 0, 0.55, -9],
  kupatilo: [0, 0, 0.4, 6],
  toalet: [0, 0, 0.3, 4],
  garaza: [0, 0, 0, 0],
}
/** Na telefonu bi se male prostorije presjekle, pa imaju svoju uspravnu sliku i kadar (kadrovi-uspravno.json). */
const HOD_USPRAVNO = { kupatilo: [0, 0, 0.7, 0], toalet: [0, 0, 0.6, 0] }
/** Koliko metara prije svog mjesta kamera uđe u kadar; gdje je odmah iza nje zid, manje. */
const DOLAZAK = { kupatilo: 0.05, toalet: 0.03 }
const DOLAZAK_USPRAVNO = { kupatilo: 0.22, toalet: 0.22 }
const PO_PRELAZU = 54
const kadrovi = JSON.parse(readFileSync(`${SLIKE}/kadrovi.json`, 'utf8'))
const uspravni = JSON.parse(readFileSync(`${SLIKE}/kadrovi-uspravno.json`, 'utf8'))
const rad = mkdtempSync(join(tmpdir(), 'hod-'))
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a])
const ffprobe = (...a) =>
  execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-of', 'csv=p=0', ...a])
    .toString()
    .trim()
const mjera = (f, p) => ffprobe('-show_entries', `stream=${p}`, f)

const original = `${film.replace(/\.mp4$/, '')}.mp4`
const telefon = original.replace('.mp4', '-telefon.mp4')
const duzina = Number(mjera(original, 'nb_frames'))
ff('-sseof', '-0.2', '-i', original, '-update', '1', '-q:v', '1', `${rad}/terasa.jpg`)

const b = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] })
const VRSTA = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
}
const blago = (x) => {
  const u = Math.max(0, Math.min(1, x))
  return u * u * (3 - 2 * u)
}
const put = ['terasa', ...Object.keys(HOD)]
const VRSTE = [
  { fajl: original, w: 1600, h: 900, slika: 'scale=1600:900', crf: 27 },
  { fajl: telefon, w: 960, h: 1200, slika: 'scale=640:800:flags=lanczos', crf: 33 },
]

async function snimi({ fajl, w, h, slika, crf }, vrsta) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  p.on('pageerror', (e) => console.error(e.message))
  p.on('crash', () => {
    console.error(`stranica pala (memorija): ${fajl}`)
    process.exit(1)
  })
  await p.route('http://hod.test/**', (r) => {
    const { pathname } = new URL(r.request().url())
    const f = pathname === '/terasa.jpg' ? `${rad}/terasa.jpg` : PROTOTIP + pathname
    return existsSync(f) ? r.fulfill({ path: f, contentType: VRSTA[extname(f)] }) : r.fulfill({ status: 404 })
  })
  await p.goto(`http://hod.test/proba/hod-foto.html?w=${w}&h=${h}`)
  await p.waitForFunction(() => document.title === 'gotovo', null, { timeout: 30000 })
  const dodaj = (...a) => p.evaluate((a) => window.dodaj(...a), a)
  await dodaj('terasa', '/terasa.jpg')
  for (const m of Object.keys(HOD)) {
    const ime = m === 'garaza' ? m : `${stil}-${m}`
    if (vrsta && uspravni[m]) await dodaj(m, `/slike/obilazak/uspravno-${ime}.png`, uspravni[m], 0.8)
    else await dodaj(m, `/slike/obilazak/${ime}.png`, kadrovi[m])
  }
  // isti koder kao u video.mjs, da se dijelovi spoje bez ponovnog kodiranja
  const sar = mjera(fajl, 'sample_aspect_ratio').replace(':', '/')
  const boje = 'in_range=full:out_range=tv:out_color_matrix=bt709'
  // biome-ignore format: po jedna grupa opcija u redu
  const k = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '24', '-i', '-',
    '-vf', `${slika}:${boje},format=yuv420p,setsar=${sar}:max=1000,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv`,
    '-c:v', 'libx264', '-preset', 'medium', '-threads', '2', '-crf', String(crf), '-g', '4', '-keyint_min', '4', '-sc_threshold', '0', '-bf', '0', `${rad}/dio${vrsta}.mp4`],
    { stdio: ['pipe', 'inherit', 'inherit'] })
  const kraj = new Promise((r) => k.on('close', r))
  const hod = vrsta ? { ...HOD, ...HOD_USPRAVNO } : HOD
  const dolazak = vrsta ? { ...DOLAZAK, ...DOLAZAK_USPRAVNO } : DOLAZAK
  for (let i = 1; i < put.length; i++) {
    const dokle = hod[put[i - 1]] ?? [0, 0, 1, 0]
    for (let j = 1; j <= PO_PRELAZU; j++) {
      const u = j / PO_PRELAZU
      const naprijed = blago(u / 1.1)
      // sljedeća prostorija se pojavi dok kamera još ide, i smiri se tačno na svojoj fotografiji
      const dolazi = [0, 0, -(dolazak[put[i]] ?? 0.22) * (1 - blago((u - 0.5) / 0.5)), 0]
      const slojevi = [
        [put[i - 1], dokle.map((v) => v * naprijed), u < 0.7 ? 1 : 0],
        [put[i], dolazi, blago((u - 0.5) / 0.2)],
      ]
      // kad pregledač ostane bez memorije, zna da ćuti umjesto da javi grešku
      const cuvar = setTimeout(() => {
        console.error(`kadar ${i}-${j} stoji duže od minuta: ${fajl}`)
        process.exit(1)
      }, 60000)
      const kadar = Buffer.from(await p.evaluate((s) => window.kadar(s), slojevi), 'base64')
      if (proba && [14, 26, 32, 40, 54].includes(j))
        writeFileSync(`${proba}/${stil}${vrsta}-${i}-${String(j).padStart(2, '0')}.jpg`, kadar)
      if (!k.stdin.write(kadar)) await new Promise((r) => k.stdin.once('drain', r))
      clearTimeout(cuvar)
    }
  }
  k.stdin.end()
  await kraj
  await p.close()
}
// jedno po jedno, zbog memorije
for (const [i, v] of VRSTE.entries()) await snimi(v, i)
await b.close()
const vremena = put.slice(1).map((_, i) => Number(((duzina + (i + 1) * PO_PRELAZU - 1) / 24).toFixed(2)))
for (const [i, { fajl }] of VRSTE.entries()) {
  const novi = `${rad}/spoj${i}.mp4`
  const glava = (f) => ffprobe('-show_entries', 'stream=extradata_hash', '-show_data_hash', 'md5', f)
  if (glava(fajl) !== glava(`${rad}/dio${i}.mp4`)) throw new Error(`zaglavlja se razlikuju: ${fajl}`)
  writeFileSync(
    `${rad}/s${i}.txt`,
    `file '${join(process.cwd(), fajl).replaceAll('\\', '/')}'\nfile '${rad.replaceAll('\\', '/')}/dio${i}.mp4'\n`,
  )
  ff('-f', 'concat', '-safe', '0', '-i', `${rad}/s${i}.txt`, '-c', 'copy', '-movflags', '+faststart', novi)
  const izlaz = `public/media/${kuca}/prolazak/${stil}${i ? '-telefon' : ''}.mp4`
  writeFileSync(izlaz, readFileSync(novi))
  console.log(izlaz, `${(statSync(izlaz).size / 1e6).toFixed(2)} MB`, mjera(izlaz, 'nb_frames'))
}
rmSync(rad, { recursive: true })
console.log(stil, JSON.stringify(vremena))
