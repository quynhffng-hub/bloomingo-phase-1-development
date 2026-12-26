import type { Question } from '@/features/lessons/quiz'
import { canSpeak } from '@/services/audio/speech'

/** Drops listening questions the device cannot play (no Chinese voice and no audio file). */
export const playable = (qs: Question[]) => qs.filter((q) => !q.audio || canSpeak(q.audio))
