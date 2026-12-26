import { z } from 'zod'
import hanziJson from '../../../data/hanzi_foundations.json'
import numbersJson from '../../../data/numbers_zh_vi.json'
import pinyinJson from '../../../data/pinyin_initials_finals.json'

/**
 * Foundation learning content (Pinyin, tones, numbers, Hanzi) from data/*.json.
 * Source of truth: the reference documents in references/ (see docs/09_MILESTONE3_LESSONS.md).
 * Items carrying `flags` (missing data / contradiction / suspected error) must not be used in lessons.
 */

const reviewSchema = z.object({
  status: z.literal('source-reference'),
  reviewedAt: z.string(),
  policy: z.string(),
})

const metaSchema = z
  .object({
    title: z.string(),
    review: reviewSchema,
    origin: z.string(),
    sources: z.record(z.string(), z.string()),
    citations: z.record(z.string(), z.array(z.string())),
  })
  .passthrough()

/** A data issue (missing data / contradiction / suspected error). Flagged content is never used in lessons. */
export const flagSchema = z.object({
  type: z.enum(['missing-data', 'contradiction', 'suspected-error']),
  flagId: z.string(),
  noteVi: z.string(),
})
const flags = z.array(flagSchema).default([])

export const exampleSchema = z.object({
  hanzi: z.string().min(1).nullable(),
  pinyin: z.string().min(1).nullable(),
  meaningVi: z.string().min(1).nullable(),
  level: z.enum(['beginner', 'advanced']).optional(),
  sources: z.array(z.string()).min(1).optional(),
  /** Radical form the example contains (e.g. 手 vs 扌). */
  form: z.string().optional(),
  /** Content proposed but not yet approved — never shown in lessons. */
  pendingReview: z.boolean().optional(),
  noteVi: z.string().optional(),
})

const sandhiExampleSchema = z.object({
  hanzi: z.string().min(1),
  pinyinCitation: z.string().min(1),
  pinyinSpoken: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]),
  meaningVi: z.string().nullable(),
  sources: z.array(z.string()).min(1),
})

export const pinyinDataSchema = z.object({
  meta: metaSchema,
  initials: z.array(
    z.object({
      id: z.string(),
      symbol: z.string(),
      group: z.enum(['labial', 'apical', 'velar', 'dental', 'retroflex', 'palatal']),
      groupVi: z.string(),
      aspirated: z.boolean().nullable(),
      aspirationPair: z.string().nullable(),
      groupNumber: z.number().int().min(1).max(6),
      approxVi: z.string(),
      readingVi: z.string(),
      guideVi: z.string().nullable(),
      example: exampleSchema,
      sources: z.array(z.string()).min(1),
      flags,
    }),
  ),
  finals: z.array(
    z.object({
      id: z.string(),
      symbol: z.string(),
      group: z.enum(['simple', 'compound', 'nasal', 'retroflex']),
      groupVi: z.string(),
      afterInitialSpelling: z.string().optional(),
      sources: z.array(z.string()).min(1),
    }),
  ),
  spellingRules: z.array(
    z.object({ id: z.string(), ruleVi: z.string(), spellings: z.array(z.string()).optional(), examples: z.array(exampleSchema), sources: z.array(z.string()) }),
  ),
  tones: z.array(
    z.object({
      tone: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal('neutral')]),
      mark: z.string(),
      contour: z.string().nullable(),
      nameVi: z.string(),
      descriptionVi: z.string(),
      example: exampleSchema.nullable(),
      sources: z.array(z.string()).min(1),
      flags,
    }),
  ),
  toneSandhi: z.object({
    conventionVi: z.string(),
    rules: z.array(z.object({ id: z.string(), ruleVi: z.string(), examples: z.array(sandhiExampleSchema).min(1), sources: z.array(z.string()) })),
  }),
})

const pairSchema = z.object({ hanzi: z.string().min(1), pinyin: z.string().min(1), meaningVi: z.string().min(1), sources: z.array(z.string()).min(1) })
const ruleWithExamples = z.object({ ruleVi: z.string(), examples: z.array(pairSchema) })

export const numbersDataSchema = z.object({
  meta: metaSchema,
  items: z.array(
    z.object({
      number: z.number().int().min(0),
      hanzi: z.string(),
      pinyin: z.string(),
      meaningVi: z.string(),
      derivedByRule: z.boolean(),
      sources: z.array(z.string()).min(1),
    }),
  ),
  units: z.array(z.object({ value: z.number(), hanzi: z.string(), pinyin: z.string(), meaningVi: z.string(), sources: z.array(z.string()) })),
  largeNumberExamples: z.array(pairSchema.extend({ number: z.number() })),
  rules: z.array(z.object({ id: z.string(), ruleVi: z.string(), examples: z.array(pairSchema) })),
  dates: z.object({ structureVi: z.string(), terms: z.array(pairSchema), examples: z.array(pairSchema), sentence: pairSchema, formatNote: z.string() }),
  time: z.array(pairSchema),
  age: z.array(pairSchema),
  ageDialogue: z.array(pairSchema),
  quantity: z.object({ structureVi: z.string(), examples: z.array(pairSchema), flags }),
  roomAndHouseNumbers: z.array(pairSchema),
  money: z.object({ units: z.array(pairSchema), prices: z.array(pairSchema) }),
  decimals: ruleWithExamples,
  fractions: ruleWithExamples,
  percent: ruleWithExamples,
  ordinals: ruleWithExamples,
})

const looseExample = z.object({ hanzi: z.string().min(1), pinyin: z.string().nullable() }).passthrough()

export const hanziDataSchema = z.object({
  meta: metaSchema,
  basicStrokes: z.array(
    z.object({ id: z.string(), nameVi: z.string(), nameZh: z.string(), pinyin: z.string(), howToWriteVi: z.string(), examples: z.array(exampleSchema).min(1), sources: z.array(z.string()) }),
  ),
  compoundStrokes: z.array(z.object({ nameVi: z.string(), nameZh: z.string(), examples: z.array(exampleSchema).min(1), sources: z.array(z.string()), flags })),
  strokeOrderRules: z.array(z.object({ id: z.string(), ruleVi: z.string(), example: looseExample, sources: z.array(z.string()) })),
  supplementaryRules: z.array(z.object({ id: z.string(), ruleVi: z.string(), examples: z.array(looseExample).min(1), sources: z.array(z.string()) })),
  radicalsLevel1: z.array(
    z.object({
      radical: z.string(),
      forms: z.array(z.string()),
      pinyin: z.string().nullable(),
      meaningVi: z.string().nullable(),
      usageVi: z.string().optional(),
      examples: z.array(exampleSchema).min(1),
      sources: z.array(z.string()),
      flags,
    }),
  ),
  confusableNote: z.string().min(1),
  strokeOrderRulesNote: z.string().min(1),
  confusableSets: z.array(
    z.object({
      id: z.string(),
      titleVi: z.string(),
      noteVi: z.string(),
      noteSource: z.string(),
      basis: z.enum(['source-contrast', 'paired-from-cards']),
      items: z
        .array(
          z.object({
            label: z.string(),
            radical: z.string(),
            pinyin: z.string(),
            meaningVi: z.string(),
            examples: z.array(z.object({ hanzi: z.string(), pinyin: z.string(), meaningVi: z.string(), sources: z.array(z.string()) })).min(1),
            sources: z.array(z.string()),
          }),
        )
        .min(2),
    }),
  ),
  structure: z.object({
    levels: z.array(z.object({ id: z.string(), nameVi: z.string(), descriptionVi: z.string() })),
    layouts: z.array(z.object({ id: z.string(), nameVi: z.string(), examples: z.array(looseExample) })),
    sixWritings: z.array(
      z.object({ id: z.string(), nameVi: z.string(), descriptionVi: z.string(), examples: z.array(looseExample), level: z.enum(['beginner', 'advanced']) }),
    ),
    sources: z.array(z.string()),
  }),
})

export type ContentExample = z.infer<typeof exampleSchema>
export type PinyinData = z.infer<typeof pinyinDataSchema>
export type NumbersData = z.infer<typeof numbersDataSchema>
export type HanziData = z.infer<typeof hanziDataSchema>

export const pinyinData = pinyinDataSchema.parse(pinyinJson)
export const numbersData = numbersDataSchema.parse(numbersJson)
export const hanziData = hanziDataSchema.parse(hanziJson)
