import { z } from 'zod'
import { lessonIdsForUnit } from '@/data/lessons/lessons'
import { hsk1Textbook, hsk2Textbook, hsk3Textbook, hsk4Textbook } from '@/data/content/hsk1Textbook'
import { stage2Units } from '@/data/content/stage2Phrases'
import { curriculumStageSchema, type CurriculumStage } from './schema'

/**
 * Curriculum structure from docs/03_CURRICULUM.md.
 * Unit lessonIds are filled from data/lessons_stage0.json; units without source material stay empty.
 */
const rawStages: CurriculumStage[] = [
  {
    id: 'stage-0',
    order: 0,
    label: 'Chặng 0',
    title: 'Những bước đầu tiên',
    goal: 'Hiểu cách tiếng Phổ thông phát âm và cách hệ thống chữ viết vận hành.',
    topics: ['Pinyin', 'Thanh điệu', 'Số đếm', 'Nét chữ & bộ thủ', 'Chào hỏi'],
    checkpoint:
      'Nhận biết thanh mẫu/vận mẫu đã học, phân biệt các thanh điệu quen thuộc, nhận diện số đếm và đọc được một vài từ đã học.',
    units: [
      { id: 's0-u1', order: 1, title: 'Tiếng Phổ thông là gì?', description: 'Phân biệt âm thanh, Pinyin và chữ Hán.', lessonIds: [] },
      { id: 's0-u2', order: 2, title: 'Thanh mẫu Pinyin', termZh: '声母', termPinyin: 'shēngmǔ', description: 'Các phụ âm đầu, học theo từng nhóm nhỏ.', lessonIds: [] },
      { id: 's0-u3', order: 3, title: 'Vận mẫu Pinyin', termZh: '韵母', termPinyin: 'yùnmǔ', description: 'Vận mẫu đơn, kép và vận mẫu mũi.', lessonIds: [] },
      { id: 's0-u4', order: 4, title: 'Bốn thanh điệu và thanh nhẹ', termZh: '声调', termPinyin: 'shēngdiào', description: 'Nghe và nhìn đường nét của từng thanh.', lessonIds: [] },
      { id: 's0-u5', order: 5, title: 'Âm tiết thường gặp', description: 'Luyện nghe thanh điệu trên các âm tiết hợp lệ.', lessonIds: [] },
      { id: 's0-u6', order: 6, title: 'Số đếm 0–10', description: 'Chữ Hán, Pinyin và nghĩa tiếng Việt của các số cơ bản.', lessonIds: [] },
      { id: 's0-u7', order: 7, title: 'Số 11–99', description: 'Quy tắc ghép số và các mẫu số thường gặp.', lessonIds: [] },
      { id: 's0-u8', order: 8, title: 'Nét cơ bản và thứ tự nét', description: 'Các nét chữ cơ bản và hướng viết.', lessonIds: [] },
      { id: 's0-u9', order: 9, title: 'Chữ Hán đầu tiên và bộ thủ', termZh: '汉字', termPinyin: 'hànzì', description: 'Những chữ thông dụng đầu tiên và các bộ phận quen thuộc.', lessonIds: [] },
      { id: 's0-u10', order: 10, title: 'Chào hỏi và giới thiệu', description: 'Những câu giao tiếp đầu tiên trong đời sống.', lessonIds: [] },
    ],
  },
  {
    id: 'stage-1',
    order: 1,
    label: 'Chặng 1',
    title: 'Sơ cấp A',
    approxLevel: 'Nền tảng tương đương khoảng HSK 1',
    goal: 'Hiểu và sử dụng những từ rất quen thuộc và câu đơn giản.',
    topics: ['Thông tin cá nhân, gia đình', 'Ngày tháng, thời gian, tuổi', 'Đồ ăn, mua sắm, giá cả', 'Địa điểm và phương tiện', 'Câu hỏi và mẫu câu cơ bản'],
    checkpoint: 'Hiểu và đọc được các bài khóa của 15 bài Giáo trình chuẩn HSK 1, dùng đúng từ mới và các mẫu câu cơ bản.',
    // One unit per lesson of Giáo trình chuẩn HSK 1 (data/hsk1_textbook.json).
    units: hsk1Textbook.map((l) => ({
      id: `s1-u${l.lesson}`,
      order: l.lesson,
      title: l.titleVi,
      termZh: l.titleZh,
      termPinyin: l.titlePinyin,
      description: `Bài ${l.lesson} – Giáo trình chuẩn HSK 1${l.texts.some((t) => t.sceneVi) ? `: ${l.texts.map((t) => t.sceneVi).filter(Boolean).join(', ')}` : ''}.`,
      lessonIds: [],
    })),
  },
  {
    id: 'stage-2',
    order: 2,
    label: 'Chặng 2',
    title: 'Sơ cấp B',
    approxLevel: 'Nền tảng tương đương khoảng HSK 2',
    goal: 'Giao tiếp trong các tình huống thường ngày.',
    topics: ['Sinh hoạt, trường học, sở thích', 'Lời mời, kế hoạch, sở thích', 'So sánh và tần suất', 'Tin nhắn ngắn và hội thoại thực tế'],
    checkpoint: 'Hiểu và đọc được các bài khóa của 15 bài Giáo trình chuẩn HSK 2, dùng đúng từ mới, ngữ pháp và các mẫu câu giao tiếp hằng ngày.',
    // s2-u1…u15: one unit per lesson of Giáo trình chuẩn HSK 2 (data/hsk2_textbook.json).
    // s2-u16…u25: sentence practice from "3000 câu giao tiếp" (HSK 3.1 level ≤ 2), grouped by topic (data/stage2_phrases.json).
    units: [
      ...hsk2Textbook.map((l) => ({
        id: `s2-u${l.lesson}`,
        order: l.lesson,
        title: l.titleVi,
        termZh: l.titleZh,
        termPinyin: l.titlePinyin,
        description: `Bài ${l.lesson} – Giáo trình chuẩn HSK 2: ${[...new Set(l.texts.map((t) => t.sceneVi).filter(Boolean))].join(', ')}.`,
        lessonIds: [],
      })),
      ...stage2Units.map((u) => ({
        id: u.id,
        order: u.order,
        title: `Luyện câu: ${u.titleVi}`,
        description: `${u.description} Câu chọn từ sách 3000 câu giao tiếp.`,
        lessonIds: [],
      })),
    ],
  },
  {
    id: 'stage-3',
    order: 3,
    label: 'Chặng 3',
    title: 'Tiền trung cấp',
    approxLevel: 'Nền tảng tương đương khoảng HSK 3',
    goal: 'Mô tả trải nghiệm, kế hoạch và tình huống quen thuộc bằng câu có liên kết.',
    topics: ['Du lịch, học tập, công việc', 'Nêu lý do và giải thích lựa chọn', 'Bổ ngữ kết quả và xu hướng', 'Truyện ngắn phân cấp'],
    checkpoint: 'Hiểu và đọc được các bài khóa của 20 bài Giáo trình chuẩn HSK 3, dùng đúng từ mới và các điểm ngữ pháp của từng bài.',
    // s3-u1…u20: one unit per lesson of Giáo trình chuẩn HSK 3 (data/hsk3_textbook.json).
    units: hsk3Textbook.map((l) => ({
      id: `s3-u${l.lesson}`,
      order: l.lesson,
      title: l.titleVi,
      termZh: l.titleZh,
      termPinyin: l.titlePinyin,
      description: `Bài ${l.lesson} – Giáo trình chuẩn HSK 3: ${[...new Set(l.texts.map((t) => t.sceneVi).filter(Boolean))].join(', ')}.`,
      lessonIds: [],
    })),
  },
  {
    id: 'stage-4',
    order: 4,
    label: 'Chặng 4',
    title: 'Trung cấp',
    approxLevel: 'Nền tảng tương đương khoảng HSK 4',
    goal: 'Bày tỏ ý kiến, giải thích sự việc và theo kịp các cuộc hội thoại dài hơn.',
    topics: ['Giáo dục, công nghệ, xã hội', 'Liên từ phức', 'Câu chữ 把 và 被', 'Tóm tắt và thuyết trình ngắn'],
    checkpoint: 'Hiểu và đọc được các bài khóa của 10 bài Giáo trình chuẩn HSK 4 (Tập 1), dùng đúng từ mới và các điểm ngữ pháp của từng bài.',
    // s4-u1…u10: one unit per lesson of Giáo trình chuẩn HSK 4 Tập 1 (data/hsk4_textbook.json).
    units: hsk4Textbook.map((l) => ({
      id: `s4-u${l.lesson}`,
      order: l.lesson,
      title: l.titleVi,
      termZh: l.titleZh,
      termPinyin: l.titlePinyin,
      description: `Bài ${l.lesson} – Giáo trình chuẩn HSK 4 (Tập 1): ${l.texts.length} bài khóa có file nghe.`,
      lessonIds: [],
    })),
  },
  {
    id: 'stage-5',
    order: 5,
    label: 'Chặng 5',
    title: 'Trung cao cấp',
    approxLevel: 'Nền tảng tương đương khoảng HSK 5',
    goal: 'Xử lý nội dung học thuật, công việc và xã hội đa dạng hơn.',
    topics: ['Tin tức và thời sự', 'Văn phong trang trọng và thân mật', 'Thành ngữ trong ngữ cảnh', 'Viết dài và lập luận'],
    checkpoint: 'Trình bày giải thích có cấu trúc và hiểu nội dung dài, dày đặc hơn.',
    units: [],
  },
  {
    id: 'stage-6',
    order: 6,
    label: 'Chặng 6',
    title: 'Cao cấp',
    approxLevel: 'Nền tảng tương đương khoảng HSK 6 trở lên',
    goal: 'Hiểu nội dung nhiều sắc thái và giao tiếp linh hoạt, chính xác.',
    topics: ['Đọc và nghe nâng cao', 'Hàm ý và văn phong', 'Bài luận, báo cáo, thuyết trình', 'Lộ trình chuyên ngành'],
    checkpoint: 'Tổng hợp thông tin từ nhiều văn bản, bảo vệ quan điểm và giao tiếp chính xác.',
    units: [],
  },
]

/** Validated on load so malformed curriculum data fails loudly during development. */
export const curriculumStages: CurriculumStage[] = z
  .array(curriculumStageSchema)
  .parse(rawStages.map((stage) => ({ ...stage, units: stage.units.map((u) => ({ ...u, lessonIds: lessonIdsForUnit(u.id) })) })))
