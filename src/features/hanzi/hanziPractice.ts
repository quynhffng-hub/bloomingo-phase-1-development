import { hanziData, numbersData } from '@/data/content/foundations'
import { buildQuiz, shuffle, type Question, type Rng } from '@/features/lessons/quiz'
import { only, review } from '@/features/practice/bankModes'
import type { FlashItem } from '@/features/practice/Flashcards'
import type { PracticeOption } from '@/features/practice/PracticeRun'
import { toneLabel } from '@/utils/pinyin'
import { beginnerCharacters, findCharacter, RADICAL_CHARACTERS, type CharacterEntry } from './characters'
import { hasStrokeData, strokeCountOf } from './strokeOrder'

export const MODULE_ID = 'hanzi'
/** Id stored in the shared learned-words list when a character is marked "Đã nhớ". */
export const learnedHanziId = (hanzi: string) => `hanzi:${hanzi}`

const pick = (list: string[]) => list.map((h) => findCharacter(h)).filter((c): c is CharacterEntry => !!c)
const RULE_CHARS = [...new Set(hanziData.strokeOrderRules.map((r) => r.example.hanzi))].filter(hasStrokeData)
const NUMBER_CHARS = numbersData.items.filter((n) => n.number <= 10).map((n) => n.hanzi)

const firstWord = (c: CharacterEntry) => c.words.find((w) => !w.unverified)

export const toFlash = (c: CharacterEntry): FlashItem => ({
  id: c.hanzi,
  front: c.hanzi,
  pinyin: `${c.pinyin} · ${toneLabel(c.tone)}`,
  meaningVi: c.meanings.join('; '),
  note:
    [strokeCountOf(c.hanzi) ? `${strokeCountOf(c.hanzi)} nét` : '', firstWord(c) ? `Ví dụ: ${firstWord(c)!.hanzi} ${firstWord(c)!.pinyin}${firstWord(c)!.meaningVi ? ` — ${firstWord(c)!.meaningVi}` : ''}` : '']
      .filter(Boolean)
      .join(' · ') || undefined,
  audioText: c.hanzi,
})

export interface CharacterSet {
  id: string
  title: string
  body: string
  characters: (rng: Rng) => CharacterEntry[]
}

export const CHARACTER_SETS: CharacterSet[] = [
  { id: 'radical', title: 'Chữ bộ thủ', body: '人 口 女 子 日 月 木 水 火 土 心 手 目 言 金 食', characters: () => pick(RADICAL_CHARACTERS) },
  { id: 'numbers', title: 'Chữ số 0–10', body: '零 一 二 三 … 十', characters: () => pick(NUMBER_CHARS) },
  {
    id: 'random',
    title: '12 chữ ngẫu nhiên',
    body: `Rút từ kho ${beginnerCharacters.length} chữ cơ bản.`,
    characters: (rng) => shuffle(beginnerCharacters, rng).slice(0, 12),
  },
]

export const WRITING_SETS: CharacterSet[] = [
  {
    id: 'rules',
    title: 'Chữ ví dụ của quy tắc viết',
    body: `${RULE_CHARS.join(' ')} — kiểm tra thứ tự từng nét.`,
    characters: () => pick(RULE_CHARS),
  },
  { id: 'numbers', title: 'Chữ số 0–10', body: 'Luyện viết các chữ số cơ bản.', characters: () => pick(NUMBER_CHARS) },
  { id: 'radical', title: 'Chữ bộ thủ (8 chữ)', body: '8 chữ ngẫu nhiên trong 16 chữ bộ thủ.', characters: (rng) => shuffle(pick(RADICAL_CHARACTERS), rng).slice(0, 8) },
]

const q =
  (generator: Parameters<typeof buildQuiz>[0]['generator'], count: number) =>
  (rng: Rng): Question[] =>
    buildQuiz({ type: 'quiz', generator, count }, rng)

export const QUIZ_MODES: PracticeOption[] = [
  { id: 'bank-strokes', title: 'Ngân hàng: Nét và thứ tự viết', body: '12 câu trộn dạng: tên nét, nối, nét đầu tiên, sắp xếp thứ tự nét.', build: review('strokes', 12) },
  { id: 'bank-hanzi', title: 'Ngân hàng: Chữ Hán và bộ thủ', body: '12 câu trộn dạng: nghĩa, cách đọc, bộ thủ của chữ, nối, chữ dễ nhầm.', build: review('hanzi', 12) },
  { id: 'stroke-order', title: 'Sắp xếp thứ tự nét', body: 'Xếp tên các nét theo đúng thứ tự viết (6 câu).', build: only('stroke-order-sort', 6) },
  { id: 'listen', title: 'Nghe và chọn chữ Hán', body: 'Nghe chữ, chọn chữ Hán đúng (8 câu).', build: only('hanzi-listen', 8), needsAudio: true },
  { id: 'recognize', title: 'Nhận diện mặt chữ', body: 'Nhìn chữ, chọn nghĩa đúng (10 câu).', build: q('hanzi-meaning', 10) },
  { id: 'find', title: 'Tìm chữ theo nghĩa', body: 'Đọc nghĩa, chọn chữ Hán đúng (10 câu).', build: q('meaning-hanzi', 10) },
  { id: 'confusable', title: 'Phân biệt chữ dễ nhầm', body: '口/囗, 宀/广, 阝, 冫/氵, 日/目 (10 câu).', build: q('confusable', 10) },
  { id: 'strokes', title: 'Nét và quy tắc viết', body: 'Tên nét cơ bản và quy tắc thứ tự viết.', build: (rng) => shuffle([...q('stroke-name', 5)(rng), ...q('order-rule', 5)(rng)], rng) },
  { id: 'stroke-count', title: 'Đếm số nét', body: 'Chữ này có bao nhiêu nét? (8 câu, dữ liệu nét Make Me a Hanzi).', build: q('stroke-count', 8) },
  { id: 'radicals', title: 'Bộ thủ', body: 'Nghĩa và dạng biến thể của bộ thủ (10 câu).', build: (rng) => shuffle([...q('radical-meaning', 7)(rng), ...q('radical-form', 3)(rng)], rng) },
  {
    id: 'mixed',
    title: 'Ôn tập tổng hợp',
    body: '10 câu trộn từ tất cả bài Chữ Hán.',
    build: (rng) =>
      shuffle(
        [
          ...q('hanzi-meaning', 3)(rng),
          ...q('meaning-hanzi', 2)(rng),
          ...q('confusable', 2)(rng),
          ...q('stroke-name', 1)(rng),
          ...q('radical-meaning', 2)(rng),
        ],
        rng,
      ),
  },
]
