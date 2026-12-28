import { textbookOf, type TextbookBook } from '@/data/content/hsk1Textbook'

/**
 * Nói: shadowing (nghe rồi nhại lại) built only from the textbook dialogues already in the app.
 * Each line of a text is one sentence to repeat; nothing is added or translated here.
 */
export interface ShadowSentence {
  zh: string
  pinyin: string
  vi: string | null
  speaker: string | null
}
export interface ShadowText {
  n: number
  page: number | null
  title: string
  /** The book's recording of the whole text (HSK 4), a path under public/. */
  audio: string | null
  sentences: ShadowSentence[]
}

export function shadowingTexts(book: TextbookBook, lesson: number): ShadowText[] {
  const l = textbookOf(book).find((x) => x.lesson === lesson)
  if (!l) return []
  return l.texts.map((t) => ({
    n: t.n,
    page: t.page ?? null,
    title: `Bài khóa ${t.n}${t.sceneZh ? ` · ${t.sceneZh}` : ''}`,
    audio: t.audio ?? null,
    sentences: t.lines.map((x) => ({ zh: x.zh, pinyin: x.pinyin, vi: x.vi, speaker: x.speaker })),
  }))
}

/** A valid text number for the lesson (falls back to the first text). */
export const parseText = (v: string | null, texts: ShadowText[]): number => {
  const n = Number(v)
  return texts.some((t) => t.n === n) ? n : (texts[0]?.n ?? 1)
}

/** Clamp a sentence index into the text. */
export const clampIndex = (i: number, total: number) => (total <= 0 ? 0 : Math.min(Math.max(0, i), total - 1))
