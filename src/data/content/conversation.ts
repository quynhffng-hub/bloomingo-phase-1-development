import { z } from 'zod'
import { smoothVi } from './viSmooth'
import json from '../../../data/daily_conversation.json'

/**
 * Daily-conversation sentences selected from "3000 câu giao tiếp tiếng Trung thường ngày" (ONBU PDF,
 * references/05-giao-tiep). Only sentences whose Pinyin matched CC-CEDICT word by word were imported;
 * the rest are listed in references/05-giao-tiep/ONBU_can_ra_soat.json for review.
 */
const TOPIC_IDS = ['greeting', 'self-intro', 'family', 'school', 'time', 'food', 'shopping', 'directions', 'transport', 'daily'] as const
const itemSchema = z.object({
  id: z.string(),
  no: z.number().int().positive(),
  topic: z.enum(TOPIC_IDS),
  level: z.number().int().min(1).max(3),
  vi: z.string().min(1),
  zh: z.string().min(1),
  pinyin: z.string().min(1),
  tokens: z.array(z.object({ zh: z.string().min(1), pinyin: z.string() })).min(1),
  page: z.number().int().positive(),
  check: z.enum(['pinyin-matches-cedict', 'pinyin-matches-cedict-neutral-tone']),
  replyTo: z.string().optional(),
  /** The book's own translation, when `vi` was smoothed (data/vi_smooth.json). */
  viSource: z.string().min(1).optional(),
})
const parsed = z
  .object({
    meta: z.object({ title: z.string(), source: z.string(), updatedAt: z.string() }).passthrough(),
    topics: z.array(z.object({ id: z.enum(TOPIC_IDS), titleVi: z.string() })),
    items: z.array(itemSchema),
  })
  .parse(json)

export type ConversationTopic = (typeof TOPIC_IDS)[number]
export type ConversationLine = z.infer<typeof itemSchema>
export const conversationTopics = parsed.topics
export const conversationLines: ConversationLine[] = parsed.items.map((i) => smoothVi(`onbu:${i.id}`, i))
export const conversationMeta = parsed.meta
export const findLine = (id: string) => conversationLines.find((l) => l.id === id)
