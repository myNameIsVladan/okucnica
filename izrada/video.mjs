// node izrada/video.mjs <kuća> <stil> <klip.mp4[@od-do]> [...] : klipovi iz Klinga u jedan film za premotavanje skrolom
// @od-do su kadrovi (24 u sekundi) koji ostaju. Svaki četvrti kadar je ključni, pa svako mjesto stigne odmah; zvuk se izbacuje.
import { spawn } from 'node:child_process'
import { mkdirSync, statSync } from 'node:fs'

const [, , kuca, stil, ...klipovi] = process.argv
if (!klipovi.length) {
  console.error('node izrada/video.mjs <kuća> <stil> <klip.mp4[@od-do]> [...]')
  process.exit(1)
}
const izlaz = `public/media/${kuca}/prolazak`
mkdirSync(izlaz, { recursive: true })
const dijelovi = klipovi.map((k) => {
  const [, fajl, od = '0', kraj = '99999'] = k.match(/^(.+?)(?:@(\d+)-(\d+))?$/) ?? []
  return { fajl, od, kraj }
})
const spoj = [
  ...dijelovi.map(
    ({ od, kraj }, i) =>
      `[${i}:v]fps=24,trim=start_frame=${od}:end_frame=${Number(kraj) + 1},setpts=PTS-STARTPTS,scale=1916:1080,setsar=1[d${i}]`,
  ),
  `${dijelovi.map((_, i) => `[d${i}]`).join('')}concat=n=${dijelovi.length}:v=1:a=0[s]`,
].join(';')
// na telefonu se vidi samo sredina kadra, pa se strane isijeku i fajl je mnogo manji
const VRSTE = [
  { ime: `${stil}.mp4`, slika: 'scale=1600:900:flags=lanczos', crf: 27 },
  { ime: `${stil}-telefon.mp4`, slika: 'crop=ih*0.8:ih,scale=640:800:flags=lanczos', crf: 33 },
]
const pusti = ({ ime, slika, crf }) =>
  new Promise((gotovo, greska) => {
    const fajl = `${izlaz}/${ime}`
    // biome-ignore format: po jedna grupa opcija u redu
    const opcije = ['-y', '-v', 'error', ...dijelovi.flatMap((d) => ['-i', d.fajl]),
      '-filter_complex', `${spoj};[s]${slika},format=yuv420p[v]`, '-map', '[v]',
      '-c:v', 'libx264', '-preset', 'medium', '-threads', '4', '-crf', String(crf), '-g', '4', '-keyint_min', '4', '-sc_threshold', '0', '-bf', '0',
      '-movflags', '+faststart', fajl]
    spawn('ffmpeg', opcije, { stdio: 'inherit' }).on('close', (k) => {
      if (k) return greska(new Error(`${ime}: ffmpeg ${k}`))
      console.log(fajl, `${(statSync(fajl).size / 1e6).toFixed(2)} MB`)
      gotovo()
    })
  })
await Promise.all(VRSTE.map(pusti))
