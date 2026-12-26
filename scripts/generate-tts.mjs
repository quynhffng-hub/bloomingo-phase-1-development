// Generates Mandarin TTS audio (female + male voices) for every Chinese text in data/*.json
// with Google Cloud Text-to-Speech, writes public/audio/tts/<voice>/<sha1>.mp3 and
// data/audio_manifest.json. The key is read from GOOGLE_TTS_API_KEY at build time only;
// it is never bundled into the client. Re-running skips files that already exist.
//   GOOGLE_TTS_API_KEY=... npm run data:tts            (all texts)
//   GOOGLE_TTS_API_KEY=... npm run data:tts -- --limit 20
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const API = 'https://texttospeech.googleapis.com/v1'
const key = process.env.GOOGLE_TTS_API_KEY
if (!key) {
  console.error('GOOGLE_TTS_API_KEY is not set — no audio generated. The app keeps audio buttons hidden.')
  process.exit(1)
}
const limitArg = process.argv.indexOf('--limit')
const limit = limitArg > 0 ? Number(process.argv[limitArg + 1]) : Infinity
const headers = { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key }

// 1. Texts: Chinese strings from verified data files (hanzi / simplified / exampleZh / zh fields).
const han = /\p{Script=Han}/u
const texts = new Set()
const visit = (node) => {
  if (Array.isArray(node)) return node.forEach(visit)
  if (!node || typeof node !== 'object') return
  if (node.pendingReview) return
  for (const k of ['hanzi', 'simplified', 'exampleZh', 'zh']) {
    const v = node[k]
    if (typeof v === 'string' && han.test(v) && v.length <= 60) texts.add(v.trim())
  }
  Object.values(node).forEach(visit)
}
for (const f of readdirSync(join(root, 'data')).filter((f) => f.endsWith('.json') && !['audio_manifest.json', 'stroke_index.json', 'content_flags.json'].includes(f)))
  visit(JSON.parse(readFileSync(join(root, 'data', f), 'utf8')))

// 2. Voices: pick one female and one male cmn-CN voice from the provider's own list (prefer Wavenet).
const voicesRes = await fetch(`${API}/voices?languageCode=cmn-CN`, { headers })
if (!voicesRes.ok) throw new Error(`voices: HTTP ${voicesRes.status} ${await voicesRes.text()}`)
const { voices = [] } = await voicesRes.json()
const choose = (gender) =>
  voices.filter((v) => v.ssmlGender === gender && v.languageCodes.includes('cmn-CN')).sort((a, b) => Number(b.name.includes('Wavenet')) - Number(a.name.includes('Wavenet')) || a.name.localeCompare(b.name))[0]?.name ?? null
const voiceNames = { female: choose('FEMALE'), male: choose('MALE') }
console.log('voices:', voiceNames)

// 3. Synthesize.
const manifestPath = join(root, 'data', 'audio_manifest.json')
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
let made = 0
for (const text of [...texts].sort().slice(0, limit)) {
  const file = `${createHash('sha1').update(text).digest('hex').slice(0, 16)}.mp3`
  for (const [voice, name] of Object.entries(voiceNames)) {
    if (!name) continue
    const dir = join(root, 'public', 'audio', 'tts', voice)
    mkdirSync(dir, { recursive: true })
    const out = join(dir, file)
    if (!existsSync(out)) {
      const res = await fetch(`${API}/text:synthesize`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ input: { text }, voice: { languageCode: 'cmn-CN', name }, audioConfig: { audioEncoding: 'MP3', speakingRate: 0.85 } }),
      })
      if (!res.ok) throw new Error(`synthesize "${text}": HTTP ${res.status} ${await res.text()}`)
      writeFileSync(out, Buffer.from((await res.json()).audioContent, 'base64'))
      made++
    }
    ;(manifest.items[text] ??= {})[voice] = file
  }
}
manifest.meta.voices = voiceNames
manifest.meta.generatedAt = new Date().toISOString()
manifest.meta.reviewStatus = 'machine-generated-unreviewed'
writeFileSync(manifestPath, JSON.stringify(manifest, null, 1) + '\n')
console.log(`texts: ${texts.size}, new files: ${made}`)
