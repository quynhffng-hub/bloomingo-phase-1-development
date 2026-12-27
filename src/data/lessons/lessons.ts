import { z } from 'zod'
import lessonsJson from '../../../data/lessons_stage0.json'
import lessonsStage1Json from '../../../data/lessons_stage1.json'
import lessonsStage2Json from '../../../data/lessons_stage2.json'
import lessonsStage3Json from '../../../data/lessons_stage3.json'
import lessonsStage4Json from '../../../data/lessons_stage4.json'
import { SECTION_KINDS } from '../content/hsk1Textbook'

export const LIFE_SECTIONS = ['time', 'age', 'prices', 'dates', 'digits', 'moneyUnits', 'rooms', 'decimals', 'fractions', 'percent', 'ordinals'] as const
export type LifeSection = (typeof LIFE_SECTIONS)[number]

/** Where a "cards" step takes its content from. Lessons never embed knowledge themselves. */
/** Giáo trình chuẩn HSK 1 (default), HSK 2, HSK 3 or HSK 4 (Tập 1). */
const textbookBook = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional()

const selectorSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('initials'), groups: z.array(z.string()).min(1) }),
  z.object({ kind: z.literal('finals'), groups: z.array(z.string()).min(1) }),
  z.object({ kind: z.literal('spellingRules'), ids: z.array(z.string()).min(1) }),
  z.object({ kind: z.literal('tones') }),
  z.object({ kind: z.literal('toneSandhi') }),
  z.object({ kind: z.literal('numbers'), from: z.number().int(), to: z.number().int(), sample: z.array(z.number().int()).optional() }),
  z.object({ kind: z.literal('numberRules'), ids: z.array(z.string()).min(1) }),
  z.object({ kind: z.literal('numberUnits') }),
  z.object({ kind: z.literal('numbersInLife'), sections: z.array(z.enum(LIFE_SECTIONS)).min(1) }),
  z.object({ kind: z.literal('basicStrokes') }),
  z.object({ kind: z.literal('compoundStrokes') }),
  z.object({ kind: z.literal('strokeOrderRules') }),
  z.object({ kind: z.literal('radicals'), from: z.number().int(), to: z.number().int() }),
  z.object({ kind: z.literal('structure') }),
  z.object({ kind: z.literal('characters'), set: z.literal('radical-characters') }),
  z.object({ kind: z.literal('confusables') }),
  z.object({ kind: z.literal('vocabulary'), unit: z.string() }),
  z.object({ kind: z.literal('numberIntro'), number: z.number().int().min(0) }),
  /** Giáo trình chuẩn HSK 1 (or HSK 2 with `book: 2`): the lesson's dialogues (data/hsk1_textbook.json, data/hsk2_textbook.json). */
  z.object({ kind: z.literal('hsk1Dialogue'), lesson: z.number().int().min(1).max(20), book: textbookBook }),
  /** Giáo trình chuẩn HSK 1 (or HSK 2 with `book: 2`): the lesson's grammar notes and comprehension questions. */
  z.object({ kind: z.literal('hsk1Grammar'), lesson: z.number().int().min(1).max(20), book: textbookBook }),
  /** Giáo trình chuẩn HSK 1 (or HSK 2 with `book: 2`): phonetics, characters, picture exercises, application activities and culture
   *  (HSK 2 also warm-up and workbook). `kinds` limits the cards to those section kinds; omitted = all. */
  z.object({ kind: z.literal('hsk1Practice'), lesson: z.number().int().min(1).max(20), book: textbookBook, kinds: z.array(z.enum(SECTION_KINDS)).min(1).optional() }),
  /** Giáo trình chuẩn HSK 2 appendix (data/hsk2_appendix.json): word list, supplementary words, characters and radicals. */
  z.object({ kind: z.literal('hsk2Appendix') }),
  z.object({ kind: z.literal('hsk3Appendix') }),
  z.object({ kind: z.literal('hsk4Appendix') }),
  /** Chặng 2: the unit's HSK 2 words and sentences (data/stage2_phrases.json). */
  z.object({ kind: z.literal('stage2Phrases'), unit: z.string().regex(/^s2-u\d+$/) }),
  /** Chặng 2: the unit's question → answer pairs. */
  z.object({ kind: z.literal('stage2Dialogues'), unit: z.string().regex(/^s2-u\d+$/) }),
])

export const QUIZ_GENERATORS = [
  'initial-group',
  'initial-pair',
  'initial-example',
  'final-group',
  'spelling-example',
  'tone-mark',
  'tone-contour',
  'sandhi-spoken',
  'number-hanzi',
  'hanzi-pinyin',
  'unit-meaning',
  'large-number-pinyin',
  'life-pinyin',
  'stroke-name',
  'compound-stroke-name',
  'order-rule',
  'radical-meaning',
  'radical-form',
  'layout-example',
  'writing-definition',
  'hanzi-meaning',
  'meaning-hanzi',
  'confusable',
  'stroke-count',
  'vocab-meaning',
  'meaning-vocab',
  'vocab-pinyin',
  'number-focus',
  'initial-fill',
  'initial-aspiration',
  'initial-match',
  'initial-listen',
  'final-fill',
  'final-match',
  'tone-number',
  'tone-example',
  'tone-listen',
  'sandhi-rule',
  'number-order',
  'number-match',
  'number-listen',
  'number-fill',
  'life-meaning',
  'stroke-order-sort',
  'stroke-first',
  'stroke-match',
  'radical-of-char',
  'radical-match',
  'hanzi-match',
  'radical-char-pinyin',
  'hanzi-listen',
  'topic-review',
  'dialogue-meaning',
  'dialogue-reply',
  'dialogue-pinyin',
  'dialogue-listen',
  'phrase-meaning',
  'phrase-sentence',
  'phrase-pinyin',
  'phrase-listen',
  'phrase-reply',
] as const

const quizStepSchema = z.object({
  type: z.literal('quiz'),
  generator: z.enum(QUIZ_GENERATORS),
  count: z.number().int().min(1).max(10),
  groups: z.array(z.string()).optional(),
  from: z.number().int().optional(),
  to: z.number().int().optional(),
  sections: z.array(z.enum(LIFE_SECTIONS)).optional(),
  /** Vocabulary and phrase generators: limit answers to this unit. */
  unit: z.string().optional(),
  /** 'topic-review': which topic's question bank to mix. */
  topic: z.enum(['initials', 'finals', 'tones', 'numbers', 'strokes', 'hanzi']).optional(),
  /** Dialogue generators: Giáo trình chuẩn lesson number. */
  lesson: z.number().int().min(1).max(20).optional(),
  /** Dialogue generators: which Giáo trình chuẩn (1 = HSK 1, default; 2 = HSK 2; 3 = HSK 3; 4 = HSK 4 Tập 1). */
  book: textbookBook,
})

export const lessonSchema = z.object({
  id: z.string().regex(/^s\d+-u\d+-l\d+$/),
  unitId: z.string(),
  order: z.number().int().positive(),
  title: z.string().min(1),
  objectiveVi: z.string().min(1),
  estimatedMinutes: z.number().int().positive(),
  steps: z.array(z.discriminatedUnion('type', [z.object({ type: z.literal('cards'), selector: selectorSchema }), quizStepSchema])).min(1),
})

export type Lesson = z.infer<typeof lessonSchema>
export type CardSelector = z.infer<typeof selectorSchema>
export type QuizStep = z.infer<typeof quizStepSchema>
export type QuizGenerator = (typeof QUIZ_GENERATORS)[number]

const fileSchema = z.object({ meta: z.object({ title: z.string(), xpPerFirstCompletion: z.number().int().nonnegative() }).passthrough(), lessons: z.array(lessonSchema) })
const parsed = fileSchema.parse(lessonsJson)
const parsedStage1 = fileSchema.parse(lessonsStage1Json)
const parsedStage2 = fileSchema.parse(lessonsStage2Json)
const parsedStage3 = fileSchema.parse(lessonsStage3Json)
const parsedStage4 = fileSchema.parse(lessonsStage4Json)

export const lessons: Lesson[] = [...parsed.lessons, ...parsedStage1.lessons, ...parsedStage2.lessons, ...parsedStage3.lessons, ...parsedStage4.lessons]
export const XP_PER_FIRST_COMPLETION = parsed.meta.xpPerFirstCompletion

export function findLesson(id: string | undefined): Lesson | undefined {
  return lessons.find((l) => l.id === id)
}

/** Lesson ids per curriculum unit, in lesson order. */
export function lessonIdsForUnit(unitId: string): string[] {
  return lessons
    .filter((l) => l.unitId === unitId)
    .sort((a, b) => a.order - b.order)
    .map((l) => l.id)
}
