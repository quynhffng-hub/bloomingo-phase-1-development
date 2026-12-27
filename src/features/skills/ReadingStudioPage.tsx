import { useMemo, useState } from 'react'
import { BookOpenCheck, Eye, EyeOff, ListChecks } from 'lucide-react'
import { paths } from '@/app/navigation'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { buildQuiz } from '@/features/lessons/quiz'
import { LessonCardView } from '@/features/lessons/LessonCards'
import { PinyinToggle } from '@/features/pinyin-toggle/PinyinToggle'
import { PracticeMenu, type PracticeOption } from '@/features/practice/PracticeRun'
import { SpeechSupportNotice } from '@/features/practice/SpeechSettings'
import { BookLessonPicker, SkillPage } from './SkillPage'
import { useBookLesson } from './useBookLesson'
import { hasLineTranslations, readingCards, roadmapLessonId } from './textbookSkills'

export const READING_MODULE_ID = 'reading'

/** Đọc: the textbook dialogues of HSK 1–3 and HSK 4 Tập 1, readable with or without Pinyin and translation, plus comprehension practice. */
export function ReadingStudioPage() {
  const { book, lesson, set } = useBookLesson()
  const [hideMeaning, setHideMeaning] = useState(false)
  const [practice, setPractice] = useState(false)
  const cards = readingCards(book, lesson)
  const translated = hasLineTranslations(book)
  const options = useMemo<PracticeOption[]>(
    () => [
      // Giáo trình chuẩn HSK 3 and HSK 4 print no translation of its dialogues, so meaning questions are replaced by listening.
      translated
        ? { id: 'meaning', title: 'Hiểu nghĩa câu', body: 'Đọc câu trong bài khóa, chọn nghĩa đúng (8 câu).', build: (rng) => buildQuiz({ type: 'quiz', generator: 'dialogue-meaning', count: 8, lesson, book }, rng) }
        : { id: 'listen', title: 'Nghe và chọn câu', body: 'Nghe một câu trong bài khóa, chọn câu bạn nghe được (8 câu).', build: (rng) => buildQuiz({ type: 'quiz', generator: 'dialogue-listen', count: 8, lesson, book }, rng) },
      { id: 'reply', title: 'Chọn câu đáp', body: 'Đọc lời một người, chọn câu đáp tiếp theo trong bài khóa (5 câu).', build: (rng) => buildQuiz({ type: 'quiz', generator: 'dialogue-reply', count: 5, lesson, book }, rng) },
      { id: 'pinyin', title: 'Đọc đúng Pinyin', body: 'Nhìn chữ Hán, chọn Pinyin đúng (6 câu).', build: (rng) => buildQuiz({ type: 'quiz', generator: 'dialogue-pinyin', count: 6, lesson, book }, rng) },
    ],
    [book, lesson, translated],
  )

  return (
    <SkillPage
      title="Đọc"
      description="Đọc các bài khóa của Giáo trình chuẩn HSK 1, HSK 2, HSK 3 và HSK 4 (Tập 1): bật/tắt Pinyin và bản dịch (HSK 3, HSK 4 không in bản dịch) để tự kiểm tra, nghe từng câu (HSK 4 có file nghe của sách), rồi luyện đọc hiểu. Đoạn văn phân cấp sẽ có khi có tài liệu nguồn."
    >
      <SpeechSupportNotice />
      <Card className="flex flex-col gap-4">
        <BookLessonPicker
          book={book}
          lesson={lesson}
          onChange={(b, l) => {
            set(b, l)
            setPractice(false)
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          {translated && (
            <Button size="sm" variant="secondary" aria-pressed={hideMeaning} onClick={() => setHideMeaning((h) => !h)}>
              {hideMeaning ? <Eye className="size-4" aria-hidden="true" /> : <EyeOff className="size-4" aria-hidden="true" />}
              {hideMeaning ? 'Hiện bản dịch' : 'Ẩn bản dịch'}
            </Button>
          )}
          <PinyinToggle />
          <Button size="sm" onClick={() => setPractice((p) => !p)} aria-expanded={practice}>
            <ListChecks className="size-4" aria-hidden="true" />
            {practice ? 'Quay lại bài đọc' : 'Luyện đọc hiểu'}
          </Button>
          <ButtonLink size="sm" variant="ghost" to={paths.lesson(roadmapLessonId(book, lesson, 'dialogue'))}>
            <BookOpenCheck className="size-4" aria-hidden="true" />
            Mở bài học trên lộ trình
          </ButtonLink>
        </div>
      </Card>

      {practice ? (
        <Card>
          <PracticeMenu key={`${book}-${lesson}`} moduleId={READING_MODULE_ID} options={options} icon={ListChecks} />
        </Card>
      ) : cards.length === 0 ? (
        <Card>
          <p className="text-ink-muted">Bài này chưa có bài khóa.</p>
        </Card>
      ) : (
        <ol className="flex flex-col gap-4" aria-label="Bài khóa">
          {cards.map((c) => (
            <Card as="li" key={c.id}>
              <LessonCardView card={c} hideMeaning={hideMeaning} />
            </Card>
          ))}
        </ol>
      )}
    </SkillPage>
  )
}
