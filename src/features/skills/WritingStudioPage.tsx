import { useMemo, useState } from 'react'
import { PenLine } from 'lucide-react'
import { paths } from '@/app/navigation'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { hasStrokeData, STROKE_DATA_CREDIT } from '@/features/hanzi/strokeOrder'
import { WritingSession } from '@/features/hanzi/WritingPad'
import { BookLessonPicker, SkillPage } from './SkillPage'
import { useBookLesson } from './useBookLesson'
import { writingCharacters } from './textbookSkills'

export const WRITING_MODULE_ID = 'writing'

/** Viết: write the characters of each textbook lesson's new words, checked stroke by stroke when stroke data exists. */
export function WritingStudioPage() {
  const { book, lesson, set } = useBookLesson()
  const [writing, setWriting] = useState(false)
  const chars = useMemo(() => writingCharacters(book, lesson), [book, lesson])
  const checkable = chars.filter((c) => hasStrokeData(c.hanzi)).length

  return (
    <SkillPage
      title="Viết"
      description="Luyện viết các chữ trong từ mới của từng bài Giáo trình chuẩn HSK 1, HSK 2, HSK 3 và HSK 4 (Tập 1). Chữ có dữ liệu nét được kiểm tra từng nét theo thứ tự viết; chữ còn lại tô theo mẫu và tự đánh giá."
    >
      {writing ? (
        <Card>
          <WritingSession characters={chars} moduleId={WRITING_MODULE_ID} onExit={() => setWriting(false)} />
        </Card>
      ) : (
        <>
          <Card className="flex flex-col gap-4">
            <BookLessonPicker book={book} lesson={lesson} onChange={set} />
            <div>
              <p className="text-sm font-semibold text-ink-muted">
                {chars.length} chữ · {checkable} chữ kiểm tra được từng nét
              </p>
              <ul className="mt-2 flex flex-wrap gap-2" aria-label="Các chữ sẽ luyện viết">
                {chars.map((c) => (
                  <li key={c.hanzi} className="rounded-xl bg-cream px-2.5 py-1 ring-1 ring-line">
                    <span lang="zh-CN" className="font-hanzi text-2xl">
                      {c.hanzi}
                    </span>
                    {c.pinyin && <span className="ml-1 text-xs text-ink-muted">{c.pinyin}</span>}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setWriting(true)} disabled={chars.length === 0}>
                <PenLine className="size-4" aria-hidden="true" />
                Bắt đầu luyện viết ({chars.length} chữ)
              </Button>
              <ButtonLink variant="secondary" to={`${paths.learnModule('hanzi')}?tab=luyen-viet`}>
                Bộ chữ nền tảng (Chữ Hán)
              </ButtonLink>
            </div>
          </Card>
          <p className="text-xs text-ink-muted">
            Âm đọc của từng chữ chỉ hiện khi sách (hoặc dữ liệu chữ của app) có âm đó trong Pinyin của từ; nếu không, app ghi từ chứa chữ thay vì đoán âm. {STROKE_DATA_CREDIT}
          </p>
        </>
      )}
    </SkillPage>
  )
}
