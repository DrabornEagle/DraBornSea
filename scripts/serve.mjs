import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname } from 'node:path'
const root = resolve(import.meta.dirname, '../web')
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.txt': 'text/plain',
}
export function serve(port = 8088) {
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname.replace(/^\/DraBornSea\/?/, '/')
    const file = resolve(root, '.' + (path.endsWith('/') ? path + 'index.html' : path))
    if (!file.startsWith(root + '/') || !types[extname(file)]) return res.writeHead(404).end()
    try {
      const data = await readFile(file)
      res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-store' })
      res.end(data)
    } catch {
      res.writeHead(404).end()
    }
  })
  return server.listen(port, '127.0.0.1', () => console.log('DraBornSea • http://127.0.0.1:' + port))
}
if (import.meta.main) serve()
