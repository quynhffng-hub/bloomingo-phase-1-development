import { hanziData, numbersData, pinyinData } from '@/data/content/foundations'
import { conversationLines, findLine, type ConversationLine, type ConversationTopic } from '@/data/content/conversation'
import { verifiedVocabulary } from '@/data/content/vocabulary'
import { shuffle, type OptionNote, type Question, type Rng } from '@/features/lessons/quiz'
import { beginnerCharacters, type CharacterEntry } from '@/features/hanzi/characters'
import { vocabLibrary } from '@/features/vocabulary/library'
import { stripTone } from '@/utils/pinyin'

/**
 * Round builders for the learning games. Every prompt, answer and distractor comes from verified data
 * (data/*.json via the existing indexes); the games only add Vietnamese UI framing.
 */
const pickDistinct = <T,>(pool: T[], n: number, rng: Rng, key: (t: T) => string, exclude: string[] = []) => {
  const seen = new Set(exclude)
  const out: T[] = []
  for (const t of shuffle(pool, rng)) {
    const k = key(t)
    if (seen.has(k)) continue
    seen.add(k)
    out.push(t)
    if (out.length === n) break
  }
  return out
}

// ---------- Pinyin/meaning for Chinese answer options ----------
/**
 * Every note comes from the same record as the Chinese text (sentence, word token, number or library item);
 * a word that has more than one reading across the data is left without Pinyin rather than guessed.
 */
const sentenceNotes = new Map<string, OptionNote>()
const tokenReadings = new Map<string, Set<string>>()
function addSentence(zh: string, pinyin: string, vi: string) {
  if (!sentenceNotes.has(zh)) sentenceNotes.set(zh, { pinyin, vi })
}
for (const l of conversationLines) {
  addSentence(l.zh, l.pinyin, l.vi)
  for (const t of l.tokens) if (/\p{Script=Han}/u.test(t.zh)) (tokenReadings.get(t.zh) ?? tokenReadings.set(t.zh, new Set()).get(t.zh)!).add(t.pinyin.toLowerCase())
}
for (const n of numbersData.items) if (!sentenceNotes.has(n.hanzi)) sentenceNotes.set(n.hanzi, { pinyin: n.pinyin, vi: String(n.number) })
const libraryNote = new Map(vocabLibrary.map((v) => [v.hanzi, { pinyin: v.pinyin, vi: v.meaningVi }]))
/** Unambiguous Pinyin of a word token (null when the data has several readings). */
export const tokenPinyin = (zh: string) => {
  const r = tokenReadings.get(zh)
  return r && r.size === 1 ? [...r][0]! : null
}
export function noteFor(zh: string): OptionNote | null {
  const s = sentenceNotes.get(zh)
  if (s) return s
  const lib = libraryNote.get(zh)
  const py = tokenPinyin(zh)
  if (lib && (!py || py === lib.pinyin.toLowerCase())) return lib
  return py ? { pinyin: py } : null
}
/** Adds Pinyin/meaning notes to the Chinese options of a question. */
export function annotate(q: Question, overrides: Record<string, OptionNote> = {}): Question {
  if (!q.options.some((o) => /\p{Script=Han}/u.test(o))) return q
  return { ...q, optionNotes: q.options.map((o) => overrides[o] ?? noteFor(o)) }
}

function choice(id: string, prompt: string, correct: string, distractors: string[], explanation: string, rng: Rng, promptZh?: string): Question | null {
  const ds = [...new Set(distractors.filter((d) => d && d !== correct))]
  if (ds.length === 0) return null
  const options = shuffle([correct, ...ds], rng)
  return { id, prompt, promptZh, options, answerIndex: options.indexOf(correct), explanation }
}

// ---------- Tone Garden ----------
const TONE_LABEL: Record<string, string> = Object.fromEntries(
  pinyinData.tones.map((t) => [String(t.tone === 'neutral' ? 0 : t.tone), t.tone === 'neutral' ? 'Thanh nhẹ' : `Thanh ${t.tone} (${t.mark})`]),
)
/** Single syllables with a known tone from the character catalogue (citation Pinyin from the references). */
const toneItems = beginnerCharacters.filter((c) => /^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+$/i.test(c.pinyin) && TONE_LABEL[String(c.tone)])

export function toneGardenRounds(n: number, rng: Rng): Question[] {
  const labels = Object.values(TONE_LABEL)
  return pickDistinct(toneItems, n, rng, (c) => c.hanzi)
    .map((c) =>
      choice(
        `tg-${c.hanzi}`,
        `“${stripTone(c.pinyin)}” (${c.meanings[0]}) mang thanh nào?`,
        TONE_LABEL[String(c.tone)]!,
        labels,
        `${c.hanzi} đọc là ${c.pinyin} — ${TONE_LABEL[String(c.tone)]}.`,
        rng,
        c.hanzi,
      ),
    )
    .filter((q): q is Question => !!q)
}

// ---------- Number Dash ----------
export type NumberMode = 'to-hanzi' | 'to-number' | 'listen'
const NUMBERS = numbersData.items

const withNotes = (q: Question | null, overrides?: Record<string, OptionNote>) => (q ? annotate(q, overrides) : null)

export function numberDashRounds(mode: NumberMode, n: number, rng: Rng): Question[] {
  return pickDistinct(NUMBERS, n, rng, (x) => String(x.number))
    .map((x) => {
      const others = pickDistinct(NUMBERS, 3, rng, (y) => String(y.number), [String(x.number)])
      if (mode === 'to-hanzi')
        return withNotes(choice(`nd-${x.number}`, `Số ${x.number} viết bằng chữ Hán là?`, x.hanzi, others.map((o) => o.hanzi), `${x.number} = ${x.hanzi} (${x.pinyin}).`, rng))
      return choice(
        `nd-${x.number}`,
        mode === 'listen' ? 'Nghe và chọn số đúng' : 'Đây là số mấy?',
        String(x.number),
        others.map((o) => String(o.number)),
        `${x.hanzi} (${x.pinyin}) = ${x.number}.`,
        rng,
        mode === 'listen' ? undefined : x.hanzi,
      )
    })
    .filter((q): q is Question => !!q)
}
export const numberHanzi = (q: Question) => NUMBERS.find((x) => `nd-${x.number}` === q.id)?.hanzi ?? ''

// ---------- Pinyin Lab ----------
const INITIALS = pinyinData.initials.map((i) => i.symbol).sort((a, b) => b.length - a.length)
const FINALS = new Set(pinyinData.finals.map((f) => f.symbol))

export interface LabTarget {
  char: CharacterEntry
  initial: string
  final: string
}
/** Splits a toneless syllable into initial + final only when both are in the reference tables (no y/w, no ü written as u). */
export function splitSyllable(pinyin: string): { initial: string; final: string } | null {
  const s = stripTone(pinyin.toLowerCase())
  const initial = INITIALS.find((i) => s.startsWith(i))
  if (!initial) return null
  const final = s.slice(initial.length)
  if (!FINALS.has(final)) return null
  if ('jqx'.includes(initial) && final.startsWith('u')) return null
  return { initial, final }
}
export const labTargets: LabTarget[] = beginnerCharacters.flatMap((c) => {
  if (/\s/.test(c.pinyin)) return []
  const parts = splitSyllable(c.pinyin)
  return parts ? [{ char: c, ...parts }] : []
})

export interface LabRound extends LabTarget {
  initialOptions: string[]
  finalOptions: string[]
}
export function pinyinLabRounds(n: number, rng: Rng): LabRound[] {
  return pickDistinct(labTargets, n, rng, (t) => stripTone(t.char.pinyin)).map((t) => ({
    ...t,
    initialOptions: shuffle([t.initial, ...pickDistinct(INITIALS, 3, rng, (x) => x, [t.initial])], rng),
    finalOptions: shuffle([t.final, ...pickDistinct([...FINALS], 3, rng, (x) => x, [t.final])], rng),
  }))
}

// ---------- Sentence Builder ----------
export interface SentenceItem {
  id: string
  zh: string
  pinyin: string
  vi: string
  note?: string
  tokens: string[]
  /** Trailing punctuation, appended after the built sentence. */
  punct: string
}
const LEXICON = [...new Set([...vocabLibrary.map((v) => v.hanzi), ...verifiedVocabulary.map((v) => v.hanzi)])].sort((a, b) => b.length - a.length)
/** Greedy longest-match segmentation over the app's own vocabulary; unknown characters become single tiles. */
export function tokenize(text: string): string[] {
  const out: string[] = []
  let i = 0
  while (i < text.length) {
    const rest = text.slice(i)
    const word = LEXICON.find((w) => w.length > 1 && rest.startsWith(w) && w.length < text.length) ?? [...rest][0]!
    out.push(word)
    i += word.length
  }
  return out
}
function sentenceItem(id: string, zh: string, pinyin: string, vi: string, note?: string): SentenceItem | null {
  const m = /^(.*?)([。！？!?.，,]*)$/u.exec(zh)!
  const tokens = tokenize(m[1]!)
  return tokens.length >= 3 ? { id, zh, pinyin, vi, note, tokens, punct: m[2] ?? '' } : null
}
export const sentenceItems: SentenceItem[] = [
  ...verifiedVocabulary.flatMap((v) => (v.example ? [sentenceItem(`sb-${v.id}`, v.example.zh, v.example.pinyin, v.example.vi)] : [])),
  ...numbersData.ageDialogue.map((l, i) => sentenceItem(`sb-age-${i}`, l.hanzi, l.pinyin, l.meaningVi)),
  sentenceItem('sb-date', numbersData.dates.sentence.hanzi, numbersData.dates.sentence.pinyin, numbersData.dates.sentence.meaningVi, numbersData.dates.structureVi),
  ...numbersData.quantity.examples.map((e, i) => sentenceItem(`sb-q-${i}`, e.hanzi, e.pinyin, e.meaningVi, numbersData.quantity.structureVi)),
].filter((x): x is SentenceItem => !!x)

/** Shuffles tiles so that the starting order is never already the answer. */
export function shuffledTiles(item: SentenceItem, rng: Rng): string[] {
  for (let i = 0; i < 10; i++) {
    const t = shuffle(item.tokens, rng)
    if (t.join('') !== item.tokens.join('')) return t
  }
  return [...item.tokens].reverse()
}

// ---------- Detective Bloom ----------
export interface DetectiveCase {
  id: string
  answer: string
  pinyin: string
  meaningVi: string
  radical: string
  radicalMeaning: string
  options: string[]
}
const radicalExamples = hanziData.radicalsLevel1
  .filter((r) => r.flags.length === 0 && r.meaningVi)
  .flatMap((r) =>
    r.examples
      .filter((e) => e.hanzi && [...e.hanzi].length === 1 && e.pinyin && e.meaningVi && !e.pendingReview)
      .map((e) => ({ hanzi: e.hanzi!, pinyin: e.pinyin!, meaningVi: e.meaningVi!, radical: e.form ?? r.radical, radicalMeaning: r.meaningVi! })),
  )
export const detectivePool = radicalExamples

export function detectiveCases(n: number, rng: Rng): DetectiveCase[] {
  return pickDistinct(radicalExamples, n, rng, (e) => e.hanzi).map((e, i) => {
    // Prefer look-alike suspects: characters with the same radical first, then any other.
    const same = radicalExamples.filter((x) => x.radical === e.radical && x.hanzi !== e.hanzi)
    const suspects = pickDistinct([...shuffle(same, rng), ...shuffle(radicalExamples, rng)], 3, rng, (x) => x.hanzi, [e.hanzi])
    return {
      id: `db-${i}-${e.hanzi}`,
      answer: e.hanzi,
      pinyin: e.pinyin,
      meaningVi: e.meaningVi,
      radical: e.radical,
      radicalMeaning: e.radicalMeaning,
      options: shuffle([e.hanzi, ...suspects.map((s) => s.hanzi)], rng),
    }
  })
}

// ---------- Dialogue Café ----------
interface Line {
  zh: string
  pinyin: string
  vi: string
}
const SENTENCES: Line[] = [
  ...verifiedVocabulary.flatMap((v) => (v.example ? [{ zh: v.example.zh, pinyin: v.example.pinyin, vi: v.example.vi }] : [])),
  ...numbersData.ageDialogue.map((l) => ({ zh: l.hanzi, pinyin: l.pinyin, vi: l.meaningVi })),
  { zh: numbersData.dates.sentence.hanzi, pinyin: numbersData.dates.sentence.pinyin, vi: numbersData.dates.sentence.meaningVi },
]
const [AGE_Q, AGE_A] = numbersData.ageDialogue

const sentenceOverrides = () => Object.fromEntries(SENTENCES.map((s) => [s.zh, { pinyin: s.pinyin, vi: s.vi }]))

export function dialogueRounds(rng: Rng): Question[] {
  const notes = sentenceOverrides()
  const others = (zh: string) => pickDistinct(SENTENCES, 3, rng, (s) => s.zh, [zh]).map((s) => s.zh)
  const rounds = shuffle(SENTENCES, rng).map((s, i) =>
    choice(`dc-${i}`, `Tình huống: bạn muốn nói “${s.vi}”. Bạn chọn câu nào?`, s.zh, others(s.zh), `${s.zh} — ${s.pinyin}`, rng),
  )
  // The one real question → answer exchange in the references (REF-N, hỏi tuổi).
  if (AGE_Q && AGE_A)
    rounds.unshift(
      choice(
        'dc-age',
        `Một người bạn hỏi: “${AGE_Q.hanzi}” (${AGE_Q.meaningVi}). Bạn 22 tuổi — trả lời thế nào?`,
        AGE_A.hanzi,
        others(AGE_A.hanzi).filter((z) => z !== AGE_Q.hanzi),
        `${AGE_A.hanzi} — ${AGE_A.pinyin} (${AGE_A.meaningVi})`,
        rng,
      ),
    )
  return rounds.filter((q): q is Question => !!q).map((q) => annotate(q, notes))
}
export const dialogueSentenceCount = SENTENCES.length

// ---------- Daily conversation (ONBU, verified subset) ----------
export type ConvoMode = 'vi-zh' | 'listen' | 'fill' | 'reply' | 'match'
export interface ConvoFilter {
  topic: ConversationTopic | 'all'
  maxLevel: 1 | 2 | 3
}
export const convoPool = (f: ConvoFilter) => conversationLines.filter((l) => (f.topic === 'all' || l.topic === f.topic) && l.level <= f.maxLevel)
const sameTopicFirst = (l: ConversationLine, pool: ConversationLine[]) => [...pool.filter((x) => x.topic === l.topic && x.id !== l.id), ...pool.filter((x) => x.topic !== l.topic)]
const credit = (l: ConversationLine) => `${l.zh} — ${l.pinyin} (“${l.vi}”).`
/** Function words are never blanked in fill-in questions (too ambiguous). */
const FUNCTION_WORDS = new Set(['的', '了', '吗', '呢', '吧', '啊', '是', '在', '也', '都', '很', '不', '我', '你', '他', '她', '我们', '你们', '他们'])

/** Four options: the answer + 3 distinct distractors taken from the front of `pool` (preferred ones first). */
function choice4(id: string, prompt: string, correct: string, pool: string[], explanation: string, rng: Rng, promptZh?: string): Question | null {
  const ds = [...new Set(pool.filter((p) => p && p !== correct))]
  const near = shuffle(ds.slice(0, 8), rng)
  const picked = [...near, ...shuffle(ds.slice(8), rng)].slice(0, 3)
  if (picked.length < 3) return null
  const options = shuffle([correct, ...picked], rng)
  return { id, prompt, promptZh, options, answerIndex: options.indexOf(correct), explanation }
}

export function convoRounds(mode: ConvoMode, f: ConvoFilter, n: number, rng: Rng): Question[] {
  const pool = convoPool(f)
  const all = conversationLines
  const out: Question[] = []
  if (mode === 'match') {
    for (let k = 0; k < n; k++) {
      const s = pickDistinct(pool, 4, rng, (l) => l.vi)
      if (s.length < 4) break
      out.push({
        id: `cm-${k}-${s.map((l) => l.no).join('-')}`,
        prompt: 'Ghép câu tiếng Việt với câu tiếng Trung',
        options: s.map((l) => l.vi),
        answerIndex: 1,
        kind: 'match',
        pairs: s.map((l) => [l.vi, l.zh]),
        pairPinyin: s.map((l) => l.pinyin),
        explanation: s.map(credit).join(' '),
      })
    }
    return out
  }
  if (mode === 'reply') {
    const answers = all.filter((x) => x.replyTo)
    for (const a of pickDistinct(pool.filter((l) => l.replyTo && findLine(l.replyTo)), n, rng, (l) => l.id)) {
      const qLine = findLine(a.replyTo!)!
      const x = choice4(`cr-${a.no}`, `Bạn của bạn hỏi (“${qLine.vi}”). Trả lời thế nào cho phù hợp?`, a.zh, sameTopicFirst(a, answers).map((o) => o.zh), `Câu hỏi: ${credit(qLine)} Trả lời: ${credit(a)}`, rng, qLine.zh)
      if (x) out.push({ ...annotate(x), promptPinyin: qLine.pinyin })
    }
    return out
  }
  for (const l of pickDistinct(pool, n * 2, rng, (x) => x.zh)) {
    if (out.length >= n) break
    if (mode === 'vi-zh') {
      const x = choice4(`cz-${l.no}`, `Câu nào có nghĩa: “${l.vi}”?`, l.zh, sameTopicFirst(l, all).map((o) => o.zh), credit(l), rng)
      if (x) out.push(annotate(x))
    } else if (mode === 'listen') {
      const x = choice4(`cl-${l.no}`, 'Nghe câu và chọn nghĩa đúng', l.vi, sameTopicFirst(l, all).map((o) => o.vi), credit(l), rng)
      if (x) out.push({ ...x, audio: l.zh })
    } else if (mode === 'fill') {
      const candidates = l.tokens.map((t, i) => ({ t, i })).filter(({ t }) => !FUNCTION_WORDS.has(t.zh) && /\p{Script=Han}/u.test(t.zh))
      if (!candidates.length) continue
      const pick = candidates[Math.floor(rng() * candidates.length)]!
      const len = [...pick.t.zh].length
      const blanked = l.tokens.map((t, i) => (i === pick.i ? Array(len).fill('＿').join('\u2060') : t.zh)).join('') + (l.zh.match(/[。！？]$/)?.[0] ?? '')
      // Distractors: words of the same length from sentences of the same topic first.
      // Distractors need a single, unambiguous reading so their Pinyin can be shown.
      const words = sameTopicFirst(l, all).flatMap((x) => x.tokens).filter((t) => [...t.zh].length === len && !FUNCTION_WORDS.has(t.zh) && !l.tokens.some((u) => u.zh === t.zh) && tokenPinyin(t.zh))
      const x = choice4(`cf-${l.no}`, `Điền từ còn thiếu (“${l.vi}”)`, pick.t.zh, words.map((w) => w.zh), `Từ cần điền: ${pick.t.zh} (${pick.t.pinyin}). ${credit(l)}`, rng, blanked)
      const promptPinyin = l.tokens.map((t, i) => (i === pick.i ? '＿＿' : t.pinyin)).join(' ')
      if (x) out.push({ ...annotate(x, { [pick.t.zh]: { ...noteFor(pick.t.zh), pinyin: pick.t.pinyin } }), promptPinyin })
    }
  }
  return out
}

/** Sentence Builder items from the conversation set (tiles = CC-CEDICT-aligned words with Pinyin). */
export function convoSentenceItems(f: ConvoFilter): SentenceItem[] {
  return convoPool(f)
    .filter((l) => l.tokens.length >= 3 && l.tokens.length <= 9)
    .map((l) => {
      const m = /^(.*?)([。！？!?.，,]*)$/u.exec(l.zh)!
      const tokens = l.tokens.map((t) => t.zh)
      return tokens.join('') === m[1] ? { id: `sb-${l.id}`, zh: l.zh, pinyin: l.pinyin, vi: l.vi, tokens, punct: m[2] ?? '' } : null
    })
    .filter((x): x is SentenceItem => !!x)
}
