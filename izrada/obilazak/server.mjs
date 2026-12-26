// Vite iz Astro paketa služi scenu i slike samo dok skripta radi.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'

export async function otvori(kuca) {
  const izAstra = createRequire(createRequire(import.meta.url).resolve('astro/package.json'))
  const { createServer } = await import(pathToFileURL(izAstra.resolve('vite')).href)
  const s = await createServer({
    configFile: false,
    root: process.cwd(),
    logLevel: 'error',
    cacheDir: 'node_modules/.vite-obilazak',
    server: { port: 0, hmr: false, watch: null },
    optimizeDeps: { entries: ['izrada/obilazak/index.html'] },
  })
  await s.listen()
  const osnova = s.resolvedUrls.local[0]
  const b = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] })
  const strana = async () => {
    const p = await b.newPage()
    p.on('pageerror', (e) => console.error(e.message))
    p.on('crash', () => {
      console.error('stranica pala (memorija)')
      process.exit(1)
    })
    await p.goto(`${osnova}izrada/obilazak/index.html?kuca=${kuca}`)
    await p.waitForFunction(() => document.title === 'gotovo', null, { timeout: 45000 })
    return p
  }
  return {
    strana,
    zatvori: async () => {
      await b.close()
      await s.close()
    },
  }
}
