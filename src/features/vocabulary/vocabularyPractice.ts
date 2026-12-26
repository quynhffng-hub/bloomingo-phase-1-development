import { buildQuiz, shuffle, type Question, type Rng } from '@/features/lessons/quiz'
import type { FlashItem } from '@/features/practice/Flashcards'
import { CATEGORY_LABEL, vocabByCategory, vocabLibrary, type VocabCategory, type VocabEntry } from './library'

export const MODULE_ID = 'vocabulary'

export const toFlash = (v: VocabEntry): FlashItem => ({ id: v.id, front: v.hanzi, pinyin: v.pinyin, meaningVi: v.meaningVi, note: CATEGORY_LABEL[v.category], audioText: v.hanzi })

export interface VocabDeck {
  id: string
  title: string
  body: string
  items: (rng: Rng, learned: string[]) => VocabEntry[]
}

const cat = (c: VocabCategory, n: number) => (rng: Rng) => shuffle(vocabByCategory(c), rng).slice(0, n)

export const DECKS: VocabDeck[] = [
  { id: 'new', title: 'Chưa nhớ', body: '15 mục bạn chưa đánh dấu “Đã nhớ”.', items: (rng, learned) => shuffle(vocabLibrary.filter((v) => !learned.includes(v.id)), rng).slice(0, 15) },
  { id: 'word', title: 'Từ', body: `${vocabByCategory('word').length} từ từ tài liệu Pinyin và Chữ Hán.`, items: cat('word', 20) },
  { id: 'character', title: 'Chữ đơn', body: '15 chữ ngẫu nhiên trong Kho chữ.', items: cat('character', 15) },
  { id: 'number-phrase', title: 'Cụm số trong đời sống', body: '15 cụm: giờ, tuổi, tiền, phần trăm…', items: cat('number-phrase', 15) },
]

const q =
  (generator: 'vocab-meaning' | 'meaning-vocab' | 'vocab-pinyin', count: number) =>
  (rng: Rng): Question[] =>
    buildQuiz({ type: 'quiz', generator, count }, rng)

export const QUIZ_MODES: Array<{ id: string; title: string; body: string; build: (rng: Rng) => Question[] }> = [
  { id: 'meaning', title: 'Chữ → nghĩa', body: 'Nhìn chữ Hán, chọn nghĩa tiếng Việt (10 câu).', build: q('vocab-meaning', 10) },
  { id: 'hanzi', title: 'Nghĩa → chữ', body: 'Đọc nghĩa, chọn chữ Hán (10 câu).', build: q('meaning-vocab', 10) },
  { id: 'pinyin', title: 'Chữ → Pinyin', body: 'Chọn Pinyin có dấu thanh đúng (10 câu).', build: q('vocab-pinyin', 10) },
  {
    id: 'mixed',
    title: 'Tổng hợp',
    body: '10 câu trộn cả ba dạng.',
    build: (rng) => shuffle([...q('vocab-meaning', 4)(rng), ...q('meaning-vocab', 3)(rng), ...q('vocab-pinyin', 3)(rng)], rng),
  },
]
