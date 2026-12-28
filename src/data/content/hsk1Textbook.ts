import { z } from 'zod'
import textbookJson from '../../../data/hsk1_textbook.json'
import textbook2Json from '../../../data/hsk2_textbook.json'
import textbook3Json from '../../../data/hsk3_textbook.json'
import textbook4Json from '../../../data/hsk4_textbook.json'
import { smoothVi, smoothWord } from './viSmooth'

/**
 * Giáo trình chuẩn HSK 1 (data/hsk1_textbook.json), HSK 2 (data/hsk2_textbook.json) and HSK 3 (data/hsk3_textbook.json): dialogues, grammar notes, questions and the
 * extra sections (phonetics, characters, exercises, application, culture; for HSK 2 also warm-up and the workbook's reading/character parts).
 * Transcribed from the textbook scan; every Pinyin line was aligned character by character with CC-CEDICT.
 * HSK 3: the book prints no Vietnamese translation of the texts, so line `vi` is null there; text 4 of lessons 11–20 is a
 * narrative paragraph (speaker null).
 * HSK 4 (Tập 1, data/hsk4_textbook.json): 10 lessons, no line translations either; each text links its recording (public/audio/hsk4/).
 */
/** warmup = 热身; workbook = Sách bài tập (cited as SBT-HSK2). */
export const SECTION_KINDS = ['phonetics', 'classroom', 'hanzi', 'exercise', 'application', 'culture', 'warmup', 'workbook', 'proverb', 'extension'] as const
const sectionKind = z.enum(SECTION_KINDS)
const entrySchema = z.object({ hanzi: z.string().min(1), pinyin: z.string().min(1), vi: z.string().min(1) })
const tableSchema = z.object({ head: z.array(z.string()).min(1), rows: z.array(z.array(z.string())).min(1) })

const lessonSchema = z.object({
  lesson: z.number().int().min(1).max(20),
  titleZh: z.string().min(1),
  titlePinyin: z.string().min(1),
  titleVi: z.string().min(1),
  bookPage: z.number().int().positive(),
  missing: z.string().optional(),
  texts: z
    .array(
      z.object({
        n: z.number().int().positive(),
        /** Printed page of this text (HSK 3). */
        page: z.number().int().positive().optional(),
        /** Footnote printed under the text. */
        note: z.string().min(1).optional(),
        sceneZh: z.string().optional(),
        sceneVi: z.string().optional(),
        /** Pinyin of the scene line, as printed (HSK 4). */
        scenePinyin: z.string().min(1).optional(),
        /** Recording of the whole text, a path under public/ (HSK 4). */
        audio: z.string().regex(/^audio\/[\w/-]+\.mp3$/).optional(),
        lines: z
          .array(
            z.object({
              speaker: z.string().min(1).nullable(),
              zh: z.string().min(1),
              pinyin: z.string().min(1),
              vi: z.string().min(1).nullable(),
              /** The book's own translation, when `vi` was smoothed (data/vi_smooth.json). */
              viSource: z.string().min(1).optional(),
            }),
          )
          .min(1),
        words: z.array(
          z.object({
            hanzi: z.string().min(1),
            pinyin: z.string().min(1),
            pos: z.string().nullable(),
            vi: z.string().min(1),
            supplementary: z.boolean(),
            /** The book's own meaning, when `vi` was smoothed (data/vi_smooth.json). */
            viSource: z.string().min(1).optional(),
          }),
        ),
        proper: z.array(entrySchema),
      }),
    )
    .min(1),
  notes: z.array(
    z.object({
      titleZh: z.string().min(1),
      titleVi: z.string().min(1),
      /** Printed page of the note (HSK 3). */
      page: z.number().int().positive().optional(),
      bodyVi: z.string().min(1),
      examples: z.array(z.object({ zh: z.string().min(1) })),
      tables: z.array(tableSchema),
      glossary: z.array(entrySchema),
      /** 练一练: sentences to complete ("____" marks the blank); the book prints no answers (except HSK 4 比一比). */
      practice: z
        .object({
          vi: z.string().min(1),
          items: z.array(z.string().min(1)).min(1),
          /** HSK 4 比一比: printed answers, one per item (items 1–2 are the book's worked samples). */
          answerKey: z.object({ page: z.number().int().positive(), items: z.array(z.string().min(1)).min(1) }).optional(),
        })
        .refine((p) => !p.answerKey || p.answerKey.items.length === p.items.length, { message: 'one answer per practice item' })
        .optional(),
    }),
  ),
  readingList: z.array(z.object({ zh: z.string().min(1), pinyin: z.string().min(1), vi: z.string().min(1) })),
  questions: z.array(z.object({ zh: z.string().min(1), pinyin: z.string().min(1), correction: z.string().optional() })),
  /** 'personal': answer about yourself (根据实际情况回答问题); 'comprehension': answer from the dialogues. */
  questionsKind: z.enum(['personal', 'comprehension']).optional(),
  /** Phonetics, characters, picture exercises, classroom phrases, application activities and culture notes. */
  sections: z.array(
    z.object({
      kind: sectionKind,
      page: z.number().int().positive(),
      titleZh: z.string().min(1),
      titleVi: z.string().min(1),
      bodyVi: z.string().min(1).optional(),
      bodyZh: z.string().min(1).optional(),
      /** A crop of the printed page (path under public/), for parts that need a picture. */
      image: z.object({ src: z.string().regex(/^textbook\/[\w/-]+\.(jpg|png|webp)$/), alt: z.string().min(1) }).optional(),
      items: z.array(
        z.object({
          zh: z.string().min(1),
          pinyin: z.string().min(1).nullable(),
          vi: z.string().min(1).nullable(),
          /** Printed question number or option letter, e.g. "Câu 16", "Lựa chọn A". */
          label: z.string().min(1).optional(),
          /** Correction of a misprint. */
          note: z.string().min(1).optional(),
          /** The book's own translation, when `vi` was smoothed (data/vi_smooth.json). */
          viSource: z.string().min(1).optional(),
        }),
      ),
      tables: z.array(tableSchema),
      /** Printed answers ("Câu N" items in order), from the book's answer pages (HSK 4). */
      answerKey: z.object({ page: z.number().int().positive(), items: z.array(z.string().min(1)).min(1) }).optional(),
    }),
  ),
}).refine((l) => (l.questions.length > 0) === (l.questionsKind !== undefined), { message: 'questionsKind is required exactly when the lesson has questions' })

const fileSchema = (id: 'GTC-HSK1' | 'GTC-HSK2' | 'GTC-HSK3' | 'GTC-HSK4', count = 15) =>
  z.object({
    meta: z.object({ title: z.string(), updatedAt: z.string(), source: z.object({ id: z.literal(id) }).passthrough(), missing: z.string() }).passthrough(),
    lessons: z.array(lessonSchema).length(count),
  })
const parsed = fileSchema('GTC-HSK1').parse(textbookJson)
const parsed2 = fileSchema('GTC-HSK2').parse(textbook2Json)
const parsed3 = fileSchema('GTC-HSK3', 20).parse(textbook3Json)
const parsed4 = fileSchema('GTC-HSK4', 10).parse(textbook4Json)

export type TextbookLesson = z.infer<typeof lessonSchema>

/** HSK 1–2: apply the smoother Vietnamese of data/vi_smooth.json to dialogue lines, new words and 课堂用语 (book text unchanged). */
function withSmoothVi(lessons: TextbookLesson[], book: 1 | 2): TextbookLesson[] {
  return lessons.map((l) => ({
    ...l,
    texts: l.texts.map((t) => ({ ...t, lines: t.lines.map((x, i) => smoothVi(`hsk${book}:${l.lesson}-${t.n}-${i}`, x)), words: t.words.map(smoothWord) })),
    sections: l.sections.map((s) => (book === 1 && s.kind === 'classroom' ? { ...s, items: s.items.map((it, i) => smoothVi(`class:${l.lesson}-${i}`, it)) } : s)),
  }))
}
export type TextbookSection = TextbookLesson['sections'][number]
export type DialogueLine = TextbookLesson['texts'][number]['lines'][number]
/** Which Giáo trình chuẩn: 1 = HSK 1 (Chặng 1), 2 = HSK 2 (Chặng 2), 3 = HSK 3 (Chặng 3), 4 = HSK 4 Tập 1 (Chặng 4). */
export type TextbookBook = 1 | 2 | 3 | 4
export const hsk1Textbook: TextbookLesson[] = withSmoothVi(parsed.lessons, 1)
export const hsk1TextbookMeta = parsed.meta
export const hsk2Textbook: TextbookLesson[] = withSmoothVi(parsed2.lessons, 2)
export const hsk2TextbookMeta = parsed2.meta
export const hsk3Textbook: TextbookLesson[] = parsed3.lessons
export const hsk3TextbookMeta = parsed3.meta
export const hsk4Textbook: TextbookLesson[] = parsed4.lessons
export const hsk4TextbookMeta = parsed4.meta
const BOOKS = { 1: hsk1Textbook, 2: hsk2Textbook, 3: hsk3Textbook, 4: hsk4Textbook }
export const textbookOf = (book: TextbookBook = 1) => BOOKS[book]
export const textbookLesson = (n: number, book: TextbookBook = 1) => textbookOf(book).find((l) => l.lesson === n)

const norm = (s: string) => s.replace(/[\s，。！？、：；,.!?:;“”"]/g, '')
const indexOf = (book: TextbookLesson[]) => new Map(book.flatMap((l) => l.texts.flatMap((t) => t.lines.map((line) => [norm(line.zh), line] as const))))
const lineIndex = { 1: indexOf(hsk1Textbook), 2: indexOf(hsk2Textbook), 3: indexOf(hsk3Textbook), 4: indexOf(hsk4Textbook) }
/** A dialogue line of the same book with exactly this Chinese text (punctuation ignored), so a note example can borrow its Pinyin. */
export const findDialogueLine = (zh: string, book: TextbookBook = 1) => lineIndex[book].get(norm(zh)) ?? null
