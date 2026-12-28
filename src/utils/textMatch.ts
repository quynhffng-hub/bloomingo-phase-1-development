import { stripTone } from './pinyin'

/**
 * Automatic scoring helpers for Nghe (dictation) and Nói (speech recognition). They compare what the learner
 * typed or what the browser recognised against the textbook sentence, character by character. They measure
 * how many characters/letters match in order — not tones or pronunciation quality.
 */

const HAN = /\p{Script=Han}/u

/** For each item of `target`, whether it is matched (in order) by `got` — longest common subsequence. */
export function alignMatches<T>(target: readonly T[], got: readonly T[]): boolean[] {
  const n = target.length
  const m = got.length
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) dp[i]![j] = target[i] === got[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!)
  const marks = new Array<boolean>(n).fill(false)
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (target[i] === got[j]) {
      marks[i] = true
      i++
      j++
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) i++
    else j++
  }
  return marks
}

/** Chinese characters of a string, punctuation and spaces removed. */
export const hanChars = (s: string) => [...s].filter((c) => HAN.test(c))

const DIGIT = '零一二三四五六七八九'
/** Positional reading of an integer below 100 000 (12 → 十二, 105 → 一百零五); digit by digit otherwise. */
export function numberToHan(num: string): string {
  const n = Number(num)
  if (!/^\d+$/.test(num) || n >= 100000 || num.startsWith('0')) return [...num].map((d) => DIGIT[Number(d)] ?? d).join('')
  if (n === 0) return '零'
  const units = ['', '十', '百', '千', '万']
  const ds = [...String(n)].map(Number)
  let out = ''
  let zero = false
  ds.forEach((d, k) => {
    const pos = ds.length - 1 - k
    if (d === 0) zero = out !== ''
    else {
      if (zero) out += '零'
      zero = false
      out += (d === 1 && pos === 1 && out === '' ? '' : DIGIT[d]!) + units[pos]!
    }
  })
  return out
}

/** Ways to read the Arabic numerals a recogniser may return (2008 → 二零零八 or 两千零八…). */
function hanReadings(s: string): string[] {
  if (!/\d/.test(s)) return [s]
  const positional = s.replace(/\d+/g, numberToHan)
  const digits = s.replace(/\d/g, (d) => DIGIT[Number(d)]!)
  return [...new Set([positional, digits, positional.replace(/二(?=[千百万])/g, '两')])]
}

export interface CharScore {
  /** 0–100. */
  score: number
  /** One entry per Chinese character of the target. */
  marks: Array<{ char: string; ok: boolean }>
  /** The text that was compared (best alternative). */
  heard: string
}

/** Score `candidates` (recogniser alternatives or one typed answer) against the target sentence; the best one wins. */
export function scoreHan(target: string, candidates: readonly string[]): CharScore {
  const t = hanChars(target)
  let best: CharScore = { score: 0, marks: t.map((char) => ({ char, ok: false })), heard: candidates[0] ?? '' }
  if (t.length === 0) return { ...best, score: 0 }
  for (const c of candidates)
    for (const reading of hanReadings(c)) {
      const marks = alignMatches(t, hanChars(reading))
      const hits = marks.filter(Boolean).length
      // Extra characters count against the score so that saying more than the sentence is not rewarded.
      const extra = Math.max(0, hanChars(reading).length - hits)
      const score = Math.round((100 * hits) / (t.length + extra))
      if (score > best.score) best = { score, marks: t.map((char, k) => ({ char, ok: marks[k]! })), heard: c }
    }
  return best
}

/** Pinyin letters without tones, spaces or punctuation (ü may be typed as v or u). */
export const pinyinLetters = (s: string) =>
  [...stripTone(s.toLowerCase()).replace(/v/g, 'ü')]
    .filter((c) => /[a-zü]/.test(c))
    .map((c) => (c === 'ü' ? 'u' : c))

/** Score a typed answer: Chinese characters are compared with the sentence, otherwise toneless Pinyin letters. */
export function scoreDictation(zh: string, pinyin: string, input: string): { score: number; mode: 'han' | 'pinyin' | 'empty' } {
  if (!input.trim()) return { score: 0, mode: 'empty' }
  if (HAN.test(input)) return { score: scoreHan(zh, [input]).score, mode: 'han' }
  const t = pinyinLetters(pinyin)
  const g = pinyinLetters(input)
  if (t.length === 0) return { score: 0, mode: 'pinyin' }
  const hits = alignMatches(t, g).filter(Boolean).length
  return { score: Math.round((100 * hits) / (t.length + Math.max(0, g.length - hits))), mode: 'pinyin' }
}

/** Vietnamese verdict for a 0–100 score. */
export const scoreLabel = (score: number) => (score >= 90 ? 'Rất tốt' : score >= 70 ? 'Khá tốt' : score >= 40 ? 'Cần luyện thêm' : 'Chưa đúng, thử lại')
