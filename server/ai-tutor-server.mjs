// Bloomingo AI tutor server (optional). Keeps the Anthropic API key on the server — never in the web app.
//
//   ANTHROPIC_API_KEY=... npm run ai:server      (or sign in once with `ant auth login`)
//
// Endpoints (the web app calls them through the Vite dev/preview proxy at /api):
//   GET  /api/tutor/health  → { ok, model } or { ok: false, error }
//   POST /api/tutor         → { action: 'start' | 'turn' | 'summary', topic, level, history, learnerText? }
// Replies are JSON validated with the same shapes as src/features/conversation/tutor.ts.
import http from 'node:http'
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'

const PORT = Number(process.env.AI_TUTOR_PORT ?? 8787)
const HOST = process.env.AI_TUTOR_HOST ?? '127.0.0.1'
const MODEL = process.env.AI_TUTOR_MODEL ?? 'claude-opus-5-5'
const ALLOWED_ORIGINS = (process.env.AI_TUTOR_ORIGINS ?? 'http://localhost:5173,http://localhost:4173,http://127.0.0.1:5173,http://127.0.0.1:4173').split(',')
const hasCredentials = () => !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_PROFILE || process.env.AI_TUTOR_USE_PROFILE)

const client = new Anthropic()

const TOPICS = {
  'lam-quen': 'làm quen (chào hỏi, hỏi tên, hỏi thăm)',
  'gioi-thieu': 'giới thiệu bản thân (tên, tuổi, quê, nghề nghiệp, gia đình)',
  'mua-sam': 'mua sắm (hỏi giá, mặc cả, chọn đồ)',
  'goi-mon': 'gọi món ở quán ăn',
  'hoi-duong': 'hỏi đường và địa điểm',
  'truong-hoc': 'trường học và việc học',
  'sinh-hoat': 'sinh hoạt hằng ngày (giờ giấc, công việc, sở thích)',
}

const sentence = z.object({ zh: z.string(), pinyin: z.string(), vi: z.string() })
const turnSchema = z.object({
  feedback: z.object({ correct: z.boolean(), grammar: z.string(), vocabulary: z.string(), better: sentence.nullable(), explanation: z.string() }).nullable(),
  reply: sentence,
  suggestions: z.array(sentence),
})
const summarySchema = z.object({ newWords: z.array(sentence), commonMistakes: z.array(z.string()), keySentences: z.array(sentence), assessment: z.string() })
const requestSchema = z.object({
  action: z.enum(['start', 'turn', 'summary']),
  topic: z.enum(Object.keys(TOPICS)),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  history: z.array(z.object({ role: z.enum(['tutor', 'learner']), zh: z.string().max(300) })).max(60),
  learnerText: z.string().max(300).optional(),
})

function systemPrompt(topic, level) {
  const hsk = { 1: 'HSK 1 (câu rất ngắn, từ cơ bản)', 2: 'HSK 1–2', 3: 'HSK 1–3' }[level]
  return `Bạn là Tiểu Ái, gia sư tiếng Trung phổ thông thân thiện của ứng dụng Bloomingo, trò chuyện với người học nói tiếng Việt.
Tình huống: ${TOPICS[topic]}. Trình độ người học: ${hsk}. Dùng chữ Hán giản thể.

Cách trò chuyện:
- Đóng vai người đối thoại trong tình huống, nói tự nhiên, mỗi lượt 1–2 câu ngắn đúng trình độ.
- Luôn kết thúc lượt của bạn bằng một câu hỏi liên quan đến điều người học vừa nói, để cuộc trò chuyện tiếp tục. Không tự kết thúc hội thoại; người học sẽ tự bấm kết thúc.
- Ghi nhớ những gì người học đã kể và dùng lại trong các câu hỏi sau.

Nhận xét câu trả lời của người học (trường feedback, viết bằng tiếng Việt, mỗi ý tối đa một câu):
- correct: true nếu câu đúng ngữ pháp và dùng từ hợp lý.
- grammar: nhận xét ngữ pháp; vocabulary: lỗi dùng từ (để trống nếu không có).
- better: câu sửa đúng hoặc tự nhiên hơn (chữ Hán, Pinyin, nghĩa tiếng Việt); null nếu câu đã tốt.
- explanation: giải thích ngắn gọn lỗi sai. Nhận xét ngắn để không ngắt mạch hội thoại.
- Nếu người học viết tiếng Việt hoặc Pinyin, nhắc nhẹ và đưa câu tiếng Trung tương ứng ở better.

Yêu cầu chính xác: Pinyin có dấu thanh, tương ứng đúng từng chữ Hán (ghi theo cách đọc chuẩn của từ điển, không ghi biến điệu); nghĩa tiếng Việt sát nghĩa.
suggestions: 2–3 câu trả lời mẫu ngắn mà người học có thể dùng cho câu hỏi của bạn.`
}

function transcript(history) {
  return history.map((h) => `${h.role === 'tutor' ? 'Tiểu Ái' : 'Người học'}: ${h.zh}`).join('\n') || '(chưa có)'
}

async function ask(system, user, schema) {
  const res = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: betaZodOutputFormat(schema) },
    system,
    messages: [{ role: 'user', content: user }],
  })
  if (res.stop_reason === 'refusal') throw Object.assign(new Error('AI từ chối trả lời câu này.'), { status: 422 })
  if (!res.parsed_output) throw Object.assign(new Error('AI trả về dữ liệu không hợp lệ.'), { status: 502 })
  return res.parsed_output
}

async function handle(body) {
  const req = requestSchema.parse(body)
  const system = systemPrompt(req.topic, req.level)
  if (req.action === 'start')
    return ask(system, 'Bắt đầu cuộc trò chuyện: chào và đặt câu hỏi đầu tiên. feedback = null.', turnSchema)
  if (req.action === 'turn') {
    if (!req.learnerText) throw Object.assign(new Error('Thiếu câu trả lời của người học.'), { status: 400 })
    return ask(system, `Hội thoại đến giờ:\n${transcript(req.history)}\n\nCâu trả lời mới của người học: ${req.learnerText}\n\nNhận xét câu trả lời này rồi tiếp tục hội thoại.`, turnSchema)
  }
  return ask(
    system,
    `Hội thoại:\n${transcript(req.history)}\n\nTổng kết cho người học (tiếng Việt), chỉ dựa trên nội dung hội thoại trên: newWords = từ mới người học đã dùng hoặc gặp (chữ Hán, Pinyin, nghĩa); commonMistakes = lỗi lặp lại (ngắn gọn); keySentences = 3–5 câu nên ghi nhớ; assessment = đánh giá khả năng giao tiếp trong 2–3 câu.`,
    summarySchema,
  )
}

function send(res, status, data, origin) {
  const headers = { 'content-type': 'application/json; charset=utf-8' }
  if (origin && ALLOWED_ORIGINS.includes(origin)) Object.assign(headers, { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'content-type', vary: 'origin' })
  res.writeHead(status, headers)
  res.end(JSON.stringify(data))
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin
  if (req.method === 'OPTIONS') return send(res, 204, {}, origin)
  if (req.method === 'GET' && req.url === '/api/tutor/health')
    return send(res, 200, hasCredentials() ? { ok: true, model: MODEL } : { ok: false, error: 'Máy chủ AI chưa có khóa API (ANTHROPIC_API_KEY).' }, origin)
  if (req.method !== 'POST' || req.url !== '/api/tutor') return send(res, 404, { error: 'Không tìm thấy.' }, origin)
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 50_000) return send(res, 413, { error: 'Yêu cầu quá lớn.' }, origin)
  }
  try {
    send(res, 200, await handle(JSON.parse(raw)), origin)
  } catch (e) {
    if (e instanceof z.ZodError || e instanceof SyntaxError) return send(res, 400, { error: 'Yêu cầu không hợp lệ.' }, origin)
    if (e instanceof Anthropic.AuthenticationError) return send(res, 401, { error: 'Khóa API không hợp lệ.' }, origin)
    if (e instanceof Anthropic.RateLimitError) return send(res, 429, { error: 'AI đang quá tải, thử lại sau ít phút.' }, origin)
    if (e instanceof Anthropic.APIError) return send(res, 502, { error: `Lỗi từ dịch vụ AI (${e.status ?? 'mạng'}).` }, origin)
    console.error(e)
    send(res, e.status ?? 500, { error: e.message ?? 'Lỗi máy chủ.' }, origin)
  }
})

server.listen(PORT, HOST, () => {
  console.log(`Bloomingo AI tutor: http://${HOST}:${PORT}/api/tutor (model ${MODEL})`)
  if (!hasCredentials()) console.log('Chưa có ANTHROPIC_API_KEY — /health sẽ báo chưa cấu hình. Hoặc đặt AI_TUTOR_USE_PROFILE=1 nếu đã `ant auth login`.')
})
