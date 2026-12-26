// node izrada/vodici.mjs <kuća> [mjesto ...] : vodiči za fotografije prostorija u prototip/slike/<kuća>/sobe
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { otvori } from './obilazak/server.mjs'

const [, , kuca, ...samo] = process.argv
const kadrovi = JSON.parse(readFileSync('izrada/obilazak/kadrovi.json', 'utf8'))
const mapa = `specs/001-sajt/dizajn/prototip/slike/${kuca}/sobe`
mkdirSync(mapa, { recursive: true })
const { strana, zatvori } = await otvori(kuca)
const p = await strana()
const snimi = async (ime, w, h, uspravno) => {
  const slika = await p.evaluate(([ime, w, h, u]) => window.vodic(ime, w, h, u), [ime, w, h, uspravno])
  writeFileSync(`${mapa}/vodic-${uspravno ? 'uspravno-' : ''}${ime}.png`, Buffer.from(slika, 'base64'))
}
const treba = (m) => !samo.length || samo.includes(m)
for (const m of Object.keys(kadrovi[kuca]).filter(treba)) await snimi(m, 1672, 941, false)
for (const m of Object.keys(kadrovi.uspravno[kuca]).filter(treba)) await snimi(m, 1088, 1360, true)
if (treba('osnova')) {
  const slika = await p.evaluate(() => window.osnova(1254))
  writeFileSync(`${mapa}/../vodic-osnova.png`, Buffer.from(slika, 'base64'))
}
await zatvori()
console.log(kuca, 'vodiči gotovi')
