import { conversationLines, conversationTopics } from '@/data/content/conversation'
import { cn } from '@/utils/cn'
import { convoPool, type ConvoFilter } from './gameData'

const LEVELS: Array<{ id: 1 | 2 | 3; label: string }> = [
  { id: 1, label: 'Dễ (HSK 1)' },
  { id: 2, label: 'Vừa (HSK ≤ 2)' },
  { id: 3, label: 'Khó hơn (HSK ≤ 3)' },
]

/** Topic + level filter for the daily-conversation games (shared by Dialogue Café and Sentence Builder). */
export function ConvoPicker({ value, onChange }: { value: ConvoFilter; onChange: (f: ConvoFilter) => void }) {
  const count = convoPool(value).length
  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center">
        <span className="font-semibold sm:w-24">Chủ đề</span>
        <select
          value={value.topic}
          onChange={(e) => onChange({ ...value, topic: e.target.value as ConvoFilter['topic'] })}
          className="min-w-0 flex-1 rounded-xl bg-surface px-3 py-2 ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
        >
          <option value="all">Tất cả chủ đề ({conversationLines.length} câu)</option>
          {conversationTopics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.titleVi} ({conversationLines.filter((l) => l.topic === t.id).length})
            </option>
          ))}
        </select>
      </label>
      <div role="group" aria-label="Cấp độ" className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold sm:w-24">Cấp độ</span>
        {LEVELS.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={value.maxLevel === l.id}
            onClick={() => onChange({ ...value, maxLevel: l.id })}
            className={cn('rounded-full px-3 py-1.5 font-semibold ring-1 transition', value.maxLevel === l.id ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink-muted ring-line hover:text-ink')}
          >
            {l.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-ink-muted" aria-live="polite">
        {count} câu phù hợp · nguồn: “3000 câu giao tiếp tiếng Trung thường ngày” (chỉ câu có Pinyin đã đối chiếu CC-CEDICT)
      </p>
    </div>
  )
}
