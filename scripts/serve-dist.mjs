// Serves the prebuilt app in dist/ with Node.js only — no `npm install` needed.
// SPA fallback: unknown paths return index.html so deep links (/bai-hoc/…) work.
// Usage: node scripts/serve-dist.mjs [port]   (default 4173; listens on all interfaces for phones on the same Wi-Fi)
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('../dist', import.meta.url)))
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173)
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.TXT': 'text/plain; charset=utf-8',
  '.mp3': 'audio/mpeg',
}

if (!existsSync(join(root, 'index.html'))) {
  console.error('Không tìm thấy dist/index.html. Hãy chạy "npm run build" trước (cần npm install).')
  process.exit(1)
}

createServer((req, res) => {
  let path
  try {
    path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)
  } catch {
    res.writeHead(400).end()
    return
  }
  let file = normalize(join(root, path))
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(403).end()
    return
  }
  const isFile = existsSync(file) && statSync(file).isFile()
  if (!isFile) {
    // Missing asset files are real 404s; page routes fall back to the app.
    if (extname(path)) {
      res.writeHead(404).end('Not found')
      return
    }
    file = join(root, 'index.html')
  }
  const type = TYPES[extname(file)] ?? 'application/octet-stream'
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': file.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache' })
  createReadStream(file).pipe(res)
}).listen(port, '0.0.0.0', () => {
  console.log(`Bloomingo đang chạy:\n  Máy tính:   http://localhost:${port}/`)
  for (const list of Object.values(networkInterfaces()))
    for (const a of list ?? []) if (a.family === 'IPv4' && !a.internal) console.log(`  Điện thoại: http://${a.address}:${port}/`)
  console.log('Nhấn Ctrl+C để dừng.')
})
