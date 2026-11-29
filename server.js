const http = require('http')
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, 'web-build')
const PORT = process.env.PORT || 3000

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
}

function safeJoin(root, urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0])
  const resolved = path.normalize(path.join(root, decoded))
  if (!resolved.startsWith(root)) return root
  return resolved
}

const server = http.createServer((req, res) => {
  const reqPath = req.url.split('?')[0]

  // try exact file, then `.html`, then `/index.html` in directory, then SPA fallback
  const candidates = []
  let p = safeJoin(ROOT, reqPath)

  if (reqPath === '/' || reqPath === '') {
    candidates.push(path.join(ROOT, 'index.html'))
  } else {
    candidates.push(p)
    candidates.push(p + '.html')
    candidates.push(path.join(p, 'index.html'))
  }

  const sendFile = (file) => {
    const ext = path.extname(file).toLowerCase()
    const type = MIME[ext] || 'application/octet-stream'
    res.writeHead(200, { 'Content-Type': type })
    fs.createReadStream(file).pipe(res)
  }

  const tryNext = (i) => {
    if (i >= candidates.length) {
      // SPA fallback
      const fallback = path.join(ROOT, 'index.html')
      if (fs.existsSync(fallback)) {
        sendFile(fallback)
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' })
        res.end('Not found')
      }
      return
    }
    const file = candidates[i]
    fs.stat(file, (err, stat) => {
      if (!err && stat.isFile()) {
        sendFile(file)
      } else {
        tryNext(i + 1)
      }
    })
  }

  tryNext(0)
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`AwaazCare web prototype running at http://localhost:${PORT}`)
})
