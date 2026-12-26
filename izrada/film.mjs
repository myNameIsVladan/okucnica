// node izrada/film.mjs <kuća> [folder za probne kadrove] : film obilaska iz fotografija, bez snimanja
// Fotografija se projektuje na 3D raspored iste prostorije, pa kamera kroz nju stvarno prođe. Na kraju upiše vremena u src/podaci/filmovi.json.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { otvori } from './obilazak/server.mjs'

const [, , kuca, proba] = process.argv
const {
  hod: HOD,
  put,
  stil,
  ...kadrovi
} = (() => {
  const k = JSON.parse(readFileSync('izrada/obilazak/kadrovi.json', 'utf8'))
  return { hod: k.hod[kuca], put: k.put[kuca].mjesta, stil: k.put[kuca].stil, uspravno: k.uspravno[kuca] }
})()
const SLIKE = `/specs/001-sajt/dizajn/prototip/slike/${kuca}/sobe`
const PO_PRELAZU = 54
const DOLAZAK = 0.05
const blago = (x) => {
  const u = Math.max(0, Math.min(1, x))
  return u * u * (3 - 2 * u)
}
const VRSTE = [
  { ime: stil, w: 1600, h: 900, slika: 'scale=1600:900', crf: 27 },
  { ime: `${stil}-telefon`, w: 960, h: 1200, slika: 'scale=640:800:flags=lanczos', crf: 33 },
]
for (const m of put) if (!existsSync(`.${SLIKE}/${stil}-${m}.png`)) throw new Error(`fali slika ${stil}-${m}.png`)
mkdirSync(`public/media/${kuca}/prolazak`, { recursive: true })
const { strana, zatvori } = await otvori(kuca)

async function snimi({ ime, w, h, slika, crf }, telefon) {
  const p = await strana()
  await p.evaluate(([w, h]) => window.spremi(w, h), [w, h])
  for (const m of put) {
    const uspravno = telefon && m in kadrovi.uspravno
    const f = `${SLIKE}/${uspravno ? 'uspravno-' : ''}${stil}-${m}.png`
    await p.evaluate((a) => window.dodaj(...a), [m, f, uspravno ? 0.8 : 1672 / 941, uspravno])
  }
  const izlaz = `public/media/${kuca}/prolazak/${ime}.mp4`
  // isti zapis kao film Lipe: gust ključni kadar, da premotavanje prstom bude trenutno
  // biome-ignore format: po jedna grupa opcija u redu
  const k = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '24', '-i', '-',
    '-vf', `${slika}:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv`,
    '-c:v', 'libx264', '-preset', 'medium', '-threads', '2', '-crf', String(crf), '-g', '4', '-keyint_min', '4', '-sc_threshold', '0', '-bf', '0', '-movflags', '+faststart', izlaz],
    { stdio: ['pipe', 'inherit', 'inherit'] })
  const kraj = new Promise((r) => k.on('close', r))
  const posalji = async (slojevi, oznaka) => {
    const cuvar = setTimeout(() => {
      console.error(`kadar ${oznaka} stoji duže od minuta: ${ime}`)
      process.exit(1)
    }, 60000)
    const kadar = Buffer.from(await p.evaluate((s) => window.slozi(s), slojevi), 'base64')
    clearTimeout(cuvar)
    if (proba && oznaka) writeFileSync(`${proba}/${kuca}${telefon ? 1 : 0}-${oznaka}.jpg`, kadar)
    if (!k.stdin.write(kadar)) await new Promise((r) => k.stdin.once('drain', r))
  }
  await posalji([[put[0], [0, 0, 0, 0], 1]], '')
  for (let i = 1; i < put.length; i++) {
    const [od, ka] = [put[i - 1], put[i]]
    const uspravno = telefon && od in kadrovi.uspravno
    const dokle = uspravno ? [0, 0, 0.6, 0] : HOD[od]
    const dolazak = telefon && ka in kadrovi.uspravno ? DOLAZAK : (HOD[ka][4] ?? DOLAZAK)
    for (let j = 1; j <= PO_PRELAZU; j++) {
      const u = j / PO_PRELAZU
      // sljedeća prostorija se pojavi dok kamera još ide, i smiri se tačno na svojoj fotografiji
      const naprijed = blago(u / 1.1)
      const slojevi = [
        [od, dokle.slice(0, 4).map((v) => v * naprijed), u < 0.7 ? 1 : 0],
        [ka, [0, 0, -dolazak * (1 - blago((u - 0.5) / 0.5)), 0], blago((u - 0.5) / 0.2)],
      ]
      await posalji(slojevi, [14, 26, 33, 54].includes(j) ? `${String(i).padStart(2, '0')}-${j}` : '')
    }
  }
  k.stdin.end()
  await kraj
  await p.close()
  console.log(izlaz, `${(statSync(izlaz).size / 1e6).toFixed(2)} MB`)
}
// jedno po jedno, zbog memorije
for (const [i, v] of VRSTE.entries()) await snimi(v, i === 1)
await zatvori()
const F = 'src/podaci/filmovi.json'
const sve = existsSync(F) ? JSON.parse(readFileSync(F, 'utf8')) : {}
sve[kuca] = { [stil]: put.map((_, i) => Number(((i * PO_PRELAZU) / 24).toFixed(2))) }
writeFileSync(F, `${JSON.stringify(sve, null, 2)}\n`)
