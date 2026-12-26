import { z } from 'zod'
import { conversationLines, findLine, type ConversationLine, type ConversationTopic } from '@/data/content/conversation'
import { hsk1Textbook, textbookLesson } from '@/data/content/hsk1Textbook'
import { shuffle, type Rng } from '@/features/lessons/quiz'
import { vocabLibrary } from '@/features/vocabulary/library'

/**
 * Multi-turn conversation practice ("Trò chuyện cùng Tiểu Ái").
 *
 * Two engines share one chat UI:
 *  - Scripted (offline, always available): questions and model answers are the verified question → answer
 *    pairs of data/daily_conversation.json (ONBU). The learner's reply is COMPARED with the model answer
 *    (characters and words); this is not free grammar checking and the UI says so.
 *  - AI (optional): only when a tutor server answers at /api/tutor (server/ai-tutor-server.mjs, needs an
 *    API key on the server). Its Chinese/Pinyin is machine-generated and labelled "AI tạo, chưa kiểm duyệt".
 */
export interface Sentence {
  zh: string
  pinyin: string
  vi: string
}
export type FeedbackLevel = 'match' | 'close' | 'different' | 'not-chinese'
export interface Feedback {
  level: FeedbackLevel
  /** One or two short lines in Vietnamese. */
  notes: string[]
  /** Suggested/corrected sentence. */
  better: Sentence | null
  /** Words of the model/corrected sentence the learner left out (for the summary). */
  missing: Array<{ zh: string; pinyin: string }>
  /** Words of the verified model answer (scripted mode), used for the "new words" summary. */
  modelTokens?: Array<{ zh: string; pinyin: string }>
  grammarChecked: boolean
}
export interface ChatMessage {
  id: string
  role: 'tutor' | 'learner' | 'system'
  text: string
  sentence?: Sentence
  feedback?: Feedback
  /** AI output is not reviewed. */
  machine?: boolean
}

// ---------- Scripted scenarios (verified ONBU pairs, Giáo trình chuẩn HSK 1 dialogues) ----------
/** A verified sentence used as a question or model answer (ONBU line or textbook dialogue line). */
export interface ModelLine {
  id: string
  zh: string
  pinyin: string
  vi: string
  level: number
  /** Words of the sentence with their Pinyin, used to name missing words. */
  tokens: Array<{ zh: string; pinyin: string }>
}
export interface ScriptTurn {
  question: ModelLine
  answer: ModelLine
}
export interface Scenario {
  id: string
  titleVi: string
  topics: ConversationTopic[]
}
/** Grouped by the topic of the QUESTION so every scenario has enough verified pairs for a real conversation. */
export const SCRIPTED_SCENARIOS: Scenario[] = [
  { id: 'lam-quen', titleVi: 'Làm quen, giới thiệu bản thân và gia đình', topics: ['greeting', 'self-intro', 'family'] },
  { id: 'truong-hoc', titleVi: 'Trường học và học tập', topics: ['school'] },
  { id: 'sinh-hoat', titleVi: 'Thời gian và sinh hoạt hằng ngày', topics: ['time', 'daily'] },
  { id: 'mua-sam', titleVi: 'Mua sắm, gọi món, hỏi đường và đi lại', topics: ['shopping', 'food', 'directions', 'transport'] },
]
export const SCRIPTED_TURNS_PER_ROUND = 5

export function scenarioPairs(s: Scenario): Array<{ question: ConversationLine; answer: ConversationLine }> {
  return conversationLines
    .filter((a) => a.replyTo)
    .map((a) => ({ answer: a, question: findLine(a.replyTo!)! }))
    .filter((t) => t.question && s.topics.includes(t.question.topic))
}

/** Role-play scenarios: one per textbook lesson; the learner answers as speaker B, in dialogue order. */
export interface TextbookScenario {
  id: string
  lesson: number
  titleVi: string
}
export const TEXTBOOK_SCENARIOS: TextbookScenario[] = hsk1Textbook.map((l) => ({ id: `hsk1-${l.lesson}`, lesson: l.lesson, titleVi: `Bài ${l.lesson}: ${l.titleVi}` }))

/** Library words found in a sentence (longest match first), with their dictionary Pinyin. */
function libraryTokens(zh: string): ModelLine['tokens'] {
  const out: ModelLine['tokens'] = []
  const chars = [...zh]
  for (let i = 0; i < chars.length; ) {
    let hit: { zh: string; pinyin: string } | null = null
    for (let len = Math.min(4, chars.length - i); len >= 1 && !hit; len--) {
      const w = chars.slice(i, i + len).join('')
      const v = vocabLibrary.find((x) => x.hanzi === w)
      if (v) hit = { zh: w, pinyin: v.pinyin }
    }
    if (hit) out.push(hit)
    i += hit ? [...hit.zh].length : 1
  }
  return out
}

/** Speaker change pairs of the lesson's dialogues, in book order (the learner plays the second speaker). */
export function textbookScript(lesson: number): ScriptTurn[] {
  const l = textbookLesson(lesson)
  if (!l) return []
  const line = (t: number, i: number): ModelLine => {
    const x = l.texts[t]!.lines[i]!
    return { id: `hsk1-${lesson}-${t + 1}-${i + 1}`, zh: x.zh, pinyin: x.pinyin, vi: x.vi ?? '', level: 1, tokens: libraryTokens(x.zh) }
  }
  return l.texts.flatMap((t, ti) =>
    t.lines.flatMap((x, i) => (i % 2 === 0 && t.lines[i + 1] && t.lines[i + 1]!.speaker !== x.speaker ? [{ question: line(ti, i), answer: line(ti, i + 1) }] : [])),
  )
}

/** Turn order: easier pairs first (by level), shuffled within a level. */
export function scenarioScript(s: Scenario, rng: Rng): ScriptTurn[] {
  const pairs = shuffle(scenarioPairs(s), rng)
  return pairs.sort((a, b) => Math.max(a.question.level, a.answer.level) - Math.max(b.question.level, b.answer.level))
}

export const sentenceOf = (l: ModelLine): Sentence => ({ zh: l.zh, pinyin: l.pinyin, vi: l.vi })

const PUNCT = /[\s\p{P}\p{S}]/gu
const HAN = /\p{Script=Han}/u
export const normalizeZh = (t: string) => t.replace(PUNCT, '')

function lcs(a: string[], b: string[]): number {
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) dp[i]![j] = a[i - 1] === b[j - 1] ? dp[i - 1]![j - 1]! + 1 : Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!)
  return dp[a.length]![b.length]!
}

/**
 * Compares a reply with the verified model answer. Honest about its limits: it only says how the reply
 * differs from the model sentence (missing words, order, extra characters), never "wrong grammar".
 */
export function compareWithModel(reply: string, model: ModelLine): Feedback {
  return { ...compare(reply, model), modelTokens: model.tokens.filter((t) => HAN.test(t.zh)) }
}
function compare(reply: string, model: ModelLine): Feedback {
  const better = sentenceOf(model)
  const r = [...normalizeZh(reply)]
  const m = [...normalizeZh(model.zh)]
  if (!r.some((c) => HAN.test(c)))
    return {
      level: 'not-chinese',
      notes: ['Hãy trả lời bằng chữ Hán (bộ gõ tiếng Trung, giọng nói, hoặc chọn một câu gợi ý).'],
      better,
      missing: [],
      grammarChecked: false,
    }
  if (r.join('') === m.join('')) return { level: 'match', notes: ['Giống câu mẫu. Rất tốt!'], better: null, missing: [], grammarChecked: false }
  const replyText = r.join('')
  const missing = model.tokens.filter((t) => HAN.test(t.zh) && !replyText.includes(t.zh)).map((t) => ({ zh: t.zh, pinyin: t.pinyin }))
  const extra = [...new Set(r.filter((c) => HAN.test(c) && !m.includes(c)))]
  const sameChars = missing.length === 0 && extra.length === 0
  const ratio = lcs(r, m) / Math.max(m.length, r.length)
  const notes: string[] = []
  const level: FeedbackLevel = ratio >= 0.6 || sameChars ? 'close' : 'different'
  if (sameChars) notes.push('Đủ các từ của câu mẫu nhưng thứ tự khác — so lại trật tự từ.')
  else if (level === 'different') notes.push('Câu của bạn khác nhiều so với câu mẫu — có thể vẫn đúng nếu ý bạn khác; xem câu mẫu bên dưới.')
  else {
    if (missing.length) notes.push(`Câu mẫu có thêm: ${missing.map((t) => `${t.zh} (${t.pinyin})`).join(', ')}.`)
    if (extra.length) notes.push(`Chữ không có trong câu mẫu: ${extra.join(' ')} — có thể vẫn đúng nếu ý bạn khác.`)
  }
  return { level, notes: notes.slice(0, 2), better, missing, grammarChecked: false }
}

/** Reply suggestions for beginners: the model answer + two other verified answers of the same scenario. */
export function suggestionsFor(turn: ScriptTurn, script: ScriptTurn[], rng: Rng): Sentence[] {
  const others = shuffle(
    script.filter((t) => t.answer.id !== turn.answer.id),
    rng,
  )
    .slice(0, 2)
    .map((t) => sentenceOf(t.answer))
  return shuffle([sentenceOf(turn.answer), ...others], rng)
}

// ---------- Summary ----------
export interface ChatSummary {
  turns: number
  newWords: Array<{ zh: string; pinyin: string; vi: string }>
  commonMistakes: string[]
  keySentences: Sentence[]
  assessment: string
  /** How the assessment was made (shown with it). */
  basis: string
}

/** Summary computed only from what was said in this conversation. */
export function summarizeScripted(messages: ChatMessage[], learnedIds: string[]): ChatSummary {
  const replies = messages.filter((m) => m.role === 'learner' && m.feedback)
  const used = new Map<string, { zh: string; pinyin: string; vi: string }>()
  // Words the learner actually used that belong to the verified model answer (Pinyin from the data);
  // meaning from the vocabulary library when it has the word. Already-learned items are skipped.
  for (const m of replies)
    for (const t of m.feedback!.modelTokens ?? []) {
      const lib = vocabLibrary.find((v) => v.hanzi === t.zh)
      if ([...t.zh].length >= 2 && m.text.includes(t.zh) && !(lib && learnedIds.includes(lib.id))) used.set(t.zh, { zh: t.zh, pinyin: t.pinyin, vi: lib?.meaningVi ?? '' })
    }
  const missCount = new Map<string, number>()
  for (const m of replies) for (const t of m.feedback!.missing) missCount.set(`${t.zh} (${t.pinyin})`, (missCount.get(`${t.zh} (${t.pinyin})`) ?? 0) + 1)
  const mistakes = [...missCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([w, n]) => `Thiếu ${w}${n > 1 ? ` · ${n} lần` : ''}`)
  const orderIssues = replies.filter((m) => m.feedback!.notes.some((n) => n.startsWith('Đủ các từ'))).length
  if (orderIssues) mistakes.push(`Sai trật tự từ · ${orderIssues} câu`)
  const notChinese = replies.filter((m) => m.feedback!.level === 'not-chinese').length
  if (notChinese) mistakes.push(`Trả lời không bằng chữ Hán · ${notChinese} lượt`)
  const key = replies.filter((m) => m.feedback!.level !== 'match' && m.feedback!.better).map((m) => m.feedback!.better!)
  const match = replies.filter((m) => m.feedback!.level === 'match').length
  const close = replies.filter((m) => m.feedback!.level === 'close').length
  const score = replies.length ? (match + close * 0.5) / replies.length : 0
  const assessment =
    replies.length === 0
      ? 'Chưa có lượt trả lời nào để đánh giá.'
      : score >= 0.8
        ? `Tốt — ${match}/${replies.length} câu giống câu mẫu, ${close} câu gần đúng. Bạn đã theo kịp cuộc hội thoại.`
        : score >= 0.5
          ? `Khá — ${match}/${replies.length} câu giống câu mẫu, ${close} câu gần đúng. Ôn lại các câu bên dưới rồi trò chuyện lại.`
          : `Cần luyện thêm — ${match}/${replies.length} câu giống câu mẫu, ${close} câu gần đúng. Hãy dùng “Gợi ý trả lời” và nghe câu mẫu.`
  return {
    turns: replies.length,
    newWords: [...used.values()].slice(0, 8),
    commonMistakes: mistakes,
    keySentences: key.length ? key.slice(0, 5) : replies.slice(0, 3).map((m) => m.feedback!.better ?? { zh: m.text, pinyin: '', vi: '' }).filter((s) => s.pinyin),
    assessment,
    basis: 'Đánh giá bằng cách so câu trả lời với câu mẫu đã kiểm chứng (không phải chấm ngữ pháp bằng AI).',
  }
}

// ---------- AI tutor client (optional server) ----------
export const AI_TOPICS: Array<{ id: string; titleVi: string }> = [
  { id: 'lam-quen', titleVi: 'Làm quen' },
  { id: 'gioi-thieu', titleVi: 'Giới thiệu bản thân' },
  { id: 'mua-sam', titleVi: 'Mua sắm' },
  { id: 'goi-mon', titleVi: 'Gọi món' },
  { id: 'hoi-duong', titleVi: 'Hỏi đường' },
  { id: 'truong-hoc', titleVi: 'Trường học' },
  { id: 'sinh-hoat', titleVi: 'Sinh hoạt hằng ngày' },
]
export const AI_TUTOR_URL = (import.meta.env.VITE_AI_TUTOR_URL as string | undefined) ?? '/api/tutor'

const sentenceSchema = z.object({ zh: z.string().min(1), pinyin: z.string(), vi: z.string() })
const aiTurnSchema = z.object({
  feedback: z
    .object({
      correct: z.boolean(),
      grammar: z.string(),
      vocabulary: z.string(),
      better: sentenceSchema.nullable(),
      explanation: z.string(),
    })
    .nullable(),
  reply: sentenceSchema,
  suggestions: z.array(sentenceSchema).max(4),
})
const aiSummarySchema = z.object({
  newWords: z.array(sentenceSchema),
  commonMistakes: z.array(z.string()),
  keySentences: z.array(sentenceSchema),
  assessment: z.string(),
})
export type AiTurn = z.infer<typeof aiTurnSchema>

export type AiStatus = { available: true; model: string } | { available: false; reason: string }

/** Asks the tutor server whether it is running and configured. Never throws. */
export async function checkAiTutor(fetchFn: typeof fetch = fetch): Promise<AiStatus> {
  try {
    const res = await fetchFn(`${AI_TUTOR_URL}/health`, { headers: { accept: 'application/json' } })
    if (!res.ok) return { available: false, reason: `Máy chủ AI chưa chạy (HTTP ${res.status}).` }
    const body = (await res.json()) as { ok?: boolean; model?: string; error?: string }
    return body.ok ? { available: true, model: body.model ?? 'AI' } : { available: false, reason: body.error ?? 'Máy chủ AI chưa được cấu hình.' }
  } catch {
    return { available: false, reason: 'Không kết nối được máy chủ AI.' }
  }
}

export interface AiRequest {
  action: 'start' | 'turn' | 'summary'
  topic: string
  level: 1 | 2 | 3
  history: Array<{ role: 'tutor' | 'learner'; zh: string }>
  learnerText?: string
}

async function post<T>(req: AiRequest, schema: z.ZodType<T>, fetchFn: typeof fetch): Promise<T> {
  const res = await fetchFn(AI_TUTOR_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(req) })
  const body: unknown = await res.json().catch(() => null)
  if (!res.ok) throw new Error((body as { error?: string } | null)?.error ?? `HTTP ${res.status}`)
  const parsed = schema.safeParse(body)
  if (!parsed.success) throw new Error('Phản hồi của máy chủ AI không đúng định dạng.')
  return parsed.data
}
export const aiTurn = (req: AiRequest, fetchFn: typeof fetch = fetch) => post(req, aiTurnSchema, fetchFn)
export const aiSummary = (req: AiRequest, fetchFn: typeof fetch = fetch) => post(req, aiSummarySchema, fetchFn)

/** Converts AI feedback to the shared feedback shape. */
export function feedbackFromAi(f: NonNullable<AiTurn['feedback']>): Feedback {
  return {
    level: f.correct ? 'match' : 'close',
    notes: [f.grammar, f.vocabulary, f.explanation].filter((x) => x.trim()).slice(0, 3),
    better: f.correct ? null : f.better,
    missing: [],
    grammarChecked: true,
  }
}
