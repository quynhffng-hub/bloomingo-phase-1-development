import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, AudioLines, BookOpenCheck, Check, Eye, EyeOff, Mic, Repeat, Square } from 'lucide-react'
import { paths } from '@/app/navigation'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Notice } from '@/components/ui/Notice'
import { PinyinToggle, Py } from '@/features/pinyin-toggle/PinyinToggle'
import { AudioButton } from '@/features/practice/AudioButton'
import { SpeechSupportNotice } from '@/features/practice/SpeechSettings'
import { canSpeak, speak, useSpeechPrefs, useSpeechVoices } from '@/services/audio/speech'
import { MAX_RECORDING_MS, useRecorder, type RecorderStatus } from '@/services/audio/recorder'
import { useSpeechInput } from '@/features/conversation/useSpeechInput'
import { cn } from '@/utils/cn'
import { scoreHan, scoreLabel, type CharScore } from '@/utils/textMatch'
import { BookLessonPicker, SkillPage } from './SkillPage'
import { useBookLesson } from './useBookLesson'
import { clampIndex, shadowingTexts } from './shadowing'
import { hasLineTranslations, roadmapLessonId } from './textbookSkills'

const STATUS_TEXT: Partial<Record<RecorderStatus, string>> = {
  requesting: 'Đang xin quyền dùng micro…',
  recording: `Đang ghi âm — nói câu trên rồi bấm «Dừng» (tự dừng sau ${MAX_RECORDING_MS / 1000} giây).`,
  denied: 'Trình duyệt chưa cho phép dùng micro. Hãy cho phép micro trong cài đặt trang (biểu tượng ổ khóa cạnh địa chỉ web), rồi bấm «Ghi âm» lại.',
  unsupported: 'Trình duyệt này không hỗ trợ ghi âm. Bạn vẫn có thể nghe mẫu và đọc to theo.',
  error: 'Không ghi âm được (không tìm thấy micro hoặc bản ghi trống). Kiểm tra micro rồi thử lại.',
}

/** Nói: listen to each textbook sentence, repeat it aloud, record yourself and compare. Nothing is scored or uploaded. */
export function SpeakingStudioPage() {
  const { book, lesson, set } = useBookLesson()
  const texts = useMemo(() => shadowingTexts(book, lesson), [book, lesson])
  const [textN, setTextN] = useState(texts[0]?.n ?? 1)
  const [index, setIndex] = useState(0)
  const [hideMeaning, setHideMeaning] = useState(false)
  /** Sentences recorded in this visit, keyed "book-lesson-text-index" (kept only while the page is open). */
  const [done, setDone] = useState<Set<string>>(() => new Set())
  const [prefs] = useSpeechPrefs()
  useSpeechVoices() // re-render when voices load
  const rec = useRecorder()
  /** Automatic scores of this visit, by sentence key (best attempt kept). */
  const [scores, setScores] = useState<Record<string, number>>({})
  const [result, setResult] = useState<{ key: string; r: CharScore } | null>(null)
  const translated = hasLineTranslations(book)

  const text = texts.find((t) => t.n === textN) ?? texts[0]
  const total = text?.sentences.length ?? 0
  const i = clampIndex(index, total)
  const sentence = text?.sentences[i]
  const key = `${book}-${lesson}-${text?.n}-${i}`
  const { reset } = rec
  const onHeard = useCallback(
    (_: string, alternatives: string[]) => {
      if (!sentence) return
      const r = scoreHan(sentence.zh, alternatives)
      setResult({ key, r })
      setScores((s) => ({ ...s, [key]: Math.max(s[key] ?? 0, r.score) }))
    },
    [sentence, key],
  )
  const asr = useSpeechInput(onHeard, 5)
  const shown = result?.key === key ? result.r : null
  const stopAsr = asr.stop
  // A new sentence starts without the previous recording or a pending recognition.
  useEffect(() => {
    reset()
    stopAsr()
  }, [key, reset, stopAsr])


  const go = (next: number) => setIndex(clampIndex(next, total))
  const compare = async () => {
    if (!sentence || !rec.url) return
    if (canSpeak(sentence.zh)) await speak(sentence.zh, prefs).catch(() => undefined)
    await new Audio(rec.url).play().catch(() => undefined)
  }
  const doneInText = text ? text.sentences.filter((_, j) => done.has(`${book}-${lesson}-${text.n}-${j}`)).length : 0
  const scored = text ? text.sentences.map((_, j) => scores[`${book}-${lesson}-${text.n}-${j}`]).filter((x): x is number => x !== undefined) : []
  const average = scored.length ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length) : null

  return (
    <SkillPage
      title="Nói"
      description="Luyện nhại câu theo bài khóa của Giáo trình chuẩn HSK 1–3 và HSK 4 (Tập 1): nghe mẫu từng câu, đọc to theo, ghi âm để nghe lại, và chấm điểm tự động bằng nhận dạng giọng nói của trình duyệt."
    >
      <SpeechSupportNotice />
      <Notice title="Về micro và bản ghi âm">
        Chỉ khi bạn bấm «Ghi âm» hoặc «Chấm điểm», trình duyệt mới hỏi quyền dùng micro. Bản ghi âm chỉ nằm trên máy này trong lúc trang đang mở: không lưu lại, không gửi đi đâu. Riêng «Chấm điểm» dùng dịch vụ nhận dạng giọng nói có sẵn của trình duyệt — Chrome/Edge gửi giọng nói tới máy chủ của Google/Microsoft để nhận dạng (Bloomingo không nhận hay lưu); bạn không bấm thì không có gì được gửi.
      </Notice>

      <Card className="flex flex-col gap-4">
        <BookLessonPicker
          book={book}
          lesson={lesson}
          onChange={(b, l) => {
            set(b, l)
            setTextN(shadowingTexts(b, l)[0]?.n ?? 1)
            setIndex(0)
          }}
        />
        {texts.length > 0 && (
          <div role="group" aria-label="Chọn bài khóa" className="flex flex-wrap gap-2">
            {texts.map((t) => (
              <button
                key={t.n}
                type="button"
                aria-pressed={t.n === text?.n}
                onClick={() => {
                  setTextN(t.n)
                  setIndex(0)
                }}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-semibold ring-1 transition focus-visible:ring-2 focus-visible:ring-blossom-400 focus-visible:outline-none',
                  t.n === text?.n ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink ring-line hover:bg-blossom-50',
                )}
              >
                Bài khóa {t.n}
              </button>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <PinyinToggle />
          {translated && (
            <Button size="sm" variant="secondary" aria-pressed={hideMeaning} onClick={() => setHideMeaning((h) => !h)}>
              {hideMeaning ? <Eye className="size-4" aria-hidden="true" /> : <EyeOff className="size-4" aria-hidden="true" />}
              {hideMeaning ? 'Hiện bản dịch' : 'Ẩn bản dịch'}
            </Button>
          )}
          <ButtonLink size="sm" variant="ghost" to={paths.lesson(roadmapLessonId(book, lesson, 'dialogue'))}>
            <BookOpenCheck className="size-4" aria-hidden="true" />
            Mở bài học trên lộ trình
          </ButtonLink>
        </div>
      </Card>

      {!text || !sentence ? (
        <Card>
          <p className="text-ink-muted">Bài này chưa có bài khóa.</p>
        </Card>
      ) : (
        <>
          <Card className="flex flex-col gap-4" aria-labelledby="shadow-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="shadow-heading" className="text-sm font-semibold text-blossom-700">
                {text.title} · Câu {i + 1}/{total}
              </h2>
              <p className="text-xs text-ink-muted">
                Đã ghi âm {doneInText}/{total} câu{average !== null ? ` · Điểm TB ${average} (${scored.length} câu)` : ''} · Nguồn: GTC-HSK{book}{text.page ? ` tr.${text.page}` : ''}
              </p>
            </div>
            <div className="rounded-2xl bg-cream px-5 py-4 ring-1 ring-line">
              {sentence.speaker && <p className="text-xs font-semibold text-ink-muted">{sentence.speaker}</p>}
              <p lang="zh-CN" className="font-hanzi text-2xl leading-relaxed sm:text-3xl">
                {sentence.zh}
              </p>
              <Py className="mt-1 text-base">{sentence.pinyin}</Py>
              {sentence.vi && !hideMeaning && <p className="mt-2 text-sm text-ink-muted">{sentence.vi}</p>}
            </div>

            <ol className="grid gap-2 text-sm sm:grid-cols-2" aria-label="Các bước">
              <li className="flex items-center gap-2 rounded-2xl bg-sky-100 px-3 py-2 ring-1 ring-line">
                <span className="font-semibold">1. Nghe mẫu</span>
                {canSpeak(sentence.zh) ? (
                  <AudioButton text={sentence.zh} label={sentence.zh} />
                ) : (
                  <span className="text-xs text-ink-muted">{text.audio ? 'Thiết bị chưa có giọng đọc tiếng Trung — nghe file của sách bên dưới.' : 'Thiết bị chưa có giọng đọc tiếng Trung (xem thông báo ở đầu trang).'}</span>
                )}
              </li>
              <li className="flex flex-wrap items-center gap-2 rounded-2xl bg-blossom-50 px-3 py-2 ring-1 ring-line">
                <span className="font-semibold">2. Đọc to và ghi âm</span>
                {rec.status === 'recording' ? (
                  <Button size="sm" variant="danger" onClick={rec.stop}>
                    <Square className="size-4" aria-hidden="true" />
                    Dừng
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => void rec.start(() => setDone((d) => (d.has(key) ? d : new Set(d).add(key))))} disabled={rec.status === 'unsupported' || rec.status === 'requesting' || asr.listening}>
                    <Mic className="size-4" aria-hidden="true" />
                    {rec.url ? 'Ghi lại' : 'Ghi âm'}
                  </Button>
                )}
              </li>
              <li className="flex flex-wrap items-center gap-2 rounded-2xl bg-mint-100 px-3 py-2 ring-1 ring-line">
                <span className="font-semibold">3. So sánh</span>
                <Button size="sm" variant="secondary" onClick={() => void compare()} disabled={!rec.url}>
                  <Repeat className="size-4" aria-hidden="true" />
                  Mẫu rồi giọng bạn
                </Button>
              </li>
              <li className="flex flex-wrap items-center gap-2 rounded-2xl bg-butter-100 px-3 py-2 ring-1 ring-line">
                <span className="font-semibold">4. Chấm điểm</span>
                {asr.listening ? (
                  <Button size="sm" variant="danger" onClick={asr.stop}>
                    <Square className="size-4" aria-hidden="true" />
                    Hủy
                  </Button>
                ) : (
                  <Button size="sm" variant="soft" onClick={asr.start} disabled={!asr.supported || rec.status === 'recording'}>
                    <AudioLines className="size-4" aria-hidden="true" />
                    Nói để chấm điểm
                  </Button>
                )}
              </li>
            </ol>

            {!asr.supported && <p className="text-sm text-ink-muted">Trình duyệt này không có nhận dạng giọng nói nên chưa chấm điểm được. Hãy mở bằng Chrome, Edge hoặc Safari.</p>}
            {asr.listening && (
              <p role="status" className="text-sm text-ink-muted">
                Đang nghe — đọc to câu trên. Máy tự dừng khi bạn ngừng nói.
              </p>
            )}
            {asr.error && (
              <p role="alert" className="text-sm text-ink-muted">
                {asr.error}
              </p>
            )}
            {shown && (
              <div className="rounded-2xl bg-butter-100 px-4 py-3 ring-1 ring-line" aria-live="polite">
                <p className="flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold">{shown.score}</span>
                  <span className="text-sm text-ink-muted">/100 · {scoreLabel(shown.score)}</span>
                  {scores[key] !== undefined && scores[key] > shown.score && <span className="text-xs text-ink-muted">(tốt nhất: {scores[key]})</span>}
                </p>
                <p lang="zh-CN" className="mt-2 font-hanzi text-2xl leading-relaxed" aria-label="Chữ máy nghe đúng và chưa đúng">
                  {shown.marks.map((m, k) => (
                    <span key={k} className={m.ok ? 'text-mint-700' : 'text-[#B5434F] underline decoration-wavy'}>
                      {m.char}
                    </span>
                  ))}
                </p>
                <p className="mt-1 text-sm">
                  Máy nghe được: <span lang="zh-CN" className="font-hanzi">{shown.heard || '(không có)'}</span>
                </p>
                <p className="mt-2 text-xs text-ink-muted">
                  Chữ xanh: máy nhận ra đúng; chữ đỏ: máy không nghe ra — hãy nghe mẫu và đọc lại chữ đó rõ hơn. Điểm tính theo số chữ máy nhận ra, không chấm riêng thanh điệu, nên chỉ để tham khảo.
                </p>
              </div>
            )}

            {STATUS_TEXT[rec.status] && (
              <p role={rec.status === 'recording' || rec.status === 'requesting' ? 'status' : 'alert'} className="text-sm text-ink-muted">
                {STATUS_TEXT[rec.status]}
              </p>
            )}
            {rec.url && (
              <div className="rounded-2xl bg-lilac-100 px-4 py-3 ring-1 ring-line">
                <p className="text-xs font-semibold text-lilac-700">Giọng bạn vừa ghi</p>
                <audio controls src={rec.url} aria-label="Nghe lại giọng bạn" className="mt-2 w-full" />
                <p className="mt-2 text-xs text-ink-muted">Tự kiểm tra: thanh điệu có giống mẫu không? Có đọc thiếu hay ngắt sai chỗ không? Chưa giống thì bấm «Ghi lại».</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
              <Button variant="ghost" onClick={() => go(i - 1)} disabled={i === 0}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Câu trước
              </Button>
              <Button onClick={() => go(i + 1)} disabled={i >= total - 1}>
                Câu tiếp
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </Card>

          {text.audio && (
            <Card>
              <p className="text-sm font-semibold text-lilac-700">File nghe của sách (cả bài khóa)</p>
              <p className="mt-1 text-xs text-ink-muted">Nghe cả bài để bắt nhịp và ngữ điệu; nút «Nghe» ở từng câu dùng giọng đọc của thiết bị.</p>
              <audio controls preload="none" src={`${import.meta.env.BASE_URL}${text.audio}`} aria-label={`File nghe: ${text.title}`} className="mt-2 w-full">
                Trình duyệt không phát được file nghe.
              </audio>
            </Card>
          )}

          <Card>
            <h2 className="text-sm font-semibold">Tất cả câu trong {text.title}</h2>
            <ol className="mt-3 grid gap-2">
              {text.sentences.map((s, j) => {
                const recorded = done.has(`${book}-${lesson}-${text.n}-${j}`)
                return (
                  <li key={`${j}-${s.zh}`}>
                    <button
                      type="button"
                      onClick={() => go(j)}
                      aria-current={j === i ? 'step' : undefined}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-2xl px-4 py-2 text-left ring-1 transition focus-visible:ring-2 focus-visible:ring-blossom-400 focus-visible:outline-none',
                        j === i ? 'bg-blossom-50 ring-blossom-300' : 'bg-surface ring-line hover:bg-cream',
                      )}
                    >
                      <span className="w-6 shrink-0 text-sm font-semibold text-ink-muted">{j + 1}</span>
                      <span lang="zh-CN" className="flex-1 font-hanzi text-lg">
                        {s.zh}
                      </span>
                      {scores[`${book}-${lesson}-${text.n}-${j}`] !== undefined && (
                        <span className="text-xs font-semibold text-ink-muted">{scores[`${book}-${lesson}-${text.n}-${j}`]} điểm</span>
                      )}
                      {recorded && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-mint-700">
                          <Check className="size-4" aria-hidden="true" />
                          Đã ghi
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ol>
          </Card>
        </>
      )}
    </SkillPage>
  )
}
