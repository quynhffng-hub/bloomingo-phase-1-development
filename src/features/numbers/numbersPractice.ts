import { numbersData } from '@/data/content/foundations'
import type { LifeSection } from '@/data/lessons/lessons'
import { buildQuiz, lifeSection, shuffle, type Rng } from '@/features/lessons/quiz'
import { only, review } from '@/features/practice/bankModes'
import type { FlashItem } from '@/features/practice/Flashcards'
import type { PracticeOption } from '@/features/practice/PracticeRun'

/** Tiles for the "build the number" exercise: 一 … 十, with Pinyin from the data. */
export const NUMBER_TILES = numbersData.items.filter((n) => n.number >= 1 && n.number <= 10).map((n) => ({ hanzi: n.hanzi, pinyin: n.pinyin }))

/** The composition rule (from the reference) that applies to a number 11–99. */
export function compositionRule(n: number) {
  const id = n < 20 ? 'compose_11_19' : n % 10 === 0 ? 'compose_tens' : 'compose_21_99'
  return numbersData.rules.find((r) => r.id === id)
}

export interface BuildRound {
  number: number
  hanzi: string
  pinyin: string
  meaningVi: string
}

/** Random numbers 11–99 to build from tiles. Answers come from numbers_zh_vi.json. */
export function buildRounds(count: number, rng: Rng): BuildRound[] {
  return shuffle(numbersData.items.filter((n) => n.number >= 11), rng)
    .slice(0, count)
    .map(({ number, hanzi, pinyin, meaningVi }) => ({ number, hanzi, pinyin, meaningVi }))
}

/** Splits a built answer into tiles for comparison feedback. */
export const isCorrectBuild = (round: BuildRound, tiles: string[]) => tiles.join('') === round.hanzi

const toFlash = (prefix: string, list: Array<{ hanzi: string; pinyin: string; meaningVi: string }>, note?: (i: number) => string): FlashItem[] =>
  list.map((e, i) => ({ id: `${prefix}-${i}`, front: e.hanzi, pinyin: e.pinyin, meaningVi: e.meaningVi, note: note?.(i) }))

export interface FlashDeck {
  id: string
  title: string
  body: string
  items: (rng: Rng) => FlashItem[]
}

const life = (...sections: LifeSection[]) => sections.flatMap((s) => lifeSection(s))

export const FLASH_DECKS: FlashDeck[] = [
  {
    id: '0-10',
    title: 'Số 0–10',
    body: '11 thẻ: 零 đến 十.',
    items: () => toFlash('n', numbersData.items.slice(0, 11), (i) => `Số ${i}`),
  },
  {
    id: '11-99',
    title: 'Số 11–99',
    body: '10 thẻ ngẫu nhiên, ghép theo quy tắc.',
    items: (rng) =>
      shuffle(numbersData.items.filter((n) => n.number >= 11), rng)
        .slice(0, 10)
        .map((n) => ({ id: `n-${n.number}`, front: n.hanzi, pinyin: n.pinyin, meaningVi: `${n.number} · ${n.meaningVi}` })),
  },
  {
    id: 'units',
    title: 'Đơn vị lớn',
    body: '百、千、万、亿 và ví dụ số lớn.',
    items: () => [
      ...numbersData.units.map((u) => ({ id: `u-${u.hanzi}`, front: u.hanzi, pinyin: u.pinyin, meaningVi: `${u.meaningVi} (${u.value.toLocaleString('vi-VN')})` })),
      ...numbersData.largeNumberExamples.map((e) => ({ id: `l-${e.number}`, front: e.hanzi, pinyin: e.pinyin, meaningVi: `${e.number.toLocaleString('vi-VN')} · ${e.meaningVi}` })),
    ],
  },
  { id: 'time-age', title: 'Giờ và tuổi', body: '点, 分, 半, 岁.', items: () => toFlash('ta', life('time', 'age')) },
  { id: 'money', title: 'Tiền và giá cả', body: '元, 块, 角, 毛, 分 và giá tiền.', items: () => toFlash('m', life('moneyUnits', 'prices')) },
  {
    id: 'other',
    title: 'Thập phân, phân số, phần trăm, thứ tự',
    body: '点, 分之, 百分之, 第.',
    items: () => toFlash('o', life('decimals', 'fractions', 'percent', 'ordinals')),
  },
]

const q = (generator: Parameters<typeof buildQuiz>[0]['generator'], count: number, extra: object = {}) => (rng: Rng) =>
  buildQuiz({ type: 'quiz', generator, count, ...extra }, rng)

export const QUIZ_MODES: PracticeOption[] = [
  { id: 'bank', title: 'Ngân hàng: Ôn tập số đếm', body: '12 câu trộn dạng: chọn, nối, điền khuyết, sắp xếp, số trong đời sống.', build: review('numbers', 12) },
  { id: 'order', title: 'Sắp xếp số', body: 'Sắp xếp các số chữ Hán từ nhỏ đến lớn (5 câu).', build: only('number-order', 5, { from: 0, to: 99 }) },
  { id: 'listen', title: 'Nghe và chọn số', body: 'Nghe số 0–99, chọn chữ số đúng (10 câu).', build: only('number-listen', 10, { from: 0, to: 99 }), needsAudio: true },
  { id: 'to-hanzi', title: 'Số → chữ Hán', body: '10 câu với các số từ 0 đến 99.', build: q('number-hanzi', 10, { from: 0, to: 99 }) },
  { id: 'to-pinyin', title: 'Chữ Hán → Pinyin', body: '10 câu đọc số từ 0 đến 99.', build: q('hanzi-pinyin', 10, { from: 0, to: 99 }) },
  {
    id: 'life',
    title: 'Số trong đời sống',
    body: 'Giờ, tuổi, tiền, ngày tháng, phân số, phần trăm, thứ tự.',
    build: q('life-pinyin', 10, { sections: ['time', 'age', 'prices', 'dates', 'decimals', 'fractions', 'percent', 'ordinals'] }),
  },
  {
    id: 'mixed',
    title: 'Ôn tập tổng hợp',
    body: '10 câu trộn từ tất cả bài Số đếm.',
    build: (rng) =>
      shuffle(
        [
          ...q('number-hanzi', 3, { from: 0, to: 99 })(rng),
          ...q('hanzi-pinyin', 3, { from: 0, to: 99 })(rng),
          ...q('unit-meaning', 2)(rng),
          ...q('life-pinyin', 2, { sections: ['time', 'prices', 'percent', 'ordinals'] })(rng),
        ],
        rng,
      ),
  },
]

const LIFE: LifeSection[] = ['time', 'age', 'prices', 'dates', 'rooms', 'ordinals', 'decimals', 'fractions', 'percent']

/** Real-life uses of a number character, taken from the Numbers reference's daily-life sections. */
export function lifeExamples(hanzi: string, max = 3) {
  const seen = new Set<string>()
  const out: Array<{ hanzi: string; pinyin: string; meaningVi: string }> = []
  for (const s of LIFE)
    for (const e of lifeSection(s)) {
      if (out.length >= max) return out
      if (e.hanzi.includes(hanzi) && !seen.has(e.hanzi)) {
        seen.add(e.hanzi)
        out.push(e)
        break // one per section → varied examples
      }
    }
  return out
}

