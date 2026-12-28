import { findLine } from './conversation'
import { textbookLesson, type TextbookBook } from './hsk1Textbook'
import { findPhrase } from './stage2Phrases'

/**
 * Tiếng Trung sinh tồn: everyday situations assembled ONLY from sentences already in the app —
 * Giáo trình chuẩn HSK 1/HSK 2 dialogues and 课堂用语, and "3000 câu giao tiếp" (ONBU, verified Pinyin).
 * This file holds references, never Chinese text: every sentence, Pinyin and translation is read from its source.
 *
 * Reference formats:
 *  - 'hsk1:L-T-I' / 'hsk2:L-T-I': lesson L, text T, line index I (0-based) of Giáo trình chuẩn HSK 1/2
 *  - 'class:L-I': item I of the 课堂用语 section of HSK 1 lesson L
 *  - 'onbu:ID': a sentence of data/daily_conversation.json or data/stage2_phrases.json
 * Dialogues: 'hsk1:L-T' / 'hsk2:L-T' (a whole text).
 */
export interface SurvivalSituation {
  id: string
  titleVi: string
  goalVi: string
  phrases: string[]
  dialogues: string[]
}

export const SURVIVAL_SITUATIONS: SurvivalSituation[] = [
  {
    id: 'chao-hoi',
    titleVi: 'Chào hỏi và tạm biệt',
    goalVi: 'Chào một người, chào nhiều người, hỏi thăm sức khỏe và chào tạm biệt.',
    phrases: ['hsk1:1-1-0', 'hsk1:1-2-0', 'hsk1:1-2-1', 'onbu:onbu-2', 'onbu:onbu-235', 'onbu:onbu-202', 'hsk1:2-3-0'],
    dialogues: ['hsk1:1-1', 'hsk1:1-2', 'hsk1:2-3', 'hsk2:15-4'],
  },
  {
    id: 'cam-on-xin-loi',
    titleVi: 'Cảm ơn và xin lỗi',
    goalVi: 'Nói cảm ơn, xin lỗi và đáp lại một cách lịch sự.',
    phrases: ['hsk1:2-1-0', 'hsk1:2-1-1', 'hsk1:2-2-0', 'hsk1:2-2-1', 'hsk2:4-1-3', 'onbu:onbu-1589', 'hsk1:1-3-0', 'hsk1:1-3-1', 'onbu:onbu-1746'],
    dialogues: ['hsk1:2-1', 'hsk1:2-2', 'hsk1:1-3', 'hsk2:9-1'],
  },
  {
    id: 'gioi-thieu',
    titleVi: 'Giới thiệu bản thân',
    goalVi: 'Hỏi và nói tên, quốc tịch, tuổi, gia đình; nói «rất vui được làm quen».',
    phrases: ['hsk1:3-1-0', 'hsk1:3-1-1', 'onbu:onbu-126', 'onbu:onbu-127', 'onbu:onbu-51', 'hsk1:5-1-0', 'hsk1:15-3-0', 'hsk1:15-3-1'],
    dialogues: ['hsk1:3-1', 'hsk1:3-3', 'hsk1:4-2', 'hsk1:15-3'],
  },
  {
    id: 'lop-hoc',
    titleVi: 'Trong lớp học, khi chưa hiểu',
    goalVi: 'Hiểu lời giáo viên trong lớp; nói khi chưa hiểu, hỏi nghĩa và cách viết.',
    phrases: ['class:1-0', 'class:1-1', 'class:1-3', 'class:1-4', 'class:2-0', 'class:2-1', 'class:2-2', 'class:2-4', 'hsk1:6-1-0', 'hsk1:6-3-2', 'onbu:onbu-680', 'onbu:onbu-2463', 'hsk2:9-4-0'],
    dialogues: ['hsk1:6-1', 'hsk1:6-3', 'hsk2:9-4'],
  },
  {
    id: 'hoi-duong',
    titleVi: 'Hỏi đường và đi lại',
    goalVi: 'Hỏi đường, hỏi xa gần, hỏi chỗ đổi xe và nói mình đi bằng gì.',
    phrases: ['onbu:onbu-285', 'hsk2:13-4-0', 'hsk2:13-4-2', 'hsk2:13-4-3', 'onbu:onbu-1370', 'onbu:onbu-1358', 'onbu:onbu-1409', 'onbu:onbu-392', 'onbu:onbu-393'],
    dialogues: ['hsk2:13-4', 'hsk2:7-3', 'hsk1:15-2', 'hsk2:7-2'],
  },
  {
    id: 'mua-sam',
    titleVi: 'Mua sắm và hỏi giá',
    goalVi: 'Hỏi giá, so sánh đắt rẻ, chọn món đồ và mua vé.',
    phrases: ['onbu:onbu-173', 'hsk1:8-3-0', 'hsk1:8-3-1', 'hsk2:11-3-0', 'hsk2:11-3-1', 'onbu:onbu-1834', 'hsk2:5-2-3', 'onbu:onbu-1403', 'onbu:onbu-91'],
    dialogues: ['hsk1:8-3', 'hsk2:11-3', 'hsk2:5-2', 'hsk2:14-4'],
  },
  {
    id: 'an-uong',
    titleVi: 'Ăn uống và gọi món',
    goalVi: 'Hỏi và nói muốn ăn, uống gì; khen món ăn; gọi thêm món.',
    phrases: ['onbu:onbu-109', 'onbu:onbu-111', 'onbu:onbu-238', 'hsk1:8-1-1', 'hsk1:8-1-3', 'hsk2:6-2-3', 'onbu:onbu-1656', 'onbu:onbu-2323'],
    dialogues: ['hsk1:8-1', 'hsk2:6-2', 'hsk2:12-2', 'hsk2:5-1'],
  },
  {
    id: 'thoi-gian',
    titleVi: 'Hỏi giờ, hỏi ngày',
    goalVi: 'Hỏi bây giờ mấy giờ, hôm nay ngày mấy, thứ mấy và bao lâu nữa thì đến.',
    phrases: ['hsk1:11-1-0', 'hsk1:11-1-1', 'hsk1:7-1-0', 'hsk1:7-1-2', 'hsk1:7-1-3', 'hsk2:7-2-2', 'hsk2:7-2-3'],
    dialogues: ['hsk1:7-1', 'hsk1:11-1', 'hsk1:11-2', 'hsk2:7-2'],
  },
  {
    id: 'nho-giup',
    titleVi: 'Nhờ giúp đỡ, ốm đau',
    goalVi: 'Nhờ người khác giúp, báo sự cố, hỏi chỗ ngồi và nói chuyện với bác sĩ.',
    phrases: ['hsk2:8-3-0', 'hsk2:8-3-3', 'hsk2:5-2-0', 'hsk1:10-3-0', 'hsk1:10-3-2', 'hsk1:10-3-3', 'hsk1:12-3-0', 'onbu:onbu-780', 'onbu:onbu-886'],
    dialogues: ['hsk2:8-3', 'hsk1:10-3', 'hsk1:12-3', 'hsk2:2-2'],
  },
]

export interface SurvivalLine {
  ref: string
  zh: string
  pinyin: string
  vi: string
  /** The source's own translation, when `vi` was smoothed for this module. */
  viSource?: string
  speaker: string | null
  /** Short source label, e.g. "GTC-HSK1 bài 3" or "3000 câu giao tiếp, tr.12". */
  source: string
}
export interface SurvivalDialogue {
  ref: string
  book: TextbookBook
  lesson: number
  text: number
  title: string
  lines: SurvivalLine[]
  source: string
}

const BOOK_REF = /^(hsk[12]):(\d+)-(\d+)(?:-(\d+))?$/

function textOf(ref: string) {
  const m = BOOK_REF.exec(ref)
  if (!m) return null
  const book = (m[1] === 'hsk2' ? 2 : 1) as TextbookBook
  const lesson = Number(m[2])
  const t = textbookLesson(lesson, book)?.texts.find((x) => x.n === Number(m[3]))
  return t ? { book, lesson, t, line: m[4] === undefined ? null : Number(m[4]) } : null
}

/**
 * One sentence from its source, with the app's smoothed Vietnamese (data/vi_smooth.json) and the source's own
 * translation as `viSource`; null when the reference does not exist (caught by tests).
 */
export function resolveLine(ref: string): SurvivalLine | null {
  if (ref.startsWith('onbu:')) {
    const id = ref.slice(5)
    const l = findLine(id) ?? findPhrase(id)
    return l ? { ref, zh: l.zh, pinyin: l.pinyin, vi: l.vi, ...(l.viSource ? { viSource: l.viSource } : {}), speaker: null, source: `3000 câu giao tiếp, tr.${l.page}` } : null
  }
  if (ref.startsWith('class:')) {
    const [lesson, i] = ref.slice(6).split('-').map(Number)
    const s = textbookLesson(lesson!, 1)?.sections.find((x) => x.kind === 'classroom')
    const item = s?.items[i!]
    return item && item.pinyin && item.vi ? { ref, zh: item.zh, pinyin: item.pinyin, vi: item.vi, ...(item.viSource ? { viSource: item.viSource } : {}), speaker: null, source: `GTC-HSK1 bài ${lesson} · 课堂用语` } : null
  }
  const x = textOf(ref)
  const line = x && x.line !== null ? x.t.lines[x.line] : null
  return x && line?.vi ? { ref, zh: line.zh, pinyin: line.pinyin, vi: line.vi, ...(line.viSource ? { viSource: line.viSource } : {}), speaker: line.speaker, source: `GTC-HSK${x.book} bài ${x.lesson}` } : null
}

export function resolveDialogue(ref: string): SurvivalDialogue | null {
  const x = textOf(ref)
  if (!x || x.line !== null) return null
  const lines = x.t.lines.map((_, i) => resolveLine(`${ref}-${i}`))
  if (lines.some((l) => !l)) return null
  return {
    ref,
    book: x.book,
    lesson: x.lesson,
    text: x.t.n,
    title: `${x.t.sceneVi ?? `Bài khóa ${x.t.n}`}`,
    lines: lines as SurvivalLine[],
    source: `GTC-HSK${x.book} bài ${x.lesson}, bài khóa ${x.t.n}`,
  }
}

export const findSituation = (id: string | null) => SURVIVAL_SITUATIONS.find((s) => s.id === id) ?? null
export const situationLines = (s: SurvivalSituation) => s.phrases.map(resolveLine).filter((l): l is SurvivalLine => !!l)
export const situationDialogues = (s: SurvivalSituation) => s.dialogues.map(resolveDialogue).filter((d): d is SurvivalDialogue => !!d)
