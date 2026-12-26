import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Bot, Lightbulb, Mic, MicOff, RotateCcw, Send, Sparkles } from 'lucide-react'
import { TieuAi } from '@/components/mascot/TieuAi'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Tag } from '@/components/ui/StatusBadge'
import { createRng } from '@/features/lessons/quiz'
import { PinyinToggle, Py } from '@/features/pinyin-toggle/PinyinToggle'
import { AudioButton } from '@/features/practice/AudioButton'
import { useLearnerData } from '@/hooks/useLearnerData'
import { cn } from '@/utils/cn'
import {
  AI_TOPICS,
  aiSummary,
  aiTurn,
  checkAiTutor,
  compareWithModel,
  feedbackFromAi,
  SCRIPTED_SCENARIOS,
  SCRIPTED_TURNS_PER_ROUND,
  scenarioPairs,
  scenarioScript,
  sentenceOf,
  suggestionsFor,
  summarizeScripted,
  TEXTBOOK_SCENARIOS,
  textbookScript,
  type AiStatus,
  type ChatMessage,
  type ChatSummary,
  type Feedback,
  type ScriptTurn,
  type Sentence,
} from './tutor'
import { useSpeechInput } from './useSpeechInput'
import { nowMs } from '@/features/games/gameUtils'

type Session =
  | { engine: 'scripted'; scenarioId: string; title: string; script: ScriptTurn[]; turn: number; limit: number }
  | { engine: 'ai'; title: string; topic: string; turn: number }

let uid = 0
const nextId = () => `m${++uid}`

function SentenceView({ s, audio, size = 'md' }: { s: Sentence; audio?: boolean; size?: 'md' | 'sm' }) {
  return (
    <span className="block">
      <span className="flex flex-wrap items-center gap-2">
        <span lang="zh-CN" className={cn('font-hanzi text-ink', size === 'md' ? 'text-2xl' : 'text-lg')}>
          {s.zh}
        </span>
        {audio && <AudioButton text={s.zh} label={s.zh} />}
      </span>
      {s.pinyin && <Py className={size === 'md' ? 'text-base' : 'text-sm'}>{s.pinyin}</Py>}
      {s.vi && <span className="block text-sm text-ink-muted">{s.vi}</span>}
    </span>
  )
}

const LEVEL_LABEL: Record<Feedback['level'], { text: string; cls: string }> = {
  match: { text: 'Giống câu mẫu', cls: 'bg-mint-100 text-mint-700' },
  close: { text: 'Gần đúng', cls: 'bg-butter-100 text-ink' },
  different: { text: 'Khác câu mẫu', cls: 'bg-blossom-100 text-blossom-700' },
  'not-chinese': { text: 'Chưa có chữ Hán', cls: 'bg-blossom-100 text-blossom-700' },
}

function FeedbackView({ f }: { f: Feedback }) {
  const label = f.grammarChecked ? (f.level === 'match' ? { text: 'AI: câu đúng', cls: 'bg-mint-100 text-mint-700' } : { text: 'AI: nên sửa', cls: 'bg-butter-100 text-ink' }) : LEVEL_LABEL[f.level]
  return (
    <div className="mt-2 rounded-2xl bg-surface/90 p-3 text-left text-sm ring-1 ring-line">
      <Tag className={label.cls}>{label.text}</Tag>
      {f.notes.map((n, i) => (
        <p key={i} className="mt-1 text-ink">
          {n}
        </p>
      ))}
      {f.better && (
        <div className="mt-2">
          <p className="text-xs font-semibold text-ink-muted">{f.grammarChecked ? 'Câu sửa / tự nhiên hơn' : 'Câu mẫu'}</p>
          <SentenceView s={f.better} audio size="sm" />
        </div>
      )}
    </div>
  )
}

function Bubble({ m }: { m: ChatMessage }) {
  if (m.role === 'system') return <li className="mx-auto max-w-md rounded-2xl bg-cream px-4 py-2 text-center text-xs text-ink-muted ring-1 ring-line">{m.text}</li>
  const tutor = m.role === 'tutor'
  return (
    <li className={cn('flex gap-2', tutor ? 'justify-start' : 'justify-end')}>
      {tutor && <TieuAi className="size-10 shrink-0" label={null} animated={false} />}
      <div
        className={cn(
          'max-w-[85%] rounded-3xl px-4 py-3 ring-1 sm:max-w-[75%]',
          tutor ? 'rounded-tl-md bg-lilac-100 ring-lilac-200' : 'rounded-tr-md bg-blossom-50 ring-blossom-200',
        )}
      >
        <p className="sr-only">{tutor ? 'Tiểu Ái:' : 'Bạn:'}</p>
        {m.text && <p className={cn('text-sm', tutor ? 'text-ink-muted' : 'text-ink')}>{m.sentence ? m.text : <span lang="zh-CN" className="font-hanzi text-2xl">{m.text}</span>}</p>}
        {m.sentence && <SentenceView s={m.sentence} audio={tutor} />}
        {m.machine && <p className="mt-1 text-[11px] text-ink-muted">AI tạo — chưa kiểm duyệt</p>}
        {m.feedback && <FeedbackView f={m.feedback} />}
      </div>
    </li>
  )
}

function SummaryView({ summary, onAgain, onMenu }: { summary: ChatSummary; onAgain: () => void; onMenu: () => void }) {
  return (
    <section aria-label="Tổng kết hội thoại" className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-black">Tổng kết cuộc trò chuyện</h2>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-mint-100 p-4">
          <dt className="text-xs font-semibold text-ink-muted">Số lượt giao tiếp</dt>
          <dd className="font-display text-2xl font-black">{summary.turns}</dd>
        </div>
        <div className="rounded-2xl bg-butter-100 p-4">
          <dt className="text-xs font-semibold text-ink-muted">Đánh giá</dt>
          <dd className="text-[15px]">{summary.assessment}</dd>
        </div>
      </dl>
      <p className="text-xs text-ink-muted">{summary.basis}</p>
      <div>
        <h3 className="font-semibold">Từ vựng mới đã dùng</h3>
        {summary.newWords.length ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {summary.newWords.map((w) => (
              <li key={w.zh} className="rounded-2xl bg-surface px-3 py-2 ring-1 ring-line">
                <span lang="zh-CN" className="font-hanzi text-lg">
                  {w.zh}
                </span>
                <Py className="text-xs">{w.pinyin}</Py>
                {w.vi && <span className="block text-xs text-ink-muted">{w.vi}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-ink-muted">Chưa có từ mới (ngoài các từ bạn đã học) trong câu trả lời của bạn.</p>
        )}
      </div>
      <div>
        <h3 className="font-semibold">Lỗi thường gặp</h3>
        {summary.commonMistakes.length ? (
          <ul className="mt-1 list-disc pl-5 text-sm">
            {summary.commonMistakes.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-ink-muted">Không có lỗi lặp lại.</p>
        )}
      </div>
      <div>
        <h3 className="font-semibold">Những câu nên ghi nhớ</h3>
        <ul className="mt-2 grid gap-2">
          {summary.keySentences.map((s) => (
            <li key={s.zh} className="rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
              <SentenceView s={s} audio size="sm" />
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={onAgain}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Trò chuyện lại
        </Button>
        <Button variant="secondary" onClick={onMenu}>
          Đổi chủ đề
        </Button>
      </div>
    </section>
  )
}

/**
 * "Trò chuyện cùng Tiểu Ái": a multi-turn chat in one situation. Scripted mode (verified sentences, compared
 * with model answers) always works; AI mode only appears as available when a tutor server is configured.
 */
export function ChatPractice({ level, onExit }: { level: 1 | 2 | 3; onExit: () => void }) {
  const { progress } = useLearnerData()
  const [ai, setAi] = useState<AiStatus | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [suggestions, setSuggestions] = useState<Sentence[]>([])
  const [showHints, setShowHints] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [summary, setSummary] = useState<ChatSummary | null>(null)
  const [bookLesson, setBookLesson] = useState(TEXTBOOK_SCENARIOS[0]!.id)
  const logRef = useRef<HTMLOListElement>(null)
  const appendText = useCallback((t: string) => setInput((v) => v + t), [])
  const mic = useSpeechInput(appendText)

  useEffect(() => {
    let alive = true
    void checkAiTutor().then((s) => alive && setAi(s))
    return () => {
      alive = false
    }
  }, [])
  useEffect(() => {
    logRef.current?.lastElementChild?.scrollIntoView?.({ block: 'nearest' })
  }, [messages])

  const reset = () => {
    setMessages([])
    setSuggestions([])
    setShowHints(false)
    setInput('')
    setError(null)
    setSummary(null)
  }

  const startScripted = (scenarioId: string) => {
    const book = TEXTBOOK_SCENARIOS.find((s) => s.id === scenarioId)
    const scenario = book ?? SCRIPTED_SCENARIOS.find((s) => s.id === scenarioId)!
    const rng = createRng(nowMs())
    // Textbook role-play keeps the book's order and plays the whole lesson; ONBU scenarios are shuffled.
    const script = book ? textbookScript(book.lesson) : scenarioScript(scenario as (typeof SCRIPTED_SCENARIOS)[number], rng)
    const first = script[0]
    if (!first) return
    reset()
    setSession({ engine: 'scripted', scenarioId, title: scenario.titleVi, script, turn: 0, limit: book ? script.length : Math.min(SCRIPTED_TURNS_PER_ROUND, script.length) })
    setSuggestions(suggestionsFor(first, script, rng))
    setMessages([
      {
        id: nextId(),
        role: 'system',
        text: book
          ? `${scenario.titleVi} (Giáo trình chuẩn HSK 1). Tiểu Ái đọc lời người A trong bài khóa, bạn đáp lời người B — gõ, nói hoặc dùng gợi ý.`
          : `Chủ đề: ${scenario.titleVi}. Tiểu Ái hỏi, bạn trả lời bằng tiếng Trung — gõ, nói hoặc dùng gợi ý.`,
      },
      { id: nextId(), role: 'tutor', text: book ? 'Tiểu Ái nói:' : 'Tiểu Ái hỏi:', sentence: sentenceOf(first.question) },
    ])
  }

  const startAi = async (topic: string) => {
    reset()
    const title = AI_TOPICS.find((t) => t.id === topic)?.titleVi ?? topic
    setSession({ engine: 'ai', title, topic, turn: 0 })
    setBusy(true)
    try {
      const r = await aiTurn({ action: 'start', topic, level, history: [] })
      setMessages([
        { id: nextId(), role: 'system', text: `Chủ đề: ${title}. Trò chuyện với AI — nội dung do AI tạo, chưa được kiểm duyệt.` },
        { id: nextId(), role: 'tutor', text: '', sentence: r.reply, machine: true },
      ])
      setSuggestions(r.suggestions)
    } catch (e) {
      setError(`Không bắt đầu được hội thoại AI: ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const send = async (text: string) => {
    const reply = text.trim()
    if (!reply || !session || busy) return
    setInput('')
    setShowHints(false)
    setError(null)
    if (session.engine === 'scripted') {
      const turn = session.script[session.turn]!
      const fb = compareWithModel(reply, turn.answer)
      const nextTurn = session.turn + 1
      const added: ChatMessage[] = [{ id: nextId(), role: 'learner', text: reply, feedback: fb }]
      const nextQ = session.script[nextTurn]
      if (nextTurn < session.limit && nextQ) {
        added.push({ id: nextId(), role: 'tutor', text: fb.level === 'match' ? 'Tốt lắm! Tiểu Ái hỏi tiếp:' : 'Mình nói tiếp nhé. Tiểu Ái hỏi:', sentence: sentenceOf(nextQ.question) })
        setSuggestions(suggestionsFor(nextQ, session.script, createRng(nowMs())))
      } else {
        added.push({ id: nextId(), role: 'system', text: nextQ ? `Đã trò chuyện ${nextTurn} lượt. Bấm “Trò chuyện tiếp” để Tiểu Ái hỏi thêm, hoặc “Kết thúc và tổng kết”.` : `Đã dùng hết ${nextTurn} câu hỏi của chủ đề này.` })
        setSuggestions([])
      }
      setMessages((m) => [...m, ...added])
      setSession({ ...session, turn: nextTurn })
      return
    }
    const history = messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role as 'tutor' | 'learner', zh: m.sentence?.zh ?? m.text }))
    const learnerMsg: ChatMessage = { id: nextId(), role: 'learner', text: reply }
    setMessages((m) => [...m, learnerMsg])
    setBusy(true)
    try {
      const r = await aiTurn({ action: 'turn', topic: session.topic, level, history, learnerText: reply })
      setMessages((m) => [
        ...m.map((x) => (x.id === learnerMsg.id && r.feedback ? { ...x, feedback: feedbackFromAi(r.feedback), machine: true } : x)),
        { id: nextId(), role: 'tutor', text: '', sentence: r.reply, machine: true },
      ])
      setSuggestions(r.suggestions)
      setSession({ ...session, turn: session.turn + 1 })
    } catch (e) {
      setError(`AI chưa trả lời được: ${(e as Error).message}. Bạn có thể gửi lại.`)
      setMessages((m) => m.filter((x) => x.id !== learnerMsg.id))
      setInput(reply)
    } finally {
      setBusy(false)
    }
  }

  const continueScripted = () => {
    if (session?.engine !== 'scripted') return
    const nextQ = session.script[session.turn]
    if (!nextQ) return
    setSession({ ...session, limit: Math.min(session.script.length, session.limit + SCRIPTED_TURNS_PER_ROUND) })
    setSuggestions(suggestionsFor(nextQ, session.script, createRng(nowMs())))
    setMessages((m) => [...m, { id: nextId(), role: 'tutor', text: 'Tiểu Ái hỏi tiếp:', sentence: sentenceOf(nextQ.question) }])
  }

  const finish = async () => {
    if (!session) return
    if (session.engine === 'scripted') return setSummary(summarizeScripted(messages, progress.learnedWordIds))
    setBusy(true)
    try {
      const history = messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role as 'tutor' | 'learner', zh: m.sentence?.zh ?? m.text }))
      const s = await aiSummary({ action: 'summary', topic: session.topic, level, history })
      setSummary({ turns: session.turn, ...s, basis: 'Tổng kết do AI tạo từ nội dung cuộc trò chuyện — chưa được giáo viên kiểm duyệt.' })
    } catch (e) {
      setError(`Không tạo được tổng kết AI: ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  // ---------- Setup ----------
  if (!session)
    return (
      <Card className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold">Trò chuyện cùng Tiểu Ái</h2>
            <p className="text-sm text-ink-muted">Hội thoại nhiều lượt trong một tình huống: Tiểu Ái hỏi, bạn trả lời, nhận xét ngay sau mỗi câu và tổng kết ở cuối.</p>
          </div>
          <Button variant="ghost" onClick={onExit}>
            Về danh sách chế độ
          </Button>
        </div>

        <section aria-labelledby="chat-scripted" className="flex flex-col gap-3">
          <h3 id="chat-scripted" className="font-semibold">
            Luyện theo kịch bản <Tag className="ml-1 bg-mint-100 text-mint-700">Không cần mạng · câu đã kiểm chứng</Tag>
          </h3>
          <p className="text-xs text-ink-muted">
            Câu hỏi và câu mẫu lấy từ tài liệu ONBU (đã đối chiếu Pinyin). Câu trả lời của bạn được so với câu mẫu — chế độ này không chấm ngữ pháp tự do như AI.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {SCRIPTED_SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => startScripted(s.id)}
                className="flex flex-col rounded-2xl bg-surface p-4 text-left ring-1 ring-line transition hover:ring-blossom-300"
              >
                <span className="font-display text-base font-extrabold">{s.titleVi}</span>
                <span className="text-xs text-ink-muted">{scenarioPairs(s).length} cặp hỏi–đáp · mỗi lượt 5 câu, có thể trò chuyện tiếp</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="chat-textbook" className="flex flex-col gap-3 border-t border-line pt-4">
          <h3 id="chat-textbook" className="font-semibold">
            Đóng vai theo bài khóa <Tag className="ml-1 bg-lilac-100 text-lilac-700">Giáo trình chuẩn HSK 1</Tag>
          </h3>
          <p className="text-xs text-ink-muted">Tiểu Ái nói lời người A, bạn đáp lời người B theo đúng thứ tự trong sách; câu trả lời được so với câu trong bài khóa.</p>
          <form
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
            onSubmit={(e) => {
              e.preventDefault()
              startScripted(bookLesson)
            }}
          >
            <label htmlFor="chat-textbook-lesson" className="sr-only">
              Chọn bài
            </label>
            <select
              id="chat-textbook-lesson"
              value={bookLesson}
              onChange={(e) => setBookLesson(e.target.value)}
              className="min-w-0 flex-1 rounded-xl bg-surface px-3 py-2 text-sm ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
            >
              {TEXTBOOK_SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.titleVi} ({textbookScript(s.lesson).length} lượt)
                </option>
              ))}
            </select>
            <Button type="submit" size="sm">
              Bắt đầu đóng vai
            </Button>
          </form>
        </section>

        <section aria-labelledby="chat-ai" className="flex flex-col gap-3 border-t border-line pt-4">
          <h3 id="chat-ai" className="flex flex-wrap items-center gap-2 font-semibold">
            <Bot className="size-4" aria-hidden="true" />
            Trò chuyện với AI
            {ai === null ? <Tag>Đang kiểm tra…</Tag> : ai.available ? <Tag className="bg-mint-100 text-mint-700">Đã kết nối · {ai.model}</Tag> : <Tag>Chưa kết nối</Tag>}
          </h3>
          {ai && !ai.available && (
            <p className="rounded-2xl bg-cream p-3 text-xs text-ink-muted ring-1 ring-line">
              {ai.reason} Chế độ AI cần chạy máy chủ gia sư AI kèm khóa API (xem hướng dẫn trong DEVELOPMENT.md, mục “Trò chuyện với AI”). Bloomingo không giả lập AI khi chưa kết nối.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {AI_TOPICS.map((t) => (
              <Button key={t.id} size="sm" variant="secondary" disabled={!ai?.available || busy} onClick={() => void startAi(t.id)}>
                {t.titleVi}
              </Button>
            ))}
          </div>
        </section>
      </Card>
    )

  if (summary)
    return (
      <Card>
        <SummaryView summary={summary} onAgain={() => (session.engine === 'scripted' ? startScripted(session.scenarioId) : void startAi(session.topic))} onMenu={() => setSession(null)} />
      </Card>
    )

  // ---------- Chat ----------
  const scriptedDone = session.engine === 'scripted' && session.turn >= session.limit
  const canContinue = session.engine === 'scripted' && scriptedDone && session.turn < session.script.length
  const canFinish = session.turn > 0
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-blossom-700">{session.engine === 'ai' ? 'Trò chuyện với AI' : 'Luyện theo kịch bản'}</p>
          <h2 className="font-display text-lg font-extrabold">{session.title}</h2>
          <p className="text-xs text-ink-muted">Lượt {session.turn}{session.engine === 'scripted' ? `/${session.limit}` : ''}</p>
        </div>
        <PinyinToggle />
      </div>

      <ol ref={logRef} aria-label="Cuộc trò chuyện" aria-live="polite" className="flex max-h-[60vh] min-h-48 flex-col gap-3 overflow-y-auto rounded-2xl bg-cream/60 p-3 ring-1 ring-line">
        {messages.map((m) => (
          <Bubble key={m.id} m={m} />
        ))}
        {busy && <li className="text-sm text-ink-muted">Tiểu Ái đang trả lời…</li>}
      </ol>
      {error && (
        <p role="alert" className="rounded-2xl bg-blossom-100 p-3 text-sm text-blossom-700">
          {error}
        </p>
      )}

      {!scriptedDone && (
        <>
          {suggestions.length > 0 && (
            <div>
              <button type="button" onClick={() => setShowHints((v) => !v)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blossom-700" aria-expanded={showHints}>
                <Lightbulb className="size-4" aria-hidden="true" />
                {showHints ? 'Ẩn gợi ý trả lời' : 'Gợi ý trả lời'}
              </button>
              {showHints && session.engine === 'scripted' && <p className="mt-1 text-xs text-ink-muted">Chỉ một câu hợp với câu hỏi — chọn đúng câu đó.</p>}
              {showHints && (
                <ul className="mt-2 grid gap-2 sm:grid-cols-3" aria-label="Câu gợi ý">
                  {suggestions.map((s) => (
                    <li key={s.zh}>
                      <button type="button" disabled={busy} onClick={() => void send(s.zh)} className="w-full rounded-2xl bg-surface px-3 py-2 text-left ring-1 ring-line transition hover:ring-blossom-300">
                        <SentenceView s={s} size="sm" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(e: FormEvent) => {
              e.preventDefault()
              void send(input)
            }}
          >
            <label htmlFor="chat-input" className="sr-only">
              Câu trả lời của bạn (tiếng Trung)
            </label>
            <input
              id="chat-input"
              lang="zh-CN"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu trả lời bằng chữ Hán…"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-full bg-surface px-4 py-2.5 font-hanzi text-lg ring-1 ring-line focus:outline-none focus-visible:ring-2 focus-visible:ring-blossom-400"
            />
            {mic.supported ? (
              <Button variant="secondary" onClick={mic.listening ? mic.stop : mic.start} aria-label={mic.listening ? 'Dừng nghe' : 'Nói câu trả lời'} aria-pressed={mic.listening}>
                {mic.listening ? <MicOff className="size-4" aria-hidden="true" /> : <Mic className="size-4" aria-hidden="true" />}
              </Button>
            ) : null}
            <Button type="submit" disabled={!input.trim() || busy}>
              <Send className="size-4" aria-hidden="true" />
              Gửi
            </Button>
          </form>
          {!mic.supported && <p className="text-xs text-ink-muted">Trình duyệt này không hỗ trợ nhập bằng giọng nói — hãy gõ hoặc chọn gợi ý.</p>}
          {mic.error && <p className="text-xs text-blossom-700">{mic.error}</p>}
        </>
      )}

      <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
        {canContinue && (
          <Button variant="secondary" onClick={continueScripted}>
            <Sparkles className="size-4" aria-hidden="true" />
            Trò chuyện tiếp
          </Button>
        )}
        <Button variant={scriptedDone ? 'primary' : 'ghost'} disabled={!canFinish || busy} onClick={() => void finish()}>
          Kết thúc và tổng kết
        </Button>
      </div>
    </Card>
  )
}
