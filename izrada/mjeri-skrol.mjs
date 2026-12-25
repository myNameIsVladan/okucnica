// Mjeri probu skrola: node izrada/mjeri-skrol.mjs <širina> <visina> <usporenje procesora>
import { chromium } from '@playwright/test'

const [sirina, visina, usporenje] = process.argv.slice(2).map(Number)
const pregledac = await chromium.launch({ channel: 'chrome' })
const strana = await pregledac.newPage({
  viewport: { width: sirina, height: visina },
  deviceScaleFactor: sirina < 800 ? 3 : 1,
})
await strana.goto('http://localhost:4661/proba-skrola')
await strana.waitForFunction(() => document.querySelector('video')?.readyState >= 3)
const cdp = await strana.context().newCDPSession(strana)
await cdp.send('Emulation.setCPUThrottlingRate', { rate: usporenje })
await strana.evaluate(async () => {
  const kraj = document.getElementById('proba').offsetHeight - innerHeight
  for (const trajanje of [4000, 2000, 1000, 3000]) {
    const pocetak = performance.now()
    const odozdo = scrollY > kraj / 2
    await new Promise((gotovo) => {
      const f = (t) => {
        const x = Math.min(1, Math.max(0, (t - pocetak) / trajanje))
        scrollTo({ top: kraj * (odozdo ? 1 - x : x), behavior: 'instant' })
        x < 1 ? requestAnimationFrame(f) : gotovo()
      }
      requestAnimationFrame(f)
    })
  }
})
console.log(`${sirina} px, procesor ${usporenje}x sporiji:`, await strana.textContent('#ocjena'))
await pregledac.close()
