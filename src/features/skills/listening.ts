import { textbookOf, type TextbookBook } from '@/data/content/hsk1Textbook'
import { makeQuestion, shuffle, type Question, type Rng } from '@/features/lessons/quizCore'

/**
 * Nghe: listening practice built only from the textbooks already in the app (new words and dialogue lines).
 * Every exercise is scored automatically by comparing with the book's own text.
 */
const lessonOf = (book: TextbookBook, lesson: number) => textbookOf(book).find((l) => l.lesson === lesson)
const uniqueBy = <T>(list: T[], key: (x: T) => string) => [...new Map(list.map((x) => [key(x), x])).values()]

function wordsOf(book: TextbookBook, lesson: number) {
  return uniqueBy(lessonOf(book, lesson)?.texts.flatMap((t) => t.words) ?? [], (w) => w.hanzi)
}
/** Distractor pool: the lesson's words, topped up with neighbouring lessons when a lesson is short. */
function wordPool(book: TextbookBook, lesson: number) {
  const own = wordsOf(book, lesson)
  if (own.length >= 8) return own
  const near = textbookOf(book)
    .filter((l) => l.lesson !== lesson && Math.abs(l.lesson - lesson) <= 2)
    .flatMap((l) => l.texts.flatMap((t) => t.words))
  return uniqueBy([...own, ...near], (w) => w.hanzi)
}

/** Hear a new word, pick its characters. */
export function wordListenQuestions(book: TextbookBook, lesson: number, rng: Rng): Question[] {
  const pool = wordPool(book, lesson)
  return wordsOf(book, lesson)
    .map((w): Question | null => {
      const q = makeQuestion(`lw-${book}-${w.hanzi}`, 'Nghe và chọn từ bạn nghe được', w.hanzi, pool.filter((o) => o.pinyin !== w.pinyin).map((o) => o.hanzi), `${w.hanzi} — ${w.pinyin}: ${w.vi}`, rng)
      return q ? { ...q, audio: w.hanzi } : null
    })
    .filter((q): q is Question => !!q)
}

/** Hear a new word, pick its Vietnamese meaning (the word list's own meaning). */
export function wordMeaningListenQuestions(book: TextbookBook, lesson: number, rng: Rng): Question[] {
  const pool = wordPool(book, lesson)
  return wordsOf(book, lesson)
    .map((w): Question | null => {
      const q = makeQuestion(`lm-${book}-${w.hanzi}`, 'Nghe từ và chọn nghĩa đúng', w.vi, pool.filter((o) => o.vi !== w.vi && o.hanzi !== w.hanzi).map((o) => o.vi), `${w.hanzi} — ${w.pinyin}: ${w.vi}`, rng)
      return q ? { ...q, audio: w.hanzi } : null
    })
    .filter((q): q is Question => !!q)
}

/** Hear 3–4 consecutive lines of a text, put them back in the order heard. */
export function lineOrderQuestions(book: TextbookBook, lesson: number): Question[] {
  const out: Question[] = []
  for (const t of lessonOf(book, lesson)?.texts ?? []) {
    const lines = t.lines.map((l) => l.zh)
    if (lines.length < 3) continue
    for (let start = 0; start < lines.length; start += 4) {
      let chunk = lines.slice(start, start + 4)
      if (chunk.length < 3) chunk = lines.slice(Math.max(0, lines.length - 4))
      if (new Set(chunk).size !== chunk.length) continue
      const id = `lo-${book}-${lesson}-${t.n}-${start}`
      if (out.some((q) => q.options.join() === chunk.join())) continue
      out.push({
        id,
        kind: 'order',
        prompt: 'Nghe đoạn hội thoại, xếp các câu theo đúng thứ tự bạn nghe',
        options: chunk,
        answerIndex: 1,
        audio: chunk.join(''),
        explanation: chunk.join(' '),
      })
    }
  }
  return out
}

export const pickQuestions = (qs: Question[], count: number, rng: Rng) => shuffle(qs, rng).slice(0, count)

/** Dictation sentences: every dialogue line of the lesson, in book order. */
export function dictationLines(book: TextbookBook, lesson: number) {
  return (lessonOf(book, lesson)?.texts ?? []).flatMap((t) => t.lines.map((l) => ({ zh: l.zh, pinyin: l.pinyin, vi: l.vi, text: t.n })))
}

/** The book's own recordings of the lesson's texts (HSK 4), with their lines as transcript. */
export function bookRecordings(book: TextbookBook, lesson: number) {
  return (lessonOf(book, lesson)?.texts ?? [])
    .filter((t) => t.audio)
    .map((t) => ({ n: t.n, title: `Bài khóa ${t.n}${t.sceneZh ? ` · ${t.sceneZh}` : ''}`, audio: t.audio!, lines: t.lines }))
}
