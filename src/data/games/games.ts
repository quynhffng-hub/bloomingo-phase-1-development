import type { Accent, FeatureStatus } from '@/types/common'

export type GameSkill = 'pronunciation' | 'characters' | 'grammar' | 'numbers' | 'conversation' | 'reading'

export const gameSkillLabels: Record<GameSkill, string> = {
  pronunciation: 'Phát âm',
  characters: 'Chữ Hán',
  grammar: 'Ngữ pháp',
  numbers: 'Số đếm',
  conversation: 'Hội thoại',
  reading: 'Đọc hiểu',
}

export interface GameDefinition {
  id: string
  name: string
  objective: string
  mechanic: string
  skills: GameSkill[]
  durationLabel: string
  accent: Accent
  emoji: string
  status: FeatureStatus
  plannedFor: string
  /** Learn modules whose content the game uses (shown as "Trò chơi liên quan"). */
  relatedModuleIds: string[]
}

/** Games from docs/04_GAMES_AND_REWARDS.md — all playable with verified data (features/games/gameData.ts). */
export const games: GameDefinition[] = [
  {
    id: 'tone-garden',
    name: 'Tone Garden',
    objective: 'Phân biệt các thanh điệu tiếng Phổ thông.',
    mechanic: 'Nghe (giọng của thiết bị) hoặc đọc âm tiết không dấu, rồi chọn đúng thanh điệu; mỗi câu đúng làm nở một bông hoa.',
    skills: ['pronunciation'],
    durationLabel: '1–3 phút',
    accent: 'blossom',
    emoji: '🌷',
    status: 'available',
    plannedFor: 'Đã có',
    relatedModuleIds: ['pinyin', 'tones'],
  },
  {
    id: 'character-match',
    name: 'Character Match',
    objective: 'Kết nối chữ Hán, Pinyin và nghĩa.',
    mechanic: 'Ghép 6 cặp chữ Hán – nghĩa hoặc chữ Hán – Pinyin, lấy từ các mục bạn đã nhớ trong thư viện từ vựng.',
    skills: ['characters'],
    durationLabel: '1–3 phút',
    accent: 'mint',
    emoji: '🀄',
    status: 'available',
    plannedFor: 'Đã có',
    relatedModuleIds: ['hanzi', 'vocabulary'],
  },
  {
    id: 'sentence-builder',
    name: 'Sentence Builder',
    objective: 'Hiểu trật tự từ và ngữ pháp.',
    mechanic: 'Sắp xếp thẻ từ thành câu đúng: câu đã học trong bài hoặc câu giao tiếp hằng ngày theo 10 chủ đề; kèm Pinyin, bản dịch và mẫu câu khi tài liệu có.',
    skills: ['grammar'],
    durationLabel: '1–3 phút',
    accent: 'lilac',
    emoji: '🧩',
    status: 'available',
    plannedFor: 'Đã có',
    relatedModuleIds: ['vocabulary', 'numbers'],
  },
  {
    id: 'number-dash',
    name: 'Number Dash',
    objective: 'Nhận diện số khi nghe và khi đọc.',
    mechanic: '10 số từ 0–99: số → chữ Hán, chữ Hán → số, hoặc nghe → số; tính thời gian hoàn thành.',
    skills: ['numbers'],
    durationLabel: '1–2 phút',
    accent: 'butter',
    emoji: '🔢',
    status: 'available',
    plannedFor: 'Đã có',
    relatedModuleIds: ['numbers'],
  },
  {
    id: 'pinyin-lab',
    name: 'Pinyin Lab',
    objective: 'Nhận diện thanh mẫu, vận mẫu và âm tiết.',
    mechanic: 'Ghép thanh mẫu + vận mẫu thành âm tiết của chữ đã học — chỉ dùng tổ hợp có trong tài liệu.',
    skills: ['pronunciation'],
    durationLabel: '1–3 phút',
    accent: 'sky',
    emoji: '🧪',
    status: 'available',
    plannedFor: 'Đã có',
    relatedModuleIds: ['pinyin'],
  },
  {
    id: 'detective-bloom',
    name: 'Detective Bloom',
    objective: 'Đọc manh mối và dùng từ vựng trong ngữ cảnh.',
    mechanic: 'Giải đố tìm chữ: đọc manh mối (bộ thủ, nghĩa, Pinyin) để tìm chữ bị thất lạc; càng ít manh mối càng nhiều điểm.',
    skills: ['reading'],
    durationLabel: '2–3 phút',
    accent: 'lilac',
    emoji: '🔍',
    status: 'available',
    plannedFor: 'Đã có',
    relatedModuleIds: ['hanzi'],
  },
  {
    id: 'dialogue-cafe',
    name: 'Dialogue Café',
    objective: 'Luyện các câu giao tiếp thực tế.',
    mechanic: 'Câu giao tiếp hằng ngày theo 10 chủ đề và 3 cấp độ: chọn câu đúng nghĩa, nghe và chọn nghĩa, điền từ, hội thoại tình huống, ghép câu.',
    skills: ['conversation'],
    durationLabel: '1–3 phút',
    accent: 'blossom',
    emoji: '☕',
    status: 'available',
    plannedFor: 'Đã có',
    relatedModuleIds: ['vocabulary', 'numbers'],
  },
]
