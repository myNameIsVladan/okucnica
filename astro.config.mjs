import node from '@astrojs/node'
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: process.env.SAJT_ADRESA || 'http://localhost:4660',
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'never',
  // stil je u samoj stranici, da kuća na sporoj mreži ne čeka još jedan zahtjev
  build: { format: 'file', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
})
