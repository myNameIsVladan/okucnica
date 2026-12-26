// Pravi PDF nacrta za svaku kuću, na oba jezika, štampanjem stranice nacrta iz izgrađenog sajta.
// Pokretanje: pnpm build && node izrada/nacrti.mjs [kuca], pa ponovo pnpm build da fajlovi uđu u dist.
import { spawn } from 'node:child_process'
import { mkdir, stat } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { chromium } from '@playwright/test'

// sharp dolazi uz astro
const odAstra = createRequire(createRequire(import.meta.url).resolve('astro/package.json'))
const sharp = odAstra('sharp')

const PORT = 4668
const KUCE = process.argv.length > 2 ? process.argv.slice(2) : ['lipa', 'dunja', 'orah', 'breza']
const server = spawn(process.execPath, ['dist/server/entry.mjs'], {
  env: { ...process.env, PORT: String(PORT), HOST: 'localhost' },
  stdio: 'ignore',
})
const adresa = `http://localhost:${PORT}`
for (let i = 0; i < 50; i++) {
  if (
    await fetch(adresa).then(
      (o) => o.ok,
      () => false,
    )
  )
    break
  await new Promise((r) => setTimeout(r, 200))
}
const pregledac = await chromium.launch({ channel: 'chrome' })
try {
  const strana = await pregledac.newPage()
  // Chrome u PDF stavlja webp bez sažimanja, a jpg prenosi takav kakav je
  await strana.route('**/media/**/*.webp', async (r) => {
    const o = await r.fetch()
    const body = await sharp(await o.body())
      .jpeg({ quality: 84 })
      .toBuffer()
    await r.fulfill({ body, contentType: 'image/jpeg' })
  })
  for (const jezik of ['', '/en'])
    for (const kuca of KUCE) {
      await strana.goto(`${adresa}${jezik}/nacrt/${kuca}`, { waitUntil: 'networkidle' })
      await strana.evaluate(() => document.fonts.ready)
      const put = `public${jezik}/nacrti/${kuca}.pdf`
      await mkdir(`public${jezik}/nacrti`, { recursive: true })
      await strana.pdf({ path: put, preferCSSPageSize: true, printBackground: true })
      console.log(put, Math.round((await stat(put)).size / 1024), 'KB')
    }
} finally {
  await pregledac.close()
  server.kill()
}
