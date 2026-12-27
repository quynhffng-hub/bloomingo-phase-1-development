import { useMemo } from 'react'
import { BookOpenCheck, Search } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Notice } from '@/components/ui/Notice'
import type { TextbookBook } from '@/data/content/hsk1Textbook'
import { LessonCardView } from '@/features/lessons/LessonCards'
import { PinyinToggle } from '@/features/pinyin-toggle/PinyinToggle'
import { cn } from '@/utils/cn'
import { BookPicker, SkillPage } from './SkillPage'
import { grammarCards, grammarNotes, lessonsWithoutNotes, roadmapLessonId, searchGrammar } from './textbookSkills'

/** Ngữ pháp: every grammar note of Giáo trình chuẩn HSK 1 and HSK 2, searchable, with the book's explanation, examples and tables. */
export function GrammarStudioPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const bookParam = params.get('sach')
  const book: TextbookBook | 'all' = bookParam === '1' ? 1 : bookParam === '2' ? 2 : 'all'
  const update = (next: Record<string, string>) => {
    const merged = { q: query, sach: book === 'all' ? '' : String(book), muc: params.get('muc') ?? '', ...next }
    setParams(Object.fromEntries(Object.entries(merged).filter(([, v]) => v)), { replace: true })
  }
  const results = useMemo(() => searchGrammar(query, book), [query, book])
  const selected = grammarNotes.find((n) => n.id === params.get('muc')) ?? results[0]
  const cards = selected ? grammarCards(selected) : []
  const missing = lessonsWithoutNotes.filter((m) => book === 'all' || m.book === book)

  return (
    <SkillPage
      title="Ngữ pháp"
      description={`${grammarNotes.length} điểm ngữ pháp của Giáo trình chuẩn HSK 1, HSK 2, HSK 3 và HSK 4 (Tập 1) — lời giải thích tiếng Việt, ví dụ và bảng của sách. Luyện tập nằm trong bài «Chú thích và luyện tập» của từng bài.`}
    >
      <Card className="flex flex-col gap-4">
        <label className="relative block">
          <span className="sr-only">Tìm điểm ngữ pháp</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => update({ q: e.target.value, muc: '' })}
            placeholder="Tìm: 了, 比, câu hỏi, bổ ngữ…"
            className="w-full rounded-full bg-surface py-2.5 pr-4 pl-9 ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
          />
        </label>
        <BookPicker withAll value={book} onChange={(b) => update({ sach: b === 'all' ? '' : String(b), muc: '' })} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <Card as="section" aria-labelledby="grammar-list-heading" padding="sm">
          <h2 id="grammar-list-heading" className="px-2 pt-1 text-sm font-semibold text-ink-muted">
            {results.length} điểm ngữ pháp
          </h2>
          {results.length === 0 ? (
            <p className="px-2 py-4 text-sm text-ink-muted">Không tìm thấy điểm ngữ pháp phù hợp. Thử từ khóa khác hoặc chọn «Tất cả».</p>
          ) : (
            <ul className="mt-2 flex max-h-[32rem] flex-col gap-1 overflow-y-auto" aria-label="Danh sách điểm ngữ pháp">
              {results.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    aria-current={selected?.id === n.id ? 'true' : undefined}
                    onClick={() => update({ muc: n.id })}
                    className={cn(
                      'w-full rounded-2xl px-3 py-2 text-left transition focus-visible:ring-2 focus-visible:ring-blossom-400 focus-visible:outline-none',
                      selected?.id === n.id ? 'bg-blossom-50 ring-1 ring-blossom-200' : 'hover:bg-cream',
                    )}
                  >
                    <span className="block text-xs font-semibold text-ink-muted">
                      HSK {n.book} · Bài {n.lesson}
                    </span>
                    <span lang="zh-CN" className="block font-hanzi">
                      {n.titleZh}
                    </span>
                    <span className="block text-sm">{n.titleVi}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="flex min-w-0 flex-col gap-4">
          {selected && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink-muted">
                  Giáo trình chuẩn HSK {selected.book} · Bài {selected.lesson}
                </p>
                <div className="flex flex-wrap gap-2">
                  <PinyinToggle />
                  <ButtonLink size="sm" variant="secondary" to={paths.lesson(roadmapLessonId(selected.book, selected.lesson, 'notes'))}>
                    <BookOpenCheck className="size-4" aria-hidden="true" />
                    Luyện tập trong bài học
                  </ButtonLink>
                </div>
              </div>
              {cards.map((c) => (
                <Card as="article" key={c.id}>
                  <LessonCardView card={c} />
                </Card>
              ))}
            </>
          )}
          {missing.map((m) => (
            <Notice key={`${m.book}-${m.lesson}`} title={`HSK ${m.book} · Bài ${m.lesson}: chưa có chú thích`}>
              {m.missing || 'Bản scan thiếu trang chú thích của bài này.'}
            </Notice>
          ))}
        </div>
      </div>
    </SkillPage>
  )
}
