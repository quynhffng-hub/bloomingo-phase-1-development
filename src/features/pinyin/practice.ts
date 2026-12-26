import { numbersData, pinyinData } from '@/data/content/foundations'
import type { QuizStep } from '@/data/lessons/lessons'
import { buildQuiz, shuffle, type Question, type Rng } from '@/features/lessons/quiz'

export { stripTone, toneOf } from '@/utils/pinyin'
import { stripTone, toneOf } from '@/utils/pinyin'

export interface ToneItem {
  hanzi: string
  pinyin: string
  meaningVi: string
  tone: number
}

/** Single-character, single-syllable items taken from the data (Pinyin examples and numbers 0–10). */
export function toneItems(): ToneItem[] {
  const seen = new Map<string, ToneItem>()
  const add = (hanzi: string | null, pinyin: string | null, meaning: string | null) => {
    if (!hanzi || !pinyin || !meaning || [...hanzi].length !== 1 || /\s/.test(pinyin)) return
    const tone = toneOf(pinyin)
    if (tone === 0 || seen.has(hanzi)) return
    seen.set(hanzi, { hanzi, pinyin, meaningVi: meaning, tone })
  }
  for (const i of pinyinData.initials) add(i.example.hanzi, i.example.pinyin, i.example.meaningVi)
  for (const r of pinyinData.spellingRules) for (const e of r.examples) add(e.hanzi, e.pinyin, e.meaningVi)
  for (const t of pinyinData.tones) if (t.example) add(t.example.hanzi, t.example.pinyin, t.example.meaningVi)
  for (const n of numbersData.items.slice(0, 11)) add(n.hanzi, n.pinyin, n.meaningVi)
  return [...seen.values()]
}

const toneName = (n: number) => pinyinData.tones.find((t) => t.tone === n)?.nameVi ?? `Thanh ${n}`

/** "Which tone?" questions built only from syllables present in the data. */
export function buildToneQuestions(count: number, rng: Rng): Question[] {
  const names = [1, 2, 3, 4].map(toneName)
  return shuffle(toneItems(), rng)
    .slice(0, count)
    .map((it) => {
      const options = names
      return {
        id: `tid-${it.hanzi}`,
        prompt: `“${stripTone(it.pinyin)}” (${it.meaningVi}) mang thanh nào?`,
        promptZh: it.hanzi,
        options,
        answerIndex: it.tone - 1,
        explanation: `${it.hanzi} đọc là ${it.pinyin} — ${toneName(it.tone)}.`,
      }
    })
}

const MIXED: Array<Pick<QuizStep, 'generator' | 'count'>> = [
  { generator: 'initial-group', count: 2 },
  { generator: 'initial-pair', count: 1 },
  { generator: 'initial-example', count: 1 },
  { generator: 'final-group', count: 2 },
  { generator: 'spelling-example', count: 1 },
  { generator: 'tone-mark', count: 1 },
  { generator: 'tone-contour', count: 1 },
  { generator: 'sandhi-spoken', count: 1 },
]

/** Mixed review across all Pinyin lessons (10 questions). */
export function buildMixedQuestions(rng: Rng): Question[] {
  return shuffle(
    MIXED.flatMap((s) => buildQuiz({ type: 'quiz', ...s }, rng)),
    rng,
  )
}
