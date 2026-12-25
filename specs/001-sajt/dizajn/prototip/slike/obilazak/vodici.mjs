import { chromium } from '@playwright/test'
import fs from 'node:fs'
const K = JSON.parse(fs.readFileSync('kadrovi.json'))
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const p = await b.newPage({ viewport: { width: 1536, height: 864 } })
for (const [i, k] of Object.entries(K)) { await p.goto('http://localhost:4640/proba/vodic-put.html?k=' + encodeURIComponent(JSON.stringify(k))); await p.waitForFunction(() => document.title === 'gotovo', { timeout: 15000 }); await p.screenshot({ path: `vodic-${i}.png` }) }
await b.close()
