import { textbookOf, type TextbookBook, type TextbookLesson } from '@/data/content/hsk1Textbook'
import { findCharacter, type CharacterEntry } from '@/features/hanzi/characters'
import { resolveCards, type LessonCard } from '@/features/lessons/content'
import { toneOf } from '@/utils/pinyin'

/**
 * Skill modules (Đọc, Ngữ pháp, Viết) built only from content already in the app:
 * Giáo trình chuẩn HSK 1 (Chặng 1), HSK 2 (Chặng 2), HSK 3 (Chặng 3) and HSK 4 Tập 1 (Chặng 4). Nothing here adds Chinese text of its own.
 */
export const BOOKS: Array<{ book: TextbookBook; label: string; stage: string }> = [
  { book: 1, label: 'Giáo trình chuẩn HSK 1', stage: 'Chặng 1' },
  { book: 2, label: 'Giáo trình chuẩn HSK 2', stage: 'Chặng 2' },
  { book: 3, label: 'Giáo trình chuẩn HSK 3', stage: 'Chặng 3' },
  { book: 4, label: 'Giáo trình chuẩn HSK 4 (Tập 1)', stage: 'Chặng 4' },
]

export const parseBook = (v: string | null): TextbookBook => (v === '2' ? 2 : v === '3' ? 3 : v === '4' ? 4 : 1)
/** A lesson number that exists in the book (HSK 1/2: 1–15, HSK 3: 1–20, HSK 4 Tập 1: 1–10); anything else falls back to 1. */
export const parseLesson = (v: string | null, book: TextbookBook = 1): number => {
  const n = Number(v)
  return Number.isInteger(n) && textbookOf(book).some((l) => l.lesson === n) ? n : 1
}
/** Whether the book prints a Vietnamese translation of its dialogue lines (Giáo trình chuẩn HSK 3 and HSK 4 do not). */
export const hasLineTranslations = (book: TextbookBook) => textbookOf(book).some((l) => l.texts.some((t) => t.lines.some((x) => x.vi)))
export const lessonLabel = (l: TextbookLesson) => `Bài ${l.lesson}: ${l.titleZh}${l.titleVi ? ` — ${l.titleVi}` : ''}`

/** Roadmap lesson id that holds a textbook lesson's dialogues (lN-2) or notes (lN-3). */
export const roadmapLessonId = (book: TextbookBook, lesson: number, part: 'dialogue' | 'notes') => `s${book}-u${lesson}-l${part === 'dialogue' ? 2 : 3}`

// ---------- Đọc ----------
export const readingCards = (book: TextbookBook, lesson: number): LessonCard[] => resolveCards({ kind: 'hsk1Dialogue', lesson, book })

// ---------- Ngữ pháp ----------
export interface GrammarNote {
  id: string
  book: TextbookBook
  lesson: number
  titleZh: string
  titleVi: string
  /** Lower-cased text used by the search box. */
  haystack: string
}

export const grammarNotes: GrammarNote[] = BOOKS.flatMap(({ book }) =>
  textbookOf(book).flatMap((l) =>
    l.notes.map((n, i) => ({
      id: `hsk${book}-${l.lesson}-note-${i + 1}`,
      book,
      lesson: l.lesson,
      titleZh: n.titleZh,
      titleVi: n.titleVi,
      haystack: [n.titleZh, n.titleVi, n.bodyVi, ...n.examples.map((e) => e.zh)].join(' ').toLowerCase(),
    })),
  ),
)

/** Lessons whose notes are missing from the scan (shown as such, not hidden). */
export const lessonsWithoutNotes = BOOKS.flatMap(({ book }) => textbookOf(book).filter((l) => l.notes.length === 0).map((l) => ({ book, lesson: l.lesson, missing: l.missing ?? '' })))

export function searchGrammar(query: string, book: TextbookBook | 'all'): GrammarNote[] {
  const q = query.trim().toLowerCase()
  return grammarNotes.filter((n) => (book === 'all' || n.book === book) && (!q || n.haystack.includes(q)))
}

/** The note's explanation card, its tables and (HSK 3) its 练一练 practice, exactly as in the lesson. */
export const grammarCards = (note: GrammarNote): LessonCard[] =>
  resolveCards({ kind: 'hsk1Grammar', lesson: note.lesson, book: note.book }).filter((c) => c.id === note.id || c.id.startsWith(`${note.id}-table-`) || c.id === `${note.id}-practice`)

// ---------- Viết ----------
const HAN = /^\p{Script=Han}$/u

/** Every single-character new word of the books: the book's own reading and meaning for that character. */
const bookReadings = new Map<string, Array<{ pinyin: string; vi: string; book: TextbookBook; lesson: number }>>()
for (const { book } of BOOKS)
  for (const l of textbookOf(book))
    for (const w of l.texts.flatMap((t) => t.words))
      if (HAN.test(w.hanzi)) {
        const list = bookReadings.get(w.hanzi) ?? []
        if (!list.some((r) => r.pinyin === w.pinyin)) list.push({ pinyin: w.pinyin, vi: w.vi, book, lesson: l.lesson })
        bookReadings.set(w.hanzi, list)
      }

/**
 * The characters of a lesson's new words, in order of first appearance, ready for the writing pad.
 * Reading and meaning come from (1) the same lesson's single-character word, (2) the only reading the
 * textbooks give for that character, (3) the app's character data. Otherwise no reading is shown and the
 * word it comes from is given instead — the app never guesses a character's reading from a word.
 */
export function writingCharacters(book: TextbookBook, lesson: number): CharacterEntry[] {
  const l = textbookOf(book).find((x) => x.lesson === lesson)
  if (!l) return []
  const words = l.texts.flatMap((t) => t.words)
  const seen = new Set<string>()
  const out: CharacterEntry[] = []
  for (const w of words)
    for (const ch of w.hanzi) {
      if (!HAN.test(ch) || seen.has(ch)) continue
      seen.add(ch)
      const own = words.find((x) => x.hanzi === ch)
      // A candidate reading is used only when that exact syllable (with tone) occurs in the word's Pinyin,
      // so a polyphonic character (觉 jué/jiào, 长 cháng/zhǎng) never gets the wrong one.
      const wordPy = w.pinyin.toLowerCase().replace(/[\s']/g, '')
      const fits = (py: string) => wordPy.includes(py.toLowerCase())
      const known = findCharacter(ch)
      const candidates = [...(bookReadings.get(ch) ?? []), ...(known ? [{ pinyin: known.pinyin, vi: known.meanings.join('; ') }] : [])].filter((r) => fits(r.pinyin))
      const reading = own ? { pinyin: own.pinyin, vi: own.vi } : (candidates[0] ?? null)
      const context = ch === w.hanzi ? [] : [`Trong từ ${w.hanzi} (${w.pinyin}): ${w.vi}`]
      out.push({
        hanzi: ch,
        pinyin: reading?.pinyin ?? '',
        tone: reading ? toneOf(reading.pinyin) : 0,
        meanings: [...(reading ? [reading.vi] : []), ...context],
        words: [],
        sentences: [],
        level: 'beginner',
        sources: [`GTC-HSK${book} tr.${l.bookPage}`],
      })
    }
  return out
}
