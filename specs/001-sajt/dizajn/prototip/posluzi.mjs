// node posluzi.mjs [port] : lokalni pregled probe (sa sažimanjem, kao na pravom serveru)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url'
const K = path.dirname(fileURLToPath(import.meta.url)), P = +(process.argv[2] || 4640), H = process.argv[3] || '127.0.0.1'
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.u16': 'application/octet-stream' }
const kes = new Map()
http.createServer((q, o) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { o.writeHead(302, { location: '/index.html' }).end(); return } if (u.endsWith('/')) u += 'index.html'
  const d = path.join(K, u); if (!/^(proba|zajednicko|ekrani)[\\/]|^(index|tokeni|pravac-[ab])\.(html|css|js)$/.test(path.relative(K, d))) return o.writeHead(404).end('nema')
  fs.stat(d, (e, s) => { if (e) return o.writeHead(404).end('nema'); const x = path.extname(d), h = { 'content-type': T[x] || 'application/octet-stream', 'cache-control': 'no-cache' }, k = d + s.mtimeMs
    if (!['.html', '.js', '.json', '.u16'].includes(x)) { o.writeHead(200, h); return fs.createReadStream(d).pipe(o) }
    let b = kes.get(k); if (!b) { b = zlib.brotliCompressSync(fs.readFileSync(d), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }); kes.set(k, b) } o.writeHead(200, { ...h, ...(/\bbr\b/.test(q.headers['accept-encoding'] || '') && { 'content-encoding': 'br' }) }); o.end(/\bbr\b/.test(q.headers['accept-encoding'] || '') ? b : fs.readFileSync(d)) })
}).listen(P, H, () => console.log(`http://${H}:${P}/`))
