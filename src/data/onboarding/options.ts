import type { Accent } from '@/types/common'

/**
 * Onboarding answer options (docs/02_FEATURE_SPEC.md §A).
 * Ids are stored in localStorage — never rename an id; add new ones instead.
 */
export const LEARNING_GOAL_IDS = ['travel', 'study', 'work', 'culture', 'personal'] as const
export type LearningGoalId = (typeof LEARNING_GOAL_IDS)[number]

export const LEVEL_IDS = ['new', 'some-pinyin', 'studied-before'] as const
export type LevelId = (typeof LEVEL_IDS)[number]

export const DAILY_STUDY_TIME_OPTIONS = [5, 10, 15] as const
export type DailyStudyTime = (typeof DAILY_STUDY_TIME_OPTIONS)[number]

export type LearningGoalIcon = 'plane' | 'graduation' | 'briefcase' | 'landmark' | 'heart'
export type LevelIcon = 'seed' | 'sprout' | 'flower'

export interface LearningGoalOption {
  id: LearningGoalId
  label: string
  description: string
  icon: LearningGoalIcon
  accent: Accent
}

export const learningGoalOptions: LearningGoalOption[] = [
  { id: 'travel', label: 'Du lịch', description: 'Hỏi đường, gọi món, mua sắm khi đi Trung Quốc.', icon: 'plane', accent: 'sky' },
  { id: 'study', label: 'Học tập', description: 'Học ở trường, du học hoặc chuẩn bị học lên cao.', icon: 'graduation', accent: 'lilac' },
  { id: 'work', label: 'Công việc', description: 'Giao tiếp với đối tác, đồng nghiệp nói tiếng Trung.', icon: 'briefcase', accent: 'mint' },
  { id: 'culture', label: 'Văn hoá & giải trí', description: 'Xem phim, nghe nhạc, đọc truyện và tìm hiểu văn hoá.', icon: 'landmark', accent: 'butter' },
  { id: 'personal', label: 'Sở thích cá nhân', description: 'Đơn giản là muốn học một ngôn ngữ mới.', icon: 'heart', accent: 'blossom' },
]

export interface LevelOption {
  id: LevelId
  label: string
  description: string
  icon: LevelIcon
  accent: Accent
}

export const levelOptions: LevelOption[] = [
  { id: 'new', label: 'Tôi hoàn toàn mới', description: 'Chưa biết Pinyin hay chữ Hán nào cả.', icon: 'seed', accent: 'mint' },
  { id: 'some-pinyin', label: 'Tôi biết một chút Pinyin', description: 'Đã làm quen với Pinyin hoặc vài câu chào hỏi.', icon: 'sprout', accent: 'sky' },
  { id: 'studied-before', label: 'Tôi đã từng học tiếng Trung', description: 'Đã học một thời gian và muốn ôn lại, học tiếp.', icon: 'flower', accent: 'blossom' },
]

export const dailyStudyTimeLabels: Record<DailyStudyTime, { label: string; description: string }> = {
  5: { label: 'Nhẹ nhàng', description: 'Một chút mỗi ngày, vừa đủ để giữ nhịp.' },
  10: { label: 'Vừa phải', description: 'Cân bằng — phù hợp với hầu hết mọi người.' },
  15: { label: 'Chăm chỉ', description: 'Dành nhiều thời gian hơn để tiến nhanh.' },
}

export function goalLabel(id: LearningGoalId): string {
  return learningGoalOptions.find((o) => o.id === id)?.label ?? id
}

export function levelLabel(id: LevelId): string {
  return levelOptions.find((o) => o.id === id)?.label ?? id
}

/** What Tiểu Ái says on each onboarding screen. */
export const onboardingMascotLines = {
  welcome: 'Xin chào! Mình là Tiểu Ái. Cùng thiết lập hành trình học của bạn trong chưa đầy một phút nhé!',
  goals: 'Bạn học tiếng Trung để làm gì? Chọn bao nhiêu cũng được!',
  goalsChosen: (count: number) => `Tuyệt quá! ${count} mục tiêu — mình sẽ nhớ kỹ.`,
  level: 'Mới bắt đầu cũng không sao — ai cũng từng như vậy!',
  daily: 'Đều đặn quan trọng hơn học thật nhiều. Mình sẽ không bao giờ trách bạn đâu!',
  done: 'Xong rồi! Hạt giống của bạn sắp nở hoa 🌸',
} as const

/**
 * Honest starting-point suggestion. Only Stage 0 has a unit list today and there is no placement
 * quiz yet, so everyone starts at Stage 0; returning learners are told they can move quickly.
 */
export function startingPointNote(level: LevelId | null): string {
  switch (level) {
    case 'some-pinyin':
      return 'Bạn có thể lướt nhanh phần Pinyin đã biết và tập trung vào thanh điệu, số đếm.'
    case 'studied-before':
      return 'Bạn có thể ôn nhanh phần nền tảng. Bài kiểm tra xếp lớp sẽ ra mắt sau để gợi ý điểm bắt đầu phù hợp hơn.'
    case 'new':
      return 'Bạn sẽ bắt đầu từ những điều cơ bản nhất: Pinyin và chữ Hán khác nhau thế nào.'
    default:
      return 'Phần nền tảng luôn mở — bạn có thể bắt đầu từ đầu hoặc xem nhanh tuỳ ý.'
  }
}
