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

/**
 * Smoother Vietnamese for this module only (reviewed by hand): the sources' translations are often word-for-word,
 * keep a speaker's pronoun from a picture, or leave 块/斤 unexplained. The Chinese and Pinyin are never changed,
 * and the source's own translation stays available as `viSource`.
 */
export const SMOOTH_VI: Record<string, string> = {
  'hsk1:1-1-0': 'Xin chào!',
  'hsk1:1-1-1': 'Xin chào!',
  'hsk1:1-2-0': 'Chào ông ạ!',
  'hsk1:1-2-1': 'Chào các anh chị!',
  'onbu:onbu-235': 'Lâu lắm không gặp! Dạo này bạn thế nào?',
  'onbu:onbu-202': 'Chào mừng các bạn đến nhà tôi.',
  'hsk2:15-4-0': 'Trời âm u rồi, anh về đây.',
  'hsk2:15-4-1': 'Vâng. Sắp mưa rồi, anh đi đường cẩn thận nhé.',
  'hsk2:15-4-3': 'Vâng. Tạm biệt anh.',
  'hsk1:2-2-0': 'Cảm ơn bạn!',
  'hsk2:4-1-3': 'Cảm ơn bạn nhiều lắm!',
  'onbu:onbu-1589': 'Cảm ơn bạn đã đến đón tôi.',
  'onbu:onbu-1746': 'Xin lỗi, để bạn đợi lâu rồi.',
  'hsk2:9-1-1': 'Anh gọi nhầm số rồi, ở đây không có ai tên Trương Hoan cả.',
  'hsk1:3-1-0': 'Bạn tên là gì?',
  'hsk1:3-3-1': 'Không, mình không phải người Trung Quốc, mình là người Mỹ.',
  'hsk1:5-1-0': 'Nhà bạn có mấy người?',
  'hsk1:15-3-0': 'Rất vui được làm quen với cô, cô Lý!',
  'hsk1:15-3-1': 'Tôi cũng rất vui được làm quen với anh!',
  'hsk1:15-3-2': 'Nghe ông Trương nói cô đi máy bay đến Bắc Kinh, phải không?',
  'hsk1:15-3-3': 'Vâng, đúng vậy.',
  'class:1-0': 'Bắt đầu giờ học!',
  'class:1-1': 'Hết giờ học!',
  'class:2-0': 'Mở sách ra.',
  'class:2-2': 'Đọc lại một lần nữa.',
  'class:2-4': 'Có câu hỏi gì không?',
  'hsk1:6-1-0': 'Em có biết nói tiếng Trung không?',
  'hsk1:6-1-1': 'Em biết nói tiếng Trung.',
  'hsk1:6-1-2': 'Mẹ em có biết nói tiếng Trung không?',
  'hsk1:6-1-3': 'Mẹ em không biết.',
  'hsk1:6-3-1': 'Tôi biết viết.',
  'hsk1:6-3-2': 'Chữ này viết thế nào?',
  'hsk1:6-3-3': 'Xin lỗi, chữ này tôi biết đọc nhưng không biết viết.',
  'onbu:onbu-2463': 'Xin lỗi, tôi đọc không hiểu tiếng Trung.',
  'hsk2:9-4-0': 'Bài thi hôm qua thế nào? Phần nghe bạn có hiểu hết không?',
  'hsk2:9-4-1': 'Mình nghe hiểu hết.',
  'hsk2:9-4-2': 'Thế bạn có làm hết bài không?',
  'hsk2:9-4-3': 'Nhiều câu quá, mình chưa làm xong.',
  'onbu:onbu-285': 'Xin hỏi, đến ngân hàng đi đường nào?',
  'hsk2:13-4-0': 'Xin hỏi, khách sạn Tân Kinh có xa đây không?',
  'hsk2:13-4-1': 'Không xa đâu, đi bộ 20 phút là tới.',
  'hsk2:13-4-2': 'Anh chỉ giúp tôi đường đi được không?',
  'hsk2:13-4-3': 'Từ đây cứ đi thẳng, đến giao lộ phía trước thì rẽ phải.',
  'onbu:onbu-1370': 'Chỗ bạn ở có xa đây không?',
  'onbu:onbu-1358': 'Từ đây đi về phía kia.',
  'onbu:onbu-1409': 'Tôi đổi xe ở đâu?',
  'onbu:onbu-392': 'Bạn đi tàu hỏa hay đi máy bay?',
  'onbu:onbu-393': 'Tôi đi máy bay.',
  'hsk2:7-3-0': 'Nhà chị có xa công ty không?',
  'hsk2:7-3-1': 'Xa lắm, đi xe buýt mất hơn một tiếng đấy!',
  'hsk2:7-3-3': 'Lái xe cũng chẳng nhanh hơn, đường đông xe quá!',
  'hsk1:15-2-3': 'Ông ấy lái xe đến cùng bạn.',
  'hsk2:7-2-0': 'Giờ anh đang ở đâu?',
  'hsk2:7-2-2': 'Em xuống máy bay rồi. Bao lâu nữa anh tới đây?',
  'hsk2:7-2-3': 'Hai mươi phút nữa là tới.',
  'hsk1:8-3-1': '28 tệ.',
  'hsk1:8-3-2': 'Còn cái ly kia bao nhiêu?',
  'hsk1:8-3-3': 'Cái ly kia 18 tệ.',
  'hsk2:11-3-0': 'Dưa hấu hôm nay bán bao nhiêu?',
  'hsk2:11-3-1': 'Ba tệ rưỡi một cân (1 cân Trung Quốc = nửa ký).',
  'hsk2:11-3-3': 'Vâng, táo cũng rẻ hơn hôm qua một chút. Ông mua ít đi ạ.',
  'onbu:onbu-1834': 'Cái này không đắt bằng cái kia.',
  'hsk2:5-2-1': 'Màu thì tạm được, chỉ hơi rộng.',
  'hsk2:5-2-3': 'Chiếc này được đấy, mua chiếc này đi.',
  'onbu:onbu-1403': 'Tôi muốn mua hai vé.',
  'onbu:onbu-91': 'Tôi trả lại bạn 5 tệ.',
  'hsk2:14-4-1': 'Mua một lần rồi, đồ ở đây cũng được, chỉ là không rẻ.',
  'hsk2:14-4-3': 'Hai trăm tệ cũng được mà, thích thì mua đi.',
  'onbu:onbu-238': 'Bạn muốn uống cà phê hay trà?',
  'hsk2:6-2-3': 'Cho tôi ít mì đi.',
  'onbu:onbu-2323': 'Nhiều món quá, một mình tôi ăn không hết.',
  'hsk1:8-1-2': 'Cô muốn ăn gì?',
  'hsk2:6-2-1': 'Tuần này ngày nào cũng ăn thịt cừu, tôi không muốn ăn nữa.',
  'hsk2:12-2-1': 'Không ít đâu, hôm nay tôi ăn ngon lắm, cảm ơn chị nhiều.',
  'hsk2:12-2-3': 'Thường thôi, vợ tôi nấu ngon hơn tôi.',
  'hsk2:5-1-0': 'Tối nay mình đi ăn nhà hàng nhé, được không em?',
  'hsk2:5-1-3': 'Nấu món cá anh thích nhé.',
  'hsk1:11-1-0': 'Bây giờ là mấy giờ?',
  'hsk1:11-1-1': 'Bây giờ là 10 giờ 10 phút.',
  'hsk1:11-1-2': 'Mấy giờ ăn trưa?',
  'hsk1:11-1-3': '12 giờ ăn.',
  'hsk1:11-2-0': 'Khi nào bố về nhà?',
  'hsk1:7-1-1': 'Hôm nay ngày 1 tháng 9.',
  'hsk1:7-1-3': 'Thứ Tư.',
  'hsk2:8-3-0': 'Anh phục vụ ơi, cửa phòng tôi không mở được.',
  'hsk2:8-3-3': 'Vâng, tôi sẽ cho người đến xem.',
  'hsk1:10-3-1': 'Chưa có.',
  'hsk1:10-3-2': 'Tôi ngồi đây được không?',
  'hsk1:10-3-3': 'Mời ngồi.',
  'hsk1:12-3-0': 'Anh thấy trong người thế nào?',
  'hsk1:12-3-2': 'Anh nên ăn nhiều trái cây, uống nhiều nước.',
  'onbu:onbu-780': 'Tôi đi bệnh viện rồi.',
  'hsk2:2-2-1': 'Uống rồi. Giờ đỡ nhiều rồi.',
  'hsk2:2-2-3': 'Bác sĩ nói tuần sau.',
}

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

export function resolveLine(ref: string): SurvivalLine | null {
  const l = sourceLine(ref)
  const smooth = l ? SMOOTH_VI[ref] : undefined
  return l && smooth && smooth !== l.vi ? { ...l, vi: smooth, viSource: l.vi } : l
}

/** One sentence exactly as its source gives it; null when the reference does not exist (caught by tests). */
export function sourceLine(ref: string): SurvivalLine | null {
  if (ref.startsWith('onbu:')) {
    const id = ref.slice(5)
    const l = findLine(id) ?? findPhrase(id)
    return l ? { ref, zh: l.zh, pinyin: l.pinyin, vi: l.vi, speaker: null, source: `3000 câu giao tiếp, tr.${l.page}` } : null
  }
  if (ref.startsWith('class:')) {
    const [lesson, i] = ref.slice(6).split('-').map(Number)
    const s = textbookLesson(lesson!, 1)?.sections.find((x) => x.kind === 'classroom')
    const item = s?.items[i!]
    return item && item.pinyin && item.vi ? { ref, zh: item.zh, pinyin: item.pinyin, vi: item.vi, speaker: null, source: `GTC-HSK1 bài ${lesson} · 课堂用语` } : null
  }
  const x = textOf(ref)
  const line = x && x.line !== null ? x.t.lines[x.line] : null
  return x && line?.vi ? { ref, zh: line.zh, pinyin: line.pinyin, vi: line.vi, speaker: line.speaker, source: `GTC-HSK${x.book} bài ${x.lesson}` } : null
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
