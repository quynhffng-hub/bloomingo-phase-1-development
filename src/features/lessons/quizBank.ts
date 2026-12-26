import { hanziData, numbersData, pinyinData } from '@/data/content/foundations'
import type { QuizStep } from '@/data/lessons/lessons'
import { findCharacter, RADICAL_CHARACTERS, type CharacterEntry } from '@/features/hanzi/characters'
import { strokeNamesOf, strokeTerms } from '@/features/hanzi/strokeNames'
import { analyseSyllable } from '@/features/pinyin/pronunciation'
import { stripTone, toneOf } from '@/utils/pinyin'
import { makeQuestion, shuffle, type Question, type Rng } from './quizCore'

/**
 * Question bank (added 03/12/2026). Each generator returns EVERY question it can build from the data of
 * one topic, so a run can shuffle and draw from the bank. Only content taught in that topic's lessons is
 * used. Kinds: choice, fill-in (choice with a blank), match, order, listen (needs a device voice).
 */
type Builder = (step: QuizStep, rng: Rng) => Question[]
const q = (x: Question | null) => x
const isQ = (x: Question | null): x is Question => !!x

// ---------- shared pools (taught content only) ----------
type Ex = { hanzi: string; pinyin: string; meaningVi: string }
const ok = (e: { hanzi?: string | null; pinyin?: string | null; meaningVi?: string | null; pendingReview?: boolean } | null | undefined): e is Ex =>
  !!e && !!e.hanzi && !!e.pinyin && !!e.meaningVi && !e.pendingReview
/** Example syllables from the Pinyin lessons (initials, spelling rules, tones). */
const pinyinExamples: Ex[] = (() => {
  const all = [
    ...pinyinData.initials.filter((i) => i.flags.length === 0 || i.flags.every((f) => !f.flagId.endsWith('-example'))).map((i) => i.example),
    ...pinyinData.spellingRules.flatMap((r) => r.examples),
    ...pinyinData.tones.map((t) => t.example),
  ].filter(ok)
  const seen = new Set<string>()
  return all.filter((e) => !seen.has(e.hanzi) && seen.add(e.hanzi))
})()
const singleSyllable = pinyinExamples.filter((e) => [...e.hanzi].length === 1 && !/\s/.test(e.pinyin))
const groupFlagged = (n: number) => pinyinData.initials.some((i) => i.groupNumber === n && i.flags.some((f) => /^P-[jqx]-group$/.test(f.flagId)))
export const groupLabel = (n: number) => {
  const first = pinyinData.initials.find((i) => i.groupNumber === n)
  return groupFlagged(n) || !first ? `Nhóm ${n}` : `Nhóm ${n} – ${first.groupVi}`
}
const TONE_LABEL: Record<number, string> = Object.fromEntries(
  pinyinData.tones.map((t) => [t.tone === 'neutral' ? 0 : t.tone, t.tone === 'neutral' ? 'Thanh nhẹ' : `Thanh ${t.tone} (${t.mark})`]),
)
const INITIAL_SYMBOLS = pinyinData.initials.map((i) => i.symbol)
const FINAL_SYMBOLS = pinyinData.finals.map((f) => f.symbol)

/** Several distinct groups of `n` items drawn from a pool (for match / order questions). */
function sets<T>(pool: T[], n: number, count: number, rng: Rng, key: (t: T) => string): T[][] {
  const out: T[][] = []
  for (let k = 0; k < count; k++) {
    const seen = new Set<string>()
    const s: T[] = []
    for (const t of shuffle(pool, rng)) {
      const id = key(t)
      if (seen.has(id)) continue
      seen.add(id)
      s.push(t)
      if (s.length === n) break
    }
    if (s.length === n) out.push(s)
  }
  return out
}
const match = (id: string, prompt: string, pairs: Array<[string, string]>, explanation: string): Question => ({
  id,
  prompt,
  options: pairs.map((p) => p[0]),
  answerIndex: 1,
  explanation,
  kind: 'match',
  pairs,
})
const order = (id: string, prompt: string, items: string[], explanation: string, promptZh?: string): Question => ({
  id,
  prompt,
  promptZh,
  options: items,
  answerIndex: 1,
  explanation,
  kind: 'order',
})

// ---------- Pinyin: initials ----------
const initialFill: Builder = (_s, rng) =>
  pinyinData.initials
    .flatMap((i) => (ok(i.example) && stripTone(i.example.pinyin.toLowerCase()).startsWith(i.symbol) ? [{ i, e: i.example }] : []))
    .map(({ i, e }) =>
      q(
        makeQuestion(
          `xifl-${i.symbol}`,
          `Điền thanh mẫu còn thiếu: “_${e.pinyin.slice(i.symbol.length)}” (${e.hanzi} – ${e.meaningVi})`,
          i.symbol,
          pinyinData.initials.filter((x) => x.groupNumber === i.groupNumber || x.aspirationPair === i.symbol).map((x) => x.symbol).concat(INITIAL_SYMBOLS),
          `${e.hanzi} đọc là ${e.pinyin}: thanh mẫu “${i.symbol}” (${groupLabel(i.groupNumber)}).`,
          rng,
        ),
      ),
    )
    .filter(isQ)

const initialAspiration: Builder = (_s, rng) =>
  pinyinData.initials
    .filter((i) => i.aspirated === true && i.aspirationPair)
    .flatMap((i) => [
      q(makeQuestion(`xias-${i.symbol}`, `Trong cặp “${i.aspirationPair} – ${i.symbol}”, thanh mẫu nào bật hơi?`, i.symbol, [i.aspirationPair!], `“${i.symbol}” là âm bật hơi; “${i.aspirationPair}” không bật hơi.`, rng)),
      q(makeQuestion(`xian-${i.symbol}`, `Trong cặp “${i.aspirationPair} – ${i.symbol}”, thanh mẫu nào KHÔNG bật hơi?`, i.aspirationPair!, [i.symbol], `“${i.aspirationPair}” không bật hơi; “${i.symbol}” bật hơi.`, rng)),
    ])
    .filter(isQ)

const initialMatch: Builder = (_s, rng) =>
  sets(pinyinData.initials, 4, 6, rng, (i) => String(i.groupNumber)).map((s, k) =>
    match(
      `ximt-${k}`,
      'Nối mỗi thanh mẫu với nhóm của nó',
      s.map((i) => [i.symbol, groupLabel(i.groupNumber)]),
      s.map((i) => `${i.symbol} → nhóm ${i.groupNumber}`).join('; ') + '.',
    ),
  )

const initialListen: Builder = (_s, rng) =>
  pinyinData.initials
    .flatMap((i) => (ok(i.example) && [...i.example.hanzi].length === 1 ? [{ i, e: i.example }] : []))
    .map(({ i, e }) => {
      const x = makeQuestion(`xili-${i.symbol}`, 'Nghe và chọn thanh mẫu đầu tiên của âm tiết', i.symbol, INITIAL_SYMBOLS, `${e.hanzi} – ${e.pinyin} (${e.meaningVi}): thanh mẫu “${i.symbol}”.`, rng)
      return x ? ({ ...x, audio: e.hanzi } as Question) : null
    })
    .filter(isQ)

// ---------- Pinyin: finals ----------
const finalFill: Builder = (_s, rng) =>
  singleSyllable
    .map((e) => ({ e, a: analyseSyllable(e.pinyin) }))
    .filter(({ a }) => a.initial && a.final && a.ruleIds.length === 0)
    .map(({ e, a }) => {
      const fin = pinyinData.finals.find((f) => f.symbol === a.final)!
      return q(
        makeQuestion(
          `xffl-${e.hanzi}`,
          `Điền vận mẫu còn thiếu: “${a.initial}_” (${e.hanzi} – ${e.meaningVi}, ${TONE_LABEL[toneOf(e.pinyin)] ?? ''})`,
          a.final!,
          pinyinData.finals.filter((f) => f.group === fin.group).map((f) => f.symbol).concat(FINAL_SYMBOLS),
          `${e.hanzi} đọc là ${e.pinyin} = ${a.initial} + ${a.final} (${fin.groupVi}).`,
          rng,
        ),
      )
    })
    .filter(isQ)

const finalMatch: Builder = (_s, rng) =>
  sets(pinyinData.finals, Math.min(4, new Set(pinyinData.finals.map((f) => f.group)).size), 6, rng, (f) => f.group).map((s, k) =>
    match(`xfmt-${k}`, 'Nối mỗi vận mẫu với loại vận mẫu', s.map((f) => [f.symbol, f.groupVi]), s.map((f) => `${f.symbol}: ${f.groupVi}`).join('; ') + '.'),
  )

// ---------- Tones ----------
const toneExamples = pinyinData.tones.filter((t) => ok(t.example)).map((t) => ({ t, e: t.example as Ex }))
const toneNumber: Builder = (_s, rng) =>
  singleSyllable
    .filter((e) => TONE_LABEL[toneOf(e.pinyin)])
    .map((e) =>
      q(makeQuestion(`xtnm-${e.hanzi}`, `Âm tiết “${e.pinyin}” (${e.hanzi} – ${e.meaningVi}) mang thanh nào?`, TONE_LABEL[toneOf(e.pinyin)]!, Object.values(TONE_LABEL), `Dấu trên “${e.pinyin}” cho biết: ${TONE_LABEL[toneOf(e.pinyin)]}.`, rng)),
    )
    .filter(isQ)

const toneExample: Builder = (_s, rng) =>
  toneExamples
    .map(({ e }) =>
      q(makeQuestion(`xtex-${e.hanzi}`, `“${e.meaningVi}” — chọn Pinyin đúng (chú ý dấu thanh)`, e.pinyin, toneExamples.map((x) => x.e.pinyin), `${e.hanzi} – ${e.meaningVi}: ${e.pinyin}.`, rng, e.hanzi)),
    )
    .filter(isQ)

const toneListen: Builder = (_s, rng) =>
  [...toneExamples.map((x) => x.e), ...singleSyllable]
    .filter((e, i, all) => all.findIndex((x) => x.hanzi === e.hanzi) === i && TONE_LABEL[toneOf(e.pinyin)])
    .map((e) => {
      const x = makeQuestion(`xtli-${e.hanzi}`, 'Nghe và chọn thanh điệu', TONE_LABEL[toneOf(e.pinyin)]!, Object.values(TONE_LABEL), `${e.hanzi} – ${e.pinyin} (${e.meaningVi}): ${TONE_LABEL[toneOf(e.pinyin)]}.`, rng)
      return x ? ({ ...x, audio: e.hanzi } as Question) : null
    })
    .filter(isQ)

const sandhiRule: Builder = (_s, rng) => {
  const rules = pinyinData.toneSandhi.rules
  return rules
    .flatMap((r) => r.examples.map((e) => ({ r, e })))
    .map(({ r, e }) =>
      q(
        makeQuestion(
          `xsrl-${e.hanzi}`,
          `“${e.hanzi}” (${e.pinyinCitation}) — áp dụng quy tắc nào khi đọc?`,
          r.ruleVi,
          rules.map((x) => x.ruleVi),
          `${e.hanzi} đọc là ${Array.isArray(e.pinyinSpoken) ? e.pinyinSpoken.join(' / ') : e.pinyinSpoken}: ${r.ruleVi}`,
          rng,
        ),
      ),
    )
    .filter(isQ)
}

// ---------- Numbers ----------
const small = numbersData.items.filter((n) => n.number <= 10)
const numberOrder: Builder = (step, rng) => {
  const pool = numbersData.items.filter((n) => n.number >= (step.from ?? 0) && n.number <= (step.to ?? 10))
  return sets(pool, 4, 8, rng, (n) => String(n.number)).map((s, k) => {
    const sorted = [...s].sort((a, b) => a.number - b.number)
    return order(`xnor-${k}`, 'Sắp xếp các số từ nhỏ đến lớn', sorted.map((n) => n.hanzi), sorted.map((n) => `${n.hanzi} = ${n.number}`).join(' < ') + '.')
  })
}
const numberMatch: Builder = (step, rng) => {
  const pool = numbersData.items.filter((n) => n.number >= (step.from ?? 0) && n.number <= (step.to ?? 10))
  return sets(pool, 4, 8, rng, (n) => String(n.number)).map((s, k) =>
    match(`xnmt-${k}`, 'Nối chữ số với chữ Hán', s.map((n) => [String(n.number), n.hanzi]), s.map((n) => `${n.number} = ${n.hanzi} (${n.pinyin})`).join('; ') + '.'),
  )
}
const numberListen: Builder = (step, rng) =>
  numbersData.items
    .filter((n) => n.number >= (step.from ?? 0) && n.number <= (step.to ?? 10))
    .map((n) => {
      const x = makeQuestion(`xnli-${n.number}`, 'Nghe và chọn số đúng', String(n.number), small.concat(numbersData.items.slice(11, 30)).map((m) => String(m.number)), `${n.hanzi} (${n.pinyin}) = ${n.number}.`, rng)
      return x ? ({ ...x, audio: n.hanzi } as Question) : null
    })
    .filter(isQ)
const numberFill: Builder = (_s, rng) =>
  numbersData.items
    .filter((n) => n.number > 20 && n.number % 10 !== 0 && n.number < 100)
    .map((n) => {
      const unit = small[n.number % 10]!
      return q(
        makeQuestion(
          `xnfl-${n.number}`,
          `Điền chữ còn thiếu: ${n.number} = ${n.hanzi.slice(0, -1)}_`,
          unit.hanzi,
          small.slice(1).map((m) => m.hanzi),
          `${n.number} = ${n.hanzi} (${n.pinyin}): hàng đơn vị ${n.number % 10} là ${unit.hanzi}.`,
          rng,
        ),
      )
    })
    .filter(isQ)
const LIFE = [numbersData.time, numbersData.age, numbersData.money.prices, numbersData.dates.examples, numbersData.roomAndHouseNumbers, numbersData.ordinals.examples]
const lifeMeaning: Builder = (_s, rng) => {
  const pool = LIFE.flat()
  return pool
    .map((e) => q(makeQuestion(`xlme-${e.hanzi}`, 'Cụm số này có nghĩa là?', e.meaningVi, pool.map((x) => x.meaningVi), `${e.hanzi} (${e.pinyin}) = ${e.meaningVi}.`, rng, e.hanzi)))
    .filter(isQ)
}

// ---------- Strokes ----------
/** Characters shown in the stroke lessons (basic/compound stroke examples, order rules) with validated names. */
const strokeChars = [
  ...hanziData.basicStrokes.flatMap((s) => s.examples.filter((e) => e.level !== 'advanced').map((e) => e.hanzi)),
  ...hanziData.compoundStrokes.flatMap((s) => s.examples.filter((e) => e.level === 'beginner').map((e) => e.hanzi)),
  ...hanziData.strokeOrderRules.map((r) => r.example.hanzi),
]
  .filter((h): h is string => !!h && [...h].length === 1)
  .filter((h, i, all) => all.indexOf(h) === i)
  .map((h) => ({ h, names: strokeNamesOf(h) }))
  .filter((x): x is { h: string; names: string[] } => !!x.names && x.names.every((n) => !n.includes('|')))
const strokeLabel = (n: string) => {
  const t = strokeTerms(n)[0]!
  return t.vi ? `${n} (${t.vi})` : n
}
const strokeOrderSort: Builder = () =>
  strokeChars
    .filter((x) => x.names.length >= 2 && x.names.length <= 6)
    .map((x) => order(`xsos-${x.h}`, `Sắp xếp các nét của chữ ${x.h} theo đúng thứ tự viết`, x.names.map(strokeLabel), `Thứ tự viết chữ ${x.h}: ${x.names.map((n, i) => `${i + 1}. ${strokeLabel(n)}`).join(', ')}.`, x.h))
const strokeFirst: Builder = (_s, rng) => {
  const all = [...new Set(strokeChars.flatMap((x) => x.names))].map(strokeLabel)
  return strokeChars
    .map((x) => q(makeQuestion(`xsfi-${x.h}`, `Nét đầu tiên khi viết chữ ${x.h} là nét nào?`, strokeLabel(x.names[0]!), all, `Chữ ${x.h} bắt đầu bằng nét ${strokeLabel(x.names[0]!)}; cả chữ có ${x.names.length} nét.`, rng, x.h)))
    .filter(isQ)
}
const strokeMatch: Builder = (_s, rng) =>
  sets(hanziData.basicStrokes, 4, 6, rng, (s) => s.id).map((s, k) =>
    match(`xsmt-${k}`, 'Nối tên nét tiếng Trung với tên tiếng Việt', s.map((x) => [x.nameZh, x.nameVi]), s.map((x) => `${x.nameZh} (${x.pinyin}) = ${x.nameVi}`).join('; ') + '.'),
  )

// ---------- Hanzi & radicals ----------
const radicals = hanziData.radicalsLevel1.filter((r) => r.flags.length === 0 && r.meaningVi)
const radicalLabel = (r: (typeof radicals)[number]) => `${r.radical}${r.forms.length ? `/${r.forms.join('/')}` : ''} (${r.meaningVi})`
const radicalOfChar: Builder = (_s, rng) =>
  radicals
    .flatMap((r) => r.examples.filter((e) => ok(e) && [...e.hanzi!].length === 1).map((e) => ({ r, e: e as Ex })))
    .map(({ r, e }) =>
      q(makeQuestion(`xroc-${e.hanzi}`, `Chữ ${e.hanzi} (${e.meaningVi}) có bộ thủ nào?`, radicalLabel(r), radicals.map(radicalLabel), `${e.hanzi} – ${e.pinyin} (${e.meaningVi}) có bộ ${radicalLabel(r)}.`, rng, e.hanzi)),
    )
    .filter(isQ)
const radicalMatch: Builder = (_s, rng) =>
  sets(radicals, 4, 8, rng, (r) => r.meaningVi!).map((s, k) =>
    match(`xrmt-${k}`, 'Nối bộ thủ với nghĩa', s.map((r) => [r.radical, r.meaningVi!]), s.map((r) => `${r.radical} = ${r.meaningVi}`).join('; ') + '.'),
  )
const radicalChars = (): CharacterEntry[] => RADICAL_CHARACTERS.map((h) => findCharacter(h)).filter((c): c is CharacterEntry => !!c)
const hanziMatch: Builder = (_s, rng) =>
  sets(radicalChars(), 4, 8, rng, (c) => c.meanings[0]!).map((s, k) =>
    match(`xhmt-${k}`, 'Nối chữ Hán với nghĩa', s.map((c) => [c.hanzi, c.meanings[0]!]), s.map((c) => `${c.hanzi} (${c.pinyin}) = ${c.meanings[0]}`).join('; ') + '.'),
  )
const radicalCharPinyin: Builder = (_s, rng) => {
  const list = radicalChars()
  return list
    .map((c) => q(makeQuestion(`xrcp-${c.hanzi}`, 'Chữ này đọc là?', c.pinyin, list.map((x) => x.pinyin), `${c.hanzi} đọc là ${c.pinyin} — ${c.meanings[0]}.`, rng, c.hanzi)))
    .filter(isQ)
}
const hanziListen: Builder = (_s, rng) => {
  const list = radicalChars()
  return list
    .map((c) => {
      const x = makeQuestion(`xhli-${c.hanzi}`, 'Nghe và chọn chữ Hán đúng', c.hanzi, list.map((y) => y.hanzi), `${c.hanzi} – ${c.pinyin} (${c.meanings[0]}).`, rng)
      return x ? ({ ...x, audio: c.hanzi } as Question) : null
    })
    .filter(isQ)
}

export const bankBuilders = {
  'initial-fill': initialFill,
  'initial-aspiration': initialAspiration,
  'initial-match': initialMatch,
  'initial-listen': initialListen,
  'final-fill': finalFill,
  'final-match': finalMatch,
  'tone-number': toneNumber,
  'tone-example': toneExample,
  'tone-listen': toneListen,
  'sandhi-rule': sandhiRule,
  'number-order': numberOrder,
  'number-match': numberMatch,
  'number-listen': numberListen,
  'number-fill': numberFill,
  'life-meaning': lifeMeaning,
  'stroke-order-sort': strokeOrderSort,
  'stroke-first': strokeFirst,
  'stroke-match': strokeMatch,
  'radical-of-char': radicalOfChar,
  'radical-match': radicalMatch,
  'hanzi-match': hanziMatch,
  'radical-char-pinyin': radicalCharPinyin,
  'hanzi-listen': hanziListen,
} satisfies Record<string, Builder>

export type BankGenerator = keyof typeof bankBuilders
export const BANK_GENERATORS = Object.keys(bankBuilders) as BankGenerator[]

/**
 * Topic reviews: which generators make up each topic's review, ordered from recognition (tier 1) to
 * application (tier 3). Listening generators are kept separate (they need a device voice).
 */
export const TOPIC_REVIEWS = {
  initials: [['initial-group', 1], ['initial-example', 1], ['initial-aspiration', 2], ['initial-fill', 2], ['initial-match', 2], ['initial-pair', 3]],
  finals: [['final-group', 1], ['final-match', 2], ['final-fill', 2], ['spelling-example', 3]],
  tones: [['tone-mark', 1], ['tone-number', 1], ['tone-contour', 2], ['tone-example', 2], ['sandhi-spoken', 3], ['sandhi-rule', 3]],
  numbers: [['number-hanzi', 1], ['hanzi-pinyin', 1], ['number-match', 2], ['number-fill', 2], ['number-order', 3], ['life-meaning', 3], ['unit-meaning', 2]],
  strokes: [['stroke-name', 1], ['stroke-match', 2], ['compound-stroke-name', 2], ['stroke-first', 2], ['order-rule', 3], ['stroke-order-sort', 3]],
  hanzi: [['radical-meaning', 1], ['hanzi-meaning', 1], ['radical-char-pinyin', 1], ['radical-match', 2], ['hanzi-match', 2], ['radical-of-char', 2], ['confusable', 3], ['meaning-hanzi', 3]],
} as const satisfies Record<string, ReadonlyArray<readonly [string, 1 | 2 | 3]>>
export type ReviewTopic = keyof typeof TOPIC_REVIEWS
export const REVIEW_TOPICS = Object.keys(TOPIC_REVIEWS) as ReviewTopic[]
export const LISTEN_GENERATORS: Record<string, BankGenerator> = { initials: 'initial-listen', tones: 'tone-listen', numbers: 'number-listen', hanzi: 'hanzi-listen' }
