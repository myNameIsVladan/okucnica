// Slika ekrana za poređenje: node izrada/snimi.mjs <adresa> <izlaz.png> <širina> <visina> [3d] [klik=<selektor>]...
import { chromium } from '@playwright/test'

const [adresa, izlaz, sirina, visina, ...jos] = process.argv.slice(2)
const pregledac = await chromium.launch({ channel: 'chrome' })
const strana = await pregledac.newPage({
  viewport: { width: +sirina, height: +visina },
  deviceScaleFactor: +sirina < 800 ? 2 : 1,
})
strana.on('console', (p) => p.type() === 'error' && console.log('KONZOLA', p.text()))
strana.on('pageerror', (g) => console.log('GREŠKA', g.message))
await strana.goto(adresa)
await strana.dispatchEvent('.spolja', 'pointerover').catch(() => {})
await strana.waitForSelector('.spremna')
for (const k of jos.filter((x) => x.startsWith('klik='))) {
  await strana.click(k.slice(5))
  await strana.waitForTimeout(900)
}
if (jos.includes('3d')) {
  await strana.hover('#pozornica')
  await strana.waitForSelector('.ima3d', { timeout: 30_000 })
  // sakriva fotografiju da se vidi model iz istog kadra
  await strana.addStyleTag({ content: '#foto,#rezerva{visibility:hidden!important}' })
  await strana.waitForTimeout(700)
}
await strana.waitForTimeout(400)
await strana.screenshot({ path: izlaz })
await pregledac.close()
