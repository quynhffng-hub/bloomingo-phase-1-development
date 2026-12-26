/** Quiz building blocks shared by every question generator (no data imports — avoids import cycles). */
export interface Question {
  id: string
  prompt: string
  /** Large Chinese text shown with the prompt, if any. */
  promptZh?: string
  options: string[]
  answerIndex: number
  explanation: string
  /** Mastery check: in the lesson player the learner must pick the right answer before moving on (scored on the first try). */
  retry?: boolean
  /**
   * Question type. 'choice' (default): pick one option. 'order': put `options` (listed in the correct
   * order) back into order. 'match': connect each pair in `pairs`. For 'order' and 'match' the answer is
   * recorded as 1 (all correct) or 0, so `answerIndex` is 1.
   */
  kind?: 'choice' | 'order' | 'match'
  pairs?: Array<[string, string]>
  /** Listening question: Chinese text to play; the text itself is hidden until the learner answers. */
  audio?: string
  /**
   * Reading/meaning of each option (same index), taken from the same data record as the option text.
   * Pinyin is shown under Chinese options when the learner has Pinyin on; the meaning after answering.
   * Only set where the Pinyin cannot give the answer away.
   */
  optionNotes?: Array<OptionNote | null>
  /** Pinyin of `promptZh` (shown under it when Pinyin is on). */
  promptPinyin?: string
  /** 'match': Pinyin of each right-hand item of `pairs`. */
  pairPinyin?: string[]
}
export interface OptionNote {
  pinyin?: string
  vi?: string
}

export type Rng = () => number

/** Deterministic PRNG (mulberry32) so tests and replays can be reproduced from a seed. */
export function createRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j] as T, a[i] as T]
  }
  return a
}

/** Builds a question with the correct option plus up to 3 distinct distractors, shuffled. */
export function makeQuestion(
  id: string,
  prompt: string,
  correct: string,
  distractorPool: string[],
  explanation: string,
  rng: Rng,
  promptZh?: string,
  maxOptions = 4,
): Question | null {
  const distractors = shuffle([...new Set(distractorPool.filter((d) => d !== correct))], rng).slice(0, maxOptions - 1)
  if (distractors.length === 0) return null
  const options = shuffle([correct, ...distractors], rng)
  return {
    id,
    prompt,
    promptZh,
    options,
    answerIndex: options.indexOf(correct),
    explanation,
  }
}
