import { BookA, BookOpenText, Ear, Hash, Languages, Library, MessageCircle, Mic, PenLine, Puzzle, Spline, type LucideIcon } from 'lucide-react'
import type { LearnModuleIcon } from '@/data/learn/modules'

export const moduleIcons: Record<LearnModuleIcon, LucideIcon> = {
  pinyin: Languages,
  tones: Spline,
  numbers: Hash,
  hanzi: BookA,
  survival: MessageCircle,
  listening: Ear,
  speaking: Mic,
  reading: BookOpenText,
  writing: PenLine,
  grammar: Puzzle,
  vocabulary: Library,
}
