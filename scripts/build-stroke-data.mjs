// Copies stroke-order data for every Han character used in data/*.json from the
// `hanzi-writer-data` package (derived from Make Me a Hanzi; Arphic Public License)
// into public/strokes/, plus the unaltered license file and a compact index.
// Run: npm run data:strokes
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const pkgDir = dirname(require.resolve('hanzi-writer-data/package.json'))
const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
const outDir = join(root, 'public', 'strokes')

const han = /\p{Script=Han}/u
// ASCII file names (code point in hex, e.g. 一 → 4e00.json): Chinese file names get garbled by some
// unzip tools (Windows Explorer), which made the app fail to load stroke data.
const strokeFileName = (ch) => `${ch.codePointAt(0).toString(16)}.json`
const chars = new Set()
for (const f of readdirSync(join(root, 'data')).filter((f) => f.endsWith('.json') && !['stroke_index.json', 'stroke_names.json'].includes(f))) {
  for (const ch of readFileSync(join(root, 'data', f), 'utf8')) if (han.test(ch)) chars.add(ch)
}

rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })
const strokeCounts = {}
const missing = []
for (const ch of [...chars].sort()) {
  const src = join(pkgDir, `${ch}.json`)
  if (!existsSync(src)) {
    missing.push(ch)
    continue
  }
  const data = JSON.parse(readFileSync(src, 'utf8'))
  writeFileSync(join(outDir, strokeFileName(ch)), JSON.stringify(data))
  strokeCounts[ch] = data.strokes.length
}
copyFileSync(join(pkgDir, 'ARPHICPL.TXT'), join(outDir, 'ARPHICPL.TXT'))

writeFileSync(
  join(root, 'data', 'stroke_index.json'),
  JSON.stringify(
    {
      meta: {
        source: `${pkg.name}@${pkg.version}`,
        origin: 'Make Me a Hanzi (github.com/skishore/makemeahanzi), graphics derived from Arphic PL fonts',
        license: 'Arphic Public License — public/strokes/ARPHICPL.TXT (unaltered)',
        note: 'Stroke order/shape data from an external open dataset; cross-checked against the source rules in tests (strokeData.test.ts).',
        characters: Object.keys(strokeCounts).length,
        missing,
      },
      strokeCounts,
    },
    null,
    1,
  ) + '\n',
)
console.log(`stroke data: ${Object.keys(strokeCounts).length} characters, ${missing.length} missing ${missing.join('')}`)

// ---------- Stroke names (cnchar-order, MIT) ----------
// The package's data is read as text (JSON.parse of the embedded tables) — its code is never executed.
// Names are kept only when (1) the stroke count matches the Make Me a Hanzi data and (2) the start
// direction of each stroke's median agrees with its name (横 → right, 竖 → down, 撇 → down-left …).
// Ambiguous codes are resolved by measuring the median; unresolvable pairs stay as "A|B".
const cncharDir = dirname(require.resolve('cnchar-order/package.json'))
const cncharPkg = JSON.parse(readFileSync(join(cncharDir, 'package.json'), 'utf8'))
const minJs = readFileSync(join(cncharDir, 'cnchar.order.min.js'), 'utf8')
const tables = [...minJs.matchAll(/JSON\.parse\('(\{.*?\})'\)/gs)].map((m) => JSON.parse(m[1]))
const letters = tables.find((t) => t.j && typeof t.j === 'object')
const orders = tables.find((t) => typeof t['水'] === 'string')
if (!letters || !orders) throw new Error('cnchar-order data tables not found')

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
const pathLen = (m) => m.slice(1).reduce((s, p, i) => s + dist(m[i], p), 0)
const vec = (m) => [m.at(-1)[0] - m[0][0], m.at(-1)[1] - m[0][1]]
function prefixVec(m, frac) {
  const total = pathLen(m)
  let acc = 0
  for (let i = 0; i < m.length - 1; i++) {
    acc += dist(m[i], m[i + 1])
    if (acc >= frac * total) return [m[i + 1][0] - m[0][0], m[i + 1][1] - m[0][1]]
  }
  return vec(m)
}
// Coordinates: 1024 box, y grows upward.
const DIR_OK = {
  横: ([dx, dy]) => dx > 0 && Math.abs(dy) < 0.6 * dx,
  竖: ([dx, dy]) => dy < 0 && Math.abs(dx) < 0.6 * Math.abs(dy),
  撇: ([dx, dy]) => dy < 0 && dx < 0.2 * Math.abs(dy),
  捺: ([dx, dy]) => dx > 0 && dy < 0,
  提: ([dx, dy]) => dx > 0 && dy > 0,
}
function resolveName(code, median) {
  const name = letters[code].name
  if (code === 'd') return '点' // cnchar "点2": a dot written like a short rising stroke
  if (code === 'e') {
    // 横撇 vs 横钩: length of the part after the right-most point compared with the horizontal part
    const i = median.reduce((best, p, k) => (p[0] > median[best][0] ? k : best), 0)
    return pathLen(median.slice(i)) < 0.45 * pathLen(median.slice(0, i + 1)) ? '横钩' : '横撇'
  }
  if (code === 'y') {
    const [dx, dy] = vec(median)
    return Math.abs(dy) > 0.9 * Math.abs(dx) ? '斜钩' : '卧钩'
  }
  return name
}
function checkDirection(name, median) {
  const first = name.split('|')[0]
  const head = first[0]
  if (head === '点') return pathLen(median) < 420
  const ok = DIR_OK[head]
  if (!ok) return true
  const candidates = first.length > 1 ? [0.12, 0.2, 0.3].map((f) => prefixVec(median, f)) : [vec(median)]
  return candidates.some(ok)
}
const strokeNames = {}
const nameIssues = {}
for (const ch of Object.keys(strokeCounts)) {
  const code = orders[ch]
  if (!code) {
    nameIssues[ch] = 'no-cnchar-data'
    continue
  }
  const { medians } = JSON.parse(readFileSync(join(outDir, strokeFileName(ch)), 'utf8'))
  if ([...code].length !== medians.length) {
    nameIssues[ch] = `count ${[...code].length} != ${medians.length}`
    continue
  }
  const names = [...code].map((c, i) => resolveName(c, medians[i]))
  const bad = names.findIndex((n, i) => !checkDirection(n, medians[i]))
  if (bad >= 0) nameIssues[ch] = `direction of stroke ${bad + 1} (${names[bad]}) does not match`
  else strokeNames[ch] = names
}
writeFileSync(
  join(root, 'data', 'stroke_names.json'),
  JSON.stringify(
    {
      meta: {
        source: `${cncharPkg.name}@${cncharPkg.version} (MIT) — stroke codes per character`,
        validation: 'Kept only when the stroke count equals Make Me a Hanzi and each stroke start direction matches its name; 横撇/横钩 and 斜钩/卧钩 resolved by measuring the median; other ambiguous pairs kept as "A|B".',
        characters: Object.keys(strokeNames).length,
        withoutNames: nameIssues,
      },
      names: strokeNames,
    },
    null,
    1,
  ) + '\n',
)
console.log(`stroke names: ${Object.keys(strokeNames).length} characters, ${Object.keys(nameIssues).length} without names`)
