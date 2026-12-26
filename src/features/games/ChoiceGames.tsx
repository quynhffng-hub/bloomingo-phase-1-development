import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { createRng } from '@/features/lessons/quiz'
import { AudioButton } from '@/features/practice/AudioButton'
import { canSpeak, useSpeechVoices } from '@/services/audio/speech'
import { ChoiceRun, GameShell } from './GameKit'
import { nowMs } from './gameUtils'
import { conversationTopics } from '@/data/content/conversation'
import { ConvoPicker } from './ConvoPicker'
import { ChatPractice } from '@/features/conversation/ChatPractice'
import { convoPool, convoRounds, dialogueRounds, numberDashRounds, numberHanzi, toneGardenRounds, type ConvoFilter, type ConvoMode, type NumberMode } from './gameData'

const ROUNDS = 10

/** Tone Garden: listen (device voice, if any) and pick the tone; each correct answer grows a flower. */
export function ToneGarden() {
  const [seed, setSeed] = useState(nowMs)
  const questions = useMemo(() => toneGardenRounds(ROUNDS, createRng(seed)), [seed])
  return (
    <GameShell title="Tone Garden" description="Nghe (nếu thiết bị có giọng tiếng Trung) hoặc nhìn âm tiết không dấu, rồi chọn đúng thanh điệu. Mỗi câu đúng làm nở một bông hoa." speech>
      <ChoiceRun
        key={seed}
        questions={questions}
        label="Tone Garden"
        onReplay={() => setSeed(nowMs())}
        beforeQuestion={(q) =>
          q.promptZh ? (
            <div className="mb-3 flex items-center gap-2">
              <AudioButton text={q.promptZh} label={q.promptZh} />
              <span className="text-xs text-ink-muted">Giọng đọc máy có thể sai với chữ đa âm — đáp án theo Pinyin của tài liệu.</span>
            </div>
          ) : null
        }
        status={(results) => (
          <span aria-label={`Khu vườn: ${results.filter(Boolean).length} hoa`} className="text-base tracking-wider">
            {results.map((ok, i) => (
              <span key={i} aria-hidden="true">
                {ok ? '🌸' : '🌱'}
              </span>
            ))}
          </span>
        )}
        resultExtra={(correct) => (
          <p className="text-2xl" aria-label={`${correct} bông hoa`}>
            {'🌸'.repeat(correct) || '🌱'}
          </p>
        )}
      />
    </GameShell>
  )
}

const NUMBER_MODES: Array<{ id: NumberMode; label: string; needsSpeech?: boolean }> = [
  { id: 'to-hanzi', label: 'Số → chữ Hán' },
  { id: 'to-number', label: 'Chữ Hán → số' },
  { id: 'listen', label: 'Nghe → số', needsSpeech: true },
]

/** Number Dash: 10 numbers (0–99) as fast as possible. */
export function NumberDash() {
  useSpeechVoices()
  const [mode, setMode] = useState<NumberMode | null>(null)
  const [seed, setSeed] = useState(nowMs)
  const questions = useMemo(() => (mode ? numberDashRounds(mode, ROUNDS, createRng(seed)) : []), [mode, seed])
  const speechOk = canSpeak('一')
  return (
    <GameShell title="Number Dash" description="10 số từ 0 đến 99 — trả lời nhanh và chính xác. Thời gian được tính khi hoàn thành." speech={mode === 'listen'}>
      {!mode ? (
        <Card className="flex flex-col items-start gap-3">
          <p>Chọn chế độ:</p>
          <div className="flex flex-wrap gap-3">
            {NUMBER_MODES.map((m) => (
              <Button
                key={m.id}
                variant={m.id === 'to-hanzi' ? 'primary' : 'secondary'}
                disabled={m.needsSpeech && !speechOk}
                onClick={() => {
                  setSeed(nowMs())
                  setMode(m.id)
                }}
              >
                {m.label}
              </Button>
            ))}
          </div>
          {!speechOk && <p className="text-xs text-ink-muted">Chế độ “Nghe → số” cần giọng đọc tiếng Trung trên thiết bị.</p>}
        </Card>
      ) : (
        <ChoiceRun
          key={`${mode}-${seed}`}
          questions={questions}
          label="Number Dash"
          timed
          onReplay={() => setSeed(nowMs())}
          onMenu={() => setMode(null)}
          beforeQuestion={(q) => (mode === 'listen' ? <AudioButton text={numberHanzi(q)} label="số cần nghe" className="mb-3" /> : null)}
        />
      )}
    </GameShell>
  )
}

const CAFE_MODES: Array<{ id: ConvoMode | 'basic' | 'chat'; title: string; body: string; needsAudio?: boolean }> = [
  { id: 'chat', title: 'Trò chuyện cùng Tiểu Ái', body: 'Hội thoại nhiều lượt theo tình huống, nhận xét sau mỗi câu và tổng kết cuối buổi.' },
  { id: 'vi-zh', title: 'Chọn câu đúng nghĩa', body: 'Đọc nghĩa tiếng Việt, chọn câu tiếng Trung.' },
  { id: 'listen', title: 'Nghe và chọn nghĩa', body: 'Nghe câu tiếng Trung, chọn nghĩa tiếng Việt.', needsAudio: true },
  { id: 'fill', title: 'Điền từ còn thiếu', body: 'Chọn từ đúng cho chỗ trống trong câu.' },
  { id: 'reply', title: 'Hội thoại tình huống', body: 'Một người hỏi — chọn câu trả lời phù hợp.' },
  { id: 'match', title: 'Ghép câu', body: 'Nối câu tiếng Việt với câu tiếng Trung + Pinyin.' },
  { id: 'basic', title: 'Câu chào hỏi bài U10', body: 'Các câu chào hỏi, giới thiệu, hỏi tuổi đã học trong bài.' },
]

/** Dialogue Café: daily-conversation practice by topic and level (verified sentences only). */
export function DialogueCafe() {
  const { status } = useSpeechVoices()
  const [filter, setFilter] = useState<ConvoFilter>({ topic: 'all', maxLevel: 1 })
  const [mode, setMode] = useState<ConvoMode | 'basic' | 'chat' | null>(null)
  const [seed, setSeed] = useState(nowMs)
  const questions = useMemo(() => (mode === null || mode === 'chat' ? [] : mode === 'basic' ? dialogueRounds(createRng(seed)) : convoRounds(mode, filter, mode === 'match' ? 5 : 10, createRng(seed))), [mode, filter, seed])
  const topicTitle = conversationTopics.find((t) => t.id === filter.topic)?.titleVi
  return (
    <GameShell
      title="Dialogue Café"
      description="Luyện câu giao tiếp hằng ngày theo chủ đề: chọn câu đúng nghĩa, nghe, điền từ, hội thoại tình huống và ghép câu."
      speech
    >
      {mode === null ? (
        <Card className="flex flex-col gap-5">
          <ConvoPicker value={filter} onChange={setFilter} />
          <div className="grid gap-3 sm:grid-cols-2">
            {CAFE_MODES.map((m) => {
              const disabled = (m.needsAudio && status !== 'ready') || (m.id !== 'basic' && m.id !== 'chat' && convoPool(filter).length < 4) || (m.id === 'reply' && !convoPool(filter).some((l) => l.replyTo))
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setSeed(nowMs())
                    setMode(m.id)
                  }}
                  className="flex flex-col rounded-2xl bg-surface p-4 text-left ring-1 ring-line transition hover:ring-blossom-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="font-display text-lg font-extrabold">{m.title}</span>
                  <span className="text-sm text-ink-muted">{m.body}</span>
                  {m.needsAudio && status !== 'ready' && <span className="mt-1 text-xs text-ink-muted">Cần giọng đọc tiếng Trung trên thiết bị.</span>}
                  {m.id === 'reply' && !convoPool(filter).some((l) => l.replyTo) && <span className="mt-1 text-xs text-ink-muted">Chủ đề/cấp độ này chưa có cặp hỏi–đáp.</span>}
                </button>
              )
            })}
          </div>
        </Card>
      ) : mode === 'chat' ? (
        <ChatPractice level={filter.maxLevel} onExit={() => setMode(null)} />
      ) : (
        <>
          {mode !== 'basic' && (
            <p className="text-sm text-ink-muted">
              {CAFE_MODES.find((m) => m.id === mode)?.title} · {topicTitle ?? 'Tất cả chủ đề'} · cấp {filter.maxLevel}
            </p>
          )}
          <ChoiceRun
            key={`${mode}-${seed}`}
            questions={questions}
            label="Dialogue Café"
            onReplay={() => setSeed(nowMs())}
            onMenu={() => setMode(null)}
            beforeQuestion={(q, answered) =>
              answered && q.kind !== 'match' && /\p{Script=Han}/u.test(q.options[q.answerIndex] ?? '') ? <AudioButton text={q.options[q.answerIndex]} label="câu đúng" className="mb-3" /> : null
            }
          />
        </>
      )}
    </GameShell>
  )
}
