export type MascotMood = 'happy' | 'cheer' | 'sleepy' | 'love'

export interface MascotReaction {
  mood: MascotMood
  message: string
}

/** Tiểu Ái — Bloomingo's original flower-cat companion. Purely cosmetic interactions in phase 1. */
export const tieuAi = {
  name: 'Tiểu Ái',
  species: 'Mèo hoa',
  bio: 'Một chú mèo nhỏ sinh ra từ nụ hoa anh đào trong khu vườn Bloomingo. Tiểu Ái thích nghe tiếng chuông gió, uống trà hoa và cổ vũ bạn mỗi khi bạn học.',
  traits: ['Hay cổ vũ', 'Kiên nhẫn', 'Tò mò', 'Không bao giờ trách bạn'],
  promise: 'Tiểu Ái không buồn hay giận khi bạn nghỉ học một hôm — tiến độ của bạn luôn được giữ nguyên.',
}

export const greetingLines: string[] = [
  'Hôm nay mình cùng học chút xíu nhé!',
  'Mỗi ngày một chút, hạt giống sẽ nở hoa 🌸',
  'Mình ở đây cổ vũ bạn nè!',
]

export const petReactions: MascotReaction[] = [
  { mood: 'love', message: 'Hihi, nhột quá! Cảm ơn bạn nha 💕' },
  { mood: 'cheer', message: '加油 (jiāyóu) — Cố lên! Mình tin bạn làm được!' },
  { mood: 'happy', message: 'Được bạn vuốt ve, cánh hoa của mình nở thêm rồi nè 🌸' },
  { mood: 'cheer', message: 'Học từng bước nhỏ cũng là tiến bộ đó!' },
  { mood: 'sleepy', message: 'Ưm… mình vừa chợp mắt một chút. Chào bạn!' },
  { mood: 'happy', message: '你好 (nǐ hǎo) — Xin chào! Gặp bạn vui ghê!' },
]

/** Cycles through reactions deterministically so every tap gives visible feedback. */
export function nextReaction(index: number): MascotReaction {
  const reaction = petReactions[((index % petReactions.length) + petReactions.length) % petReactions.length]
  if (!reaction) throw new Error('petReactions must not be empty')
  return reaction
}
