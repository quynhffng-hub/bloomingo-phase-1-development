import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { PageHeader } from '@/components/ui/PageHeader'
import { textbookOf, type TextbookBook } from '@/data/content/hsk1Textbook'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/utils/cn'
import { BOOKS, lessonLabel } from './textbookSkills'

/** Page frame shared by the Đọc, Ngữ pháp and Viết modules. */
export function SkillPage({ title, description, children }: { title: string; description: ReactNode; children: ReactNode }) {
  usePageTitle(title)
  return (
    <div className="flex flex-col gap-6">
      <Link to={paths.learn} className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Học tập
      </Link>
      <PageHeader eyebrow="Học tập" title={title} description={description} />
      {children}
    </div>
  )
}

export function BookPicker({ value, onChange, withAll = false }: { value: TextbookBook | 'all'; onChange: (b: TextbookBook | 'all') => void; withAll?: boolean }) {
  const options: Array<{ id: TextbookBook | 'all'; label: string }> = [...(withAll ? [{ id: 'all' as const, label: 'Tất cả' }] : []), ...BOOKS.map((b) => ({ id: b.book, label: `HSK ${b.book} · ${b.stage}` }))]
  return (
    <div role="group" aria-label="Chọn giáo trình" className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            'rounded-full px-4 py-2 text-sm font-semibold ring-1 transition focus-visible:ring-2 focus-visible:ring-blossom-400 focus-visible:outline-none',
            value === o.id ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink ring-line hover:bg-blossom-50',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function BookLessonPicker({ book, lesson, onChange }: { book: TextbookBook; lesson: number; onChange: (book: TextbookBook, lesson: number) => void }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <BookPicker value={book} onChange={(b) => onChange(b === 'all' ? 1 : b, 1)} />
      <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">Bài:</span>
        <select
          value={lesson}
          onChange={(e) => onChange(book, Number(e.target.value))}
          className="max-w-full min-w-0 rounded-xl bg-surface px-3 py-2 ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
        >
          {textbookOf(book).map((l) => (
            <option key={l.lesson} value={l.lesson}>
              {lessonLabel(l)}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
