#!/usr/bin/env node
/*
 * DM Companion home server.
 *
 * iPhones won't let the app (served over https) talk to a plain http:// AI server. This little server
 * runs on the computer with the AI and serves the app over plain http on your home Wi-Fi, so the phone
 * can talk to the AI with no https, Tailscale or settings:
 *
 *   /dnd-dm-companion/…  the app, fetched from GitHub Pages and kept in a folder next to this file
 *                        (so it still opens when the internet is down)
 *   /v1/…                passed on to Ollama (or LM Studio) on this computer
 *
 * Needs Node.js 18 or newer (nodejs.org). Run:   node dm-home-server.mjs
 * Options:   --port 8080   --ai http://127.0.0.1:11434   (LM Studio: --ai http://127.0.0.1:1234)
 */
import http from 'node:http'
import os from 'node:os'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const VERSION = 1

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback
}
const APP = arg('from', 'https://unjamiebale.github.io').replace(/\/+$/, '')
const BASE = '/dnd-dm-companion/'
const PORT = Number(arg('port', process.env.PORT || 8080))
const AI = arg('ai', process.env.DM_AI || 'http://127.0.0.1:11434').replace(/\/+$/, '')
const CACHE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dm-companion-files')

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.wasm': 'application/wasm',
  '.gz': 'application/gzip', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.webp': 'image/webp',
}

/** "/dnd-dm-companion/assets/x.js" → a file in the cache folder, or null for anything that tries to leave it. */
function cacheFile(urlPath) {
  let rel = decodeURIComponent(urlPath.slice(BASE.length))
  if (rel === '' || rel.endsWith('/')) rel += 'index.html'
  const file = path.resolve(CACHE, rel)
  return file.startsWith(CACHE + path.sep) ? file : null
}

/** One file of the app: fresh from the internet when possible, else the saved copy. */
async function appFile(urlPath) {
  const file = cacheFile(urlPath)
  if (!file) return { status: 400, body: Buffer.from('Bad path') }
  try {
    const res = await fetch(APP + urlPath, { signal: AbortSignal.timeout(8000) })
    if (res.ok) {
      const body = Buffer.from(await res.arrayBuffer())
      await fs.mkdir(path.dirname(file), { recursive: true })
      await fs.writeFile(file, body)
      return { status: 200, body, type: res.headers.get('content-type') }
    }
    if (res.status === 404) return { status: 404, body: Buffer.from('Not found') }
  } catch {
    // Offline: use the saved copy.
  }
  try {
    return { status: 200, body: await fs.readFile(file) }
  } catch {
    return { status: 502, body: Buffer.from('This part of the app isn’t saved yet, and the internet can’t be reached.') }
  }
}

/** Save every file of the app in the background, so it all works later with no internet. */
async function saveWholeApp() {
  try {
    const { body, status } = await appFile(`${BASE}sw.js`)
    if (status !== 200) return
    const files = [...new Set([...body.toString().matchAll(/url:"([^"]+)"/g)].map((m) => m[1]))]
    let saved = 0
    const ocr = ['worker.min.js', 'tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js', 'eng.traineddata.gz'].map((f) => `ocr/${f}`)
    for (const f of [...files, ...ocr]) if ((await appFile(BASE + f)).status === 200) saved++
    console.log(`${saved} app files ready for use without internet.`)
  } catch (err) {
    console.log(`Couldn’t save the app for offline use yet (${err.message}).`)
  }
}

/** Pass a /v1 request on to the AI. The AI sees it as coming from this computer, so it needs no settings. */
function toAi(req, res) {
  const target = new URL(req.url, AI)
  const headers = { ...req.headers, host: target.host }
  delete headers.origin
  delete headers.referer
  const up = http.request(target, { method: req.method, headers }, (r) => {
    res.writeHead(r.statusCode ?? 502, r.headers)
    r.pipe(res)
  })
  up.on('error', (err) => {
    if (res.headersSent) return res.destroy()
    res.writeHead(502, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: { message: `The home server couldn’t reach the AI at ${AI} (${err.code || err.message}). Is Ollama running on this computer?` } }))
  })
  req.pipe(up)
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://x')
  try {
    if (url.pathname.startsWith('/v1/')) return toAi(req, res)
    if (url.pathname === '/home-server.json') {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      return res.end(JSON.stringify({ app: 'dm-companion-home', version: VERSION, ai: AI }))
    }
    if (url.pathname === '/' || url.pathname === BASE.slice(0, -1)) {
      res.writeHead(302, { Location: BASE })
      return res.end()
    }
    if (!url.pathname.startsWith(BASE) || (req.method !== 'GET' && req.method !== 'HEAD')) {
      res.writeHead(404)
      return res.end()
    }
    const f = await appFile(url.pathname)
    const type = f.type || TYPES[path.extname(cacheFile(url.pathname) ?? '')] || 'application/octet-stream'
    res.writeHead(f.status, { 'Content-Type': type, 'Content-Length': f.body.length, 'Cache-Control': 'no-cache' })
    res.end(req.method === 'HEAD' ? undefined : f.body)
  } catch (err) {
    if (!res.headersSent) res.writeHead(500)
    res.end(String(err))
  }
})
server.requestTimeout = 0 // a small model on a slow computer can take minutes to answer
server.headersTimeout = 60_000

server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Try: node dm-home-server.mjs --port 8081` : err.message)
  process.exit(1)
})

server.listen(PORT, '0.0.0.0', async () => {
  const ips = Object.values(os.networkInterfaces())
    .flat()
    .filter((a) => a && a.family === 'IPv4' && !a.internal)
    .map((a) => a.address)
  console.log('\nDM Companion home server is running. On your phone (same Wi-Fi), open Safari and go to:\n')
  console.log(`   http://${os.hostname().toLowerCase()}.local:${PORT}`)
  for (const ip of ips) console.log(`   http://${ip}:${PORT}`)
  console.log('\nUse the same address every time: the app keeps its characters and campaigns per address.')
  try {
    const r = await fetch(`${AI}/v1/models`, { signal: AbortSignal.timeout(4000) })
    const ids = ((await r.json()).data ?? []).map((m) => m.id)
    console.log(`\nAI at ${AI}: ${ids.length ? ids.join(', ') : 'running, but no models yet (try: ollama pull qwen3-vl:2b)'}`)
  } catch {
    console.log(`\nCan’t reach the AI at ${AI} yet. Start Ollama (or LM Studio’s server, with --ai http://127.0.0.1:1234).`)
  }
  console.log('Keep this window open while you play. Press Ctrl+C to stop.\n')
  void saveWholeApp()
})
