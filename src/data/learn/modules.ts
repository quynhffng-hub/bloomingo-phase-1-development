import type { Accent, FeatureStatus } from '@/types/common'

export type LearnModuleIcon = 'pinyin' | 'tones' | 'numbers' | 'hanzi' | 'survival' | 'listening' | 'speaking' | 'reading' | 'writing' | 'grammar' | 'vocabulary'

export interface LearnModule {
  id: string
  group: 'foundations' | 'skills'
  title: string
  termZh?: string
  summary: string
  /** What the module will cover — taken from docs/02_FEATURE_SPEC.md. */
  plannedContent: string[]
  icon: LearnModuleIcon
  accent: Accent
  status: FeatureStatus
  /** Planned release, from docs/06_TECHNICAL_SPEC.md and docs/01_PRODUCT_OVERVIEW.md. */
  plannedFor: string
  /** Curriculum units this module will teach (ids from data/curriculum). */
  relatedUnitIds: string[]
}

export const learnModules: LearnModule[] = [
  {
    id: 'pinyin',
    group: 'foundations',
    title: 'Pinyin Studio',
    termZh: '拼音',
    summary: 'Thanh mẫu, vận mẫu và thanh điệu — nền móng phát âm.',
    plannedContent: [
      'Thanh mẫu (声母) kèm gợi ý khẩu hình và âm tiết ví dụ',
      'Vận mẫu (韵母): đơn, kép và vận mẫu mũi',
      'Ghép âm tiết — chỉ những tổ hợp hợp lệ',
      'Bốn thanh điệu, thanh nhẹ và bài luyện nghe phân biệt',
    ],
    icon: 'pinyin',
    accent: 'blossom',
    status: 'available',
    plannedFor: 'Đã có (Cột mốc 3)',
    relatedUnitIds: ['s0-u2', 's0-u3', 's0-u4', 's0-u5'],
  },
  {
    id: 'tones',
    group: 'foundations',
    title: 'Thanh điệu',
    termZh: '声调',
    summary: 'Bốn thanh, thanh nhẹ và biến điệu — học riêng hai bài thanh điệu của Pinyin Studio.',
    plannedContent: [
      'Bốn thanh và thanh nhẹ: dấu thanh, đường nét cao độ, ví dụ 妈 麻 马 骂 吗',
      'Biến điệu: thanh 3 + thanh 3, 不 và 一',
      'Luyện thêm ở thẻ “Thanh điệu” của Pinyin Studio',
    ],
    icon: 'tones',
    accent: 'lilac',
    status: 'available',
    plannedFor: 'Đã có',
    relatedUnitIds: ['s0-u4', 's0-u5'],
  },
  {
    id: 'numbers',
    group: 'foundations',
    title: 'Số đếm',
    termZh: '数字',
    summary: 'Từ 0–10 đến hàng trăm, hàng nghìn và các tình huống thực tế.',
    plannedContent: [
      'Số 0–10, rồi quy tắc ghép số 11–99',
      'Nghe và nhận diện số',
      'Ngày tháng, tuổi, số điện thoại, giá tiền, giờ giấc',
      'Phân biệt 两 và 二 theo ngữ cảnh',
    ],
    icon: 'numbers',
    accent: 'butter',
    status: 'available',
    plannedFor: 'Đã có (Cột mốc 3)',
    relatedUnitIds: ['s0-u6', 's0-u7'],
  },
  {
    id: 'hanzi',
    group: 'foundations',
    title: 'Chữ Hán đầu tiên',
    termZh: '汉字',
    summary: 'Nét cơ bản, thứ tự nét, bộ thủ và những chữ đầu tiên.',
    plannedContent: [
      'Các nét cơ bản và hướng viết',
      'Minh hoạ thứ tự nét',
      'Bộ thủ / thành phần thân thiện cho người mới',
      'Chữ thông dụng kèm Pinyin, nghĩa và câu ví dụ',
    ],
    icon: 'hanzi',
    accent: 'mint',
    status: 'available',
    plannedFor: 'Đã có (Cột mốc 3)',
    relatedUnitIds: ['s0-u8', 's0-u9'],
  },
  {
    id: 'survival',
    group: 'foundations',
    title: 'Tiếng Trung sinh tồn',
    summary: '9 tình huống đời sống: chào hỏi, cảm ơn, xin lỗi, hỏi đường, mua sắm, gọi món, nhờ giúp đỡ… có hội thoại, luyện tập và chấm điểm khi nói.',
    plannedContent: [
      'Chào hỏi, giới thiệu bản thân, cảm ơn, xin lỗi',
      'Câu dùng trong lớp học, khi chưa hiểu',
      'Hỏi đường, mua sắm, gọi món, hỏi giờ, nhờ giúp đỡ',
      'Hội thoại ngắn có nghe và kiểm tra hiểu bài; nói và chấm điểm từng câu',
    ],
    icon: 'survival',
    accent: 'sky',
    status: 'available',
    plannedFor: 'Đã có (câu từ GTC HSK 1–2 và «3000 câu giao tiếp»)',
    relatedUnitIds: ['s0-u10'],
  },
  {
    id: 'vocabulary',
    group: 'skills',
    title: 'Thư viện từ vựng',
    summary: 'Tra cứu chữ, từ và cụm số có nguồn theo chữ Hán, Pinyin hoặc nghĩa; flashcard, luyện tập và ôn tập ngắt quãng.',
    plannedContent: ['Tìm kiếm và lọc theo loại (chữ đơn, từ, cụm số)', 'Flashcard và luyện tập trắc nghiệm', 'Ôn tập ngắt quãng các mục đã nhớ'],
    icon: 'vocabulary',
    accent: 'lilac',
    status: 'available',
    plannedFor: 'Đã có (Cột mốc 5)',
    relatedUnitIds: [],
  },
  {
    id: 'listening',
    group: 'skills',
    title: 'Nghe',
    summary: 'Nghe từ, câu và đoạn hội thoại của bài khóa HSK 1–4, nghe viết lại; tự chấm điểm.',
    plannedContent: ['Nghe chọn từ, chọn nghĩa, chọn câu', 'Nghe và xếp thứ tự câu', 'Nghe viết lại (chữ Hán hoặc Pinyin), tự chấm điểm', 'File nghe của sách HSK 4 kèm lời'],
    icon: 'listening',
    accent: 'sky',
    status: 'available',
    plannedFor: 'Đã có (bài khóa HSK 1–4)',
    relatedUnitIds: [],
  },
  {
    id: 'speaking',
    group: 'skills',
    title: 'Nói',
    summary: 'Nhại câu theo bài khóa HSK 1–4: nghe mẫu, ghi âm để nghe lại, chấm điểm tự động bằng nhận dạng giọng nói của trình duyệt.',
    plannedContent: ['Nghe mẫu từng câu của bài khóa', 'Ghi âm và nghe lại, so sánh với mẫu', 'Chấm điểm tự động theo số chữ máy nhận ra (Chrome, Edge, Safari)'],
    icon: 'speaking',
    accent: 'blossom',
    status: 'available',
    plannedFor: 'Đã có (nhại câu bài khóa HSK 1–4)',
    relatedUnitIds: [],
  },
  {
    id: 'reading',
    group: 'skills',
    title: 'Đọc',
    summary: 'Bài khóa HSK 1–2: bật/tắt Pinyin và bản dịch, nghe từng câu, luyện đọc hiểu.',
    plannedContent: ['Bài khóa Giáo trình chuẩn HSK 1 và HSK 2', 'Ẩn bản dịch để tự kiểm tra', 'Luyện hiểu nghĩa, chọn câu đáp, đọc đúng Pinyin', 'Đoạn văn phân cấp (chờ tài liệu nguồn)'],
    icon: 'reading',
    accent: 'mint',
    status: 'available',
    plannedFor: 'Đã có (bài khóa HSK 1–2)',
    relatedUnitIds: [],
  },
  {
    id: 'writing',
    group: 'skills',
    title: 'Viết',
    summary: 'Viết chữ trong từ mới của từng bài HSK 1–2, kiểm tra từng nét theo thứ tự viết.',
    plannedContent: ['Kiểm tra từng nét theo thứ tự viết', 'Tô chữ và tự đánh giá', 'Ẩn chữ mờ để nhớ lại chữ'],
    icon: 'writing',
    accent: 'butter',
    status: 'available',
    plannedFor: 'Đã có (chữ của bài HSK 1–2)',
    relatedUnitIds: [],
  },
  {
    id: 'grammar',
    group: 'skills',
    title: 'Ngữ pháp',
    summary: 'Tra cứu điểm ngữ pháp HSK 1–2: lời giải thích tiếng Việt, ví dụ và bảng của sách.',
    plannedContent: ['Giải thích mẫu câu bằng tiếng Việt', 'Ví dụ có Pinyin', 'Tìm theo chữ Hán hoặc tiếng Việt', 'Luyện tập trong bài «Chú thích và luyện tập»'],
    icon: 'grammar',
    accent: 'lilac',
    status: 'available',
    plannedFor: 'Đã có (chú thích HSK 1–2)',
    relatedUnitIds: [],
  },
]

export function findLearnModule(id: string | undefined): LearnModule | undefined {
  return learnModules.find((module) => module.id === id)
}
