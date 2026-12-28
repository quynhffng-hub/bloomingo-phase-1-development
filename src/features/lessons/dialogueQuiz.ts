import { textbookLesson, textbookOf, type DialogueLine, type TextbookBook } from '@/data/content/hsk1Textbook'
import { phrasePairsOfUnit, phrasesOfUnit, stage2Lines } from '@/data/content/stage2Phrases'
import type { QuizStep } from '@/data/lessons/lessons'
import { makeQuestion, type Question, type Rng } from './quizCore'

/**
 * Sentence questions built from source sentences only — answers and distractors are lines of the
 * source itself, nothing is generated. Used for the Giáo trình chuẩn HSK 1 dialogues (Chặng 1) and the
 * Chặng 2 sentences from "3000 câu giao tiếp".
 */
type Builder = (step: QuizStep, rng: Rng) => Question[]
export interface Line {
  zh: string
  pinyin: string
  /** null for Giáo trình chuẩn HSK 3, whose texts have no printed translation. */
  vi: string | null
}
export interface LineSource {
  prefix: string
  /** Lines asked about. */
  lines: (step: QuizStep) => Line[]
  /** Distractor pool (always includes `lines`). */
  pool: (step: QuizStep) => Line[]
  /** Question → reply pairs, with an optional speaker label for each side. */
  pairs: (step: QuizStep) => Array<{ a: Line; b: Line; aLabel?: string; bLabel?: string }>
  replyPrompt: string
}
const tail = (vi: string | null) => (vi ? `: ${vi}` : '')
const hasVi = <T extends { vi: string | null }>(l: T): l is T & { vi: string } => !!l.vi
const uniqueBy = <T,>(list: T[], key: (x: T) => string) => [...new Map(list.map((x) => [key(x), x])).values()]

export function lineBuilders(src: LineSource) {
  const p = src.prefix
  const meaning: Builder = (step, rng) => {
    const others = src.pool(step).filter(hasVi)
    return uniqueBy(src.lines(step).filter(hasVi), (l) => l.zh)
      .map((l): Question | null => {
        const x = makeQuestion(`${p}m-${l.zh}`, 'Câu này có nghĩa là?', l.vi, others.filter((o) => o.zh !== l.zh).map((o) => o.vi), `${l.zh} — ${l.pinyin}: ${l.vi}`, rng, l.zh)
        return x ? { ...x, promptPinyin: l.pinyin } : null
      })
      .filter((q): q is Question => !!q)
  }
  const sentence: Builder = (step, rng) => {
    const others = src.pool(step).filter(hasVi)
    return uniqueBy(src.lines(step).filter(hasVi), (l) => l.zh)
      .map((l): Question | null => {
        const x = makeQuestion(`${p}s-${l.zh}`, `Câu tiếng Trung nào có nghĩa: “${l.vi}”?`, l.zh, others.filter((o) => o.zh !== l.zh && o.vi !== l.vi).map((o) => o.zh), `${l.zh} — ${l.pinyin}`, rng)
        if (!x) return null
        const byZh = new Map(others.map((o) => [o.zh, o]))
        return { ...x, optionNotes: x.options.map((o) => (byZh.get(o) ? { pinyin: byZh.get(o)!.pinyin, vi: byZh.get(o)!.vi } : null)) }
      })
      .filter((q): q is Question => !!q)
  }
  const pinyin: Builder = (step, rng) => {
    const others = src.pool(step)
    return uniqueBy(src.lines(step), (l) => l.zh)
      .map((l) => makeQuestion(`${p}p-${l.zh}`, l.vi ? `Pinyin đúng của câu này (${l.vi})?` : 'Pinyin đúng của câu này?', l.pinyin, others.filter((o) => o.zh !== l.zh).map((o) => o.pinyin), `${l.zh}: ${l.pinyin}`, rng, l.zh))
      .filter((q): q is Question => !!q)
  }
  const reply: Builder = (step, rng) => {
    const others = src.pool(step)
    const byZh = new Map(others.map((o) => [o.zh, o]))
    return src
      .pairs(step)
      .filter(({ a, b }) => a.zh !== b.zh)
      .map(({ a, b, aLabel, bLabel }): Question | null => {
        const candidates = uniqueBy(others.filter((o) => o.zh !== b.zh && o.zh !== a.zh), (o) => o.zh)
        const who = (l: string | undefined) => (l ? `${l}: ` : '')
        const x = makeQuestion(`${p}r-${a.zh}-${b.zh}`, src.replyPrompt, b.zh, candidates.map((o) => o.zh), `${who(aLabel)}${a.zh} — ${who(bLabel)}${b.zh}${b.vi ? ` (${b.vi})` : ''}`, rng, a.zh)
        if (!x) return null
        return { ...x, promptPinyin: a.pinyin, optionNotes: x.options.map((o) => (byZh.get(o) ? { pinyin: byZh.get(o)!.pinyin, vi: byZh.get(o)!.vi ?? undefined } : null)) }
      })
      .filter((q): q is Question => !!q)
  }
  const listen: Builder = (step, rng) => {
    const others = src.pool(step)
    return uniqueBy(src.lines(step), (l) => l.zh)
      .map((l): Question | null => {
        const x = makeQuestion(`${p}l-${l.zh}`, 'Nghe và chọn câu bạn nghe được', l.zh, others.filter((o) => o.zh !== l.zh).map((o) => o.zh), `${l.zh} — ${l.pinyin}${tail(l.vi)}`, rng)
        return x ? { ...x, audio: l.zh } : null
      })
      .filter((q): q is Question => !!q)
  }
  return { meaning, sentence, pinyin, reply, listen }
}

// ---- Chặng 1–3: Giáo trình chuẩn HSK 1 / HSK 2 / HSK 3 dialogues (step.book, default 1) ----
const linesOf = (n: number | undefined, book?: TextbookBook): DialogueLine[] => textbookLesson(n ?? 1, book)?.texts.flatMap((t) => t.lines) ?? []
/** Distractor pool: the lesson's own lines, topped up with neighbouring lessons of the same book when a lesson is short. */
function textbookPool(n: number | undefined, book?: TextbookBook): DialogueLine[] {
  const own = linesOf(n, book)
  if (own.length >= 6) return own
  const near = textbookOf(book).filter((l) => Math.abs(l.lesson - (n ?? 1)) <= 2 && l.lesson !== n).flatMap((l) => l.texts.flatMap((t) => t.lines))
  return [...own, ...near]
}
const textbook = lineBuilders({
  prefix: 'd',
  lines: (step) => linesOf(step.lesson, step.book),
  pool: (step) => textbookPool(step.lesson, step.book),
  // The next line of the same dialogue, spoken by the other person.
  pairs: (step) =>
    (textbookLesson(step.lesson ?? 1, step.book)?.texts ?? [])
      .flatMap((t) => t.lines.slice(0, -1).map((l, i) => [l, t.lines[i + 1]!] as const))
      // Narrative paragraphs (speaker null) have no turns.
      .filter(([a, b]) => a.speaker !== null && b.speaker !== null && a.speaker !== b.speaker)
      .map(([a, b]) => ({ a, b, aLabel: a.speaker ?? undefined, bLabel: b.speaker ?? undefined })),
  replyPrompt: 'Chọn câu đáp tiếp theo trong bài khóa',
})

export const dialogueBuilders = {
  'dialogue-meaning': textbook.meaning,
  'dialogue-reply': textbook.reply,
  'dialogue-pinyin': textbook.pinyin,
  'dialogue-listen': textbook.listen,
} satisfies Record<string, Builder>

// ---- Chặng 2: sentences from "3000 câu giao tiếp" ----
/** Distractors come from the same unit, topped up with the whole Chặng 2 set when a unit is short. */
function phrasePool(unit: string | undefined): Line[] {
  const own = phrasesOfUnit(unit ?? '')
  return own.length >= 8 ? own : [...own, ...stage2Lines.filter((l) => l.unit !== unit)]
}
const phrases = lineBuilders({
  prefix: 's2',
  lines: (step) => phrasesOfUnit(step.unit ?? ''),
  pool: (step) => phrasePool(step.unit),
  pairs: (step) => phrasePairsOfUnit(step.unit ?? '').map(([a, b]) => ({ a, b })),
  replyPrompt: 'Chọn câu trả lời phù hợp (theo sách)',
})

export const phraseBuilders = {
  'phrase-meaning': phrases.meaning,
  'phrase-sentence': phrases.sentence,
  'phrase-pinyin': phrases.pinyin,
  'phrase-listen': phrases.listen,
  'phrase-reply': phrases.reply,
} satisfies Record<string, Builder>
