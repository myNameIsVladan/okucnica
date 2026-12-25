// node izrada/objava-demo.mjs : pravi build/okucnica-demo, paket za Vercel (samo demo, upit se nikome ne šalje)
// Objava ide posebno i samo uz Vladanovo „da“: cd build/okucnica-demo && npx vercel deploy --prod --yes
import { execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'

const ADRESA = 'https://okucnica-demo.vercel.app'
const PAKET = 'build/okucnica-demo'

execSync('pnpm exec astro build --outDir build/demo-izvor', {
  stdio: 'inherit',
  env: { ...process.env, SAJT_ADRESA: ADRESA, INDEKSIRANJE: 'ne' },
})
// .vercel ostaje, jer pamti na koji projekat paket ide
for (const dio of ['public', 'api', 'vercel.json']) rmSync(`${PAKET}/${dio}`, { recursive: true, force: true })
mkdirSync(`${PAKET}/api`, { recursive: true })
cpSync('build/demo-izvor/client', `${PAKET}/public`, { recursive: true })
for (const probno of ['proba-skrola.html', 'proba'])
  if (existsSync(`${PAKET}/public/${probno}`)) rmSync(`${PAKET}/public/${probno}`, { recursive: true })
// podaci iz obrasca se ne čitaju i ne zapisuju
writeFileSync(
  `${PAKET}/api/upit.mjs`,
  "export const POST = () => Response.json({ ok: true, demo: true }, { headers: { 'cache-control': 'no-store' } })\n",
)
writeFileSync(
  `${PAKET}/vercel.json`,
  `${JSON.stringify(
    {
      outputDirectory: 'public',
      cleanUrls: true,
      trailingSlash: false,
      headers: [
        { source: '/(.*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
        { source: '/_astro/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      ],
    },
    null,
    2,
  )}\n`,
)
