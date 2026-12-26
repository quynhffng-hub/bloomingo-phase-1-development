import { useSearchParams } from 'react-router-dom'
import type { TextbookBook } from '@/data/content/hsk1Textbook'
import { parseBook, parseLesson } from './textbookSkills'

/** Book and lesson, kept in the URL (?sach=2&bai=7) so a choice survives reloads and can be shared. */
export function useBookLesson() {
  const [params, setParams] = useSearchParams()
  const book = parseBook(params.get('sach'))
  const lesson = parseLesson(params.get('bai'), book)
  const set = (b: TextbookBook, l: number) => setParams({ sach: String(b), bai: String(l) }, { replace: true })
  return { book, lesson, set }
}
