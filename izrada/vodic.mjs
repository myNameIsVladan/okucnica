// node izrada/vodic.mjs <izlaz.png> <širina> <visina> '<kadar kao JSON>' [...] : 3D vodič za sliku prostorije, bez servera
import { existsSync } from 'node:fs'
import { extname } from 'node:path'
import { chromium } from '@playwright/test'

const PROTOTIP = 'specs/001-sajt/dizajn/prototip'
const VRSTA = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
}
const a = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] })
const p = await b.newPage()
p.on('pageerror', (e) => console.error(e.message))
await p.route('http://hod.test/**', (r) => {
  const put = PROTOTIP + new URL(r.request().url()).pathname
  return existsSync(put) ? r.fulfill({ path: put, contentType: VRSTA[extname(put)] }) : r.fulfill({ status: 404 })
})
for (let i = 0; i + 3 < a.length; i += 4) {
  const [izlaz, w, h, k] = a.slice(i, i + 4)
  await p.setViewportSize({ width: Number(w), height: Number(h) })
  await p.goto(`http://hod.test/proba/vodic-put.html?w=${w}&h=${h}&k=${encodeURIComponent(k)}`)
  await p.waitForFunction(() => document.title === 'gotovo', null, { timeout: 20000 })
  await p.screenshot({ path: izlaz })
}
await b.close()
