import { Check, X } from 'lucide-react'
import { AudioButton } from '@/features/practice/AudioButton'
import { Py } from '@/features/pinyin-toggle/PinyinToggle'
import { cn } from '@/utils/cn'
import type { Question } from './quiz'
import { MatchView, OrderView } from './QuestionKinds'

/** One question with immediate feedback. Shared by lessons, practice and games; dispatches on `kind`. */
export function QuestionView(props: { question: Question; answered: number | undefined; onAnswer: (i: number) => void; label?: string }) {
  if (props.question.kind === 'order') return <OrderView {...props} />
  if (props.question.kind === 'match') return <MatchView {...props} />
  return <ChoiceView {...props} />
}

const HAN = /\p{Script=Han}/u

function ChoiceView({ question, answered, onAnswer, label = 'Luyện tập' }: { question: Question; answered: number | undefined; onAnswer: (i: number) => void; label?: string }) {
  const reveal = answered !== undefined
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-blossom-700">{label}</legend>
      <p className="mt-1 text-xl font-extrabold text-ink">{question.prompt}</p>
      {question.audio && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <AudioButton text={question.audio} label="câu cần nghe" />
          {reveal && (
            <span lang="zh-CN" className="font-hanzi text-2xl">
              {question.audio}
            </span>
          )}
        </div>
      )}
      {question.promptZh && (
        <div className="mt-3 flex items-center gap-3">
          <p lang="zh-CN" className={cn('font-hanzi text-ink', [...question.promptZh].length > 6 ? 'text-3xl leading-snug sm:text-4xl' : 'text-5xl')}>
            {question.promptZh}
            {question.promptPinyin && <Py className="mt-2 font-sans text-lg">{question.promptPinyin}</Py>}
          </p>
          {/* Audio only after answering, so it never gives a Pinyin answer away. */}
          {answered !== undefined && <AudioButton text={question.promptZh} label={question.promptZh} />}
        </div>
      )}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {question.options.map((opt, i) => {
          const chosen = answered === i
          const isAnswer = i === question.answerIndex
          const note = question.optionNotes?.[i]
          const zh = !!note && HAN.test(opt)
          return (
            <button
              key={opt}
              type="button"
              disabled={reveal}
              aria-pressed={chosen}
              onClick={() => onAnswer(i)}
              className={cn(
                'flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-[15px] font-semibold ring-1 transition disabled:cursor-default',
                !reveal && 'bg-surface ring-line hover:-translate-y-0.5 hover:ring-blossom-300',
                reveal && isAnswer && 'bg-mint-100 text-mint-700 ring-2 ring-mint-600',
                reveal && chosen && !isAnswer && 'bg-[#FBE9EB] text-[#8F2F3A] ring-2 ring-[#C9727D]',
                reveal && !chosen && !isAnswer && 'bg-surface text-ink-muted ring-line',
              )}
            >
              {zh ? (
                <span className="min-w-0">
                  <span lang="zh-CN" className="block font-hanzi text-2xl font-normal leading-snug">
                    {opt}
                  </span>
                  {note.pinyin && <Py className="mt-0.5 text-base font-semibold text-blossom-700">{note.pinyin}</Py>}
                  {reveal && note.vi && <span className="mt-0.5 block text-sm font-normal text-ink-muted">{note.vi}</span>}
                </span>
              ) : (
                <span>{opt}</span>
              )}
              {reveal && isAnswer && <Check className="size-5 shrink-0" aria-label="Đáp án đúng" />}
              {reveal && chosen && !isAnswer && <X className="size-5 shrink-0" aria-label="Bạn chọn" />}
            </button>
          )
        })}
      </div>
      <div aria-live="polite">
        {reveal && (
          <p className={cn('mt-4 rounded-2xl p-4 text-[15px] leading-relaxed ring-1', answered === question.answerIndex ? 'bg-mint-100 ring-mint-200' : 'bg-butter-100 ring-butter-200')}>
            <span className="font-semibold">{answered === question.answerIndex ? 'Chính xác! ' : 'Chưa đúng. '}</span>
            {question.explanation}
          </p>
        )}
      </div>
    </fieldset>
  )
}
