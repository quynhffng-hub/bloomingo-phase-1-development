import { situationDialogues, situationLines, SURVIVAL_SITUATIONS, type SurvivalLine, type SurvivalSituation } from '@/data/content/survival'
import { lineBuilders, type Line } from '@/features/lessons/dialogueQuiz'
import { shuffle } from '@/features/lessons/quizCore'
import type { PracticeOption } from '@/features/practice/PracticeRun'

/** Every sentence the situation teaches: its key sentences, then its dialogue lines (no duplicates). */
export function situationSentences(s: SurvivalSituation): SurvivalLine[] {
  const all = [...situationLines(s), ...situationDialogues(s).flatMap((d) => d.lines)]
  return [...new Map(all.map((l) => [l.zh, l])).values()]
}
/** Distractors: the situation's own sentences, topped up with the other situations when short. */
function pool(s: SurvivalSituation): Line[] {
  const own = situationSentences(s)
  if (own.length >= 12) return own
  return [...own, ...SURVIVAL_SITUATIONS.filter((x) => x.id !== s.id).flatMap(situationSentences)]
}
/** Speaker-change pairs of the situation's dialogues (question → the other person's reply). */
export const situationPairs = (s: SurvivalSituation) =>
  situationDialogues(s).flatMap((d) =>
    d.lines
      .slice(0, -1)
      .map((a, i) => ({ a, b: d.lines[i + 1]! }))
      .filter(({ a, b }) => a.speaker !== null && b.speaker !== null && a.speaker !== b.speaker)
      .map(({ a, b }) => ({ a, b, aLabel: a.speaker ?? undefined, bLabel: b.speaker ?? undefined })),
  )

/** Practice modes for one situation; every question is built from its own sourced sentences. */
export function survivalPractice(s: SurvivalSituation): PracticeOption[] {
  const b = lineBuilders({
    prefix: `sv-${s.id}-`,
    lines: () => situationSentences(s),
    pool: () => pool(s),
    pairs: () => situationPairs(s),
    replyPrompt: 'Người kia nói câu này. Bạn đáp thế nào?',
  })
  const step = { type: 'quiz' as const, generator: 'dialogue-meaning' as const, count: 8 }
  const take = (n: number) => (qs: ReturnType<typeof b.meaning>, rng: () => number) => shuffle(qs, rng).slice(0, n)
  return [
    { id: 'meaning', title: 'Hiểu nghĩa câu', body: 'Đọc câu tiếng Trung, chọn nghĩa đúng (8 câu).', build: (rng) => take(8)(b.meaning(step, rng), rng) },
    { id: 'say', title: 'Nói thế nào?', body: 'Đọc nghĩa tiếng Việt, chọn câu tiếng Trung đúng (8 câu).', build: (rng) => take(8)(b.sentence(step, rng), rng) },
    { id: 'listen', title: 'Nghe và chọn câu', body: 'Nghe một câu, chọn câu bạn nghe được (8 câu).', needsAudio: true, build: (rng) => take(8)(b.listen(step, rng), rng) },
    { id: 'reply', title: 'Chọn câu đáp', body: 'Đọc lời người kia trong hội thoại, chọn câu đáp phù hợp (tối đa 6 câu).', build: (rng) => take(6)(b.reply(step, rng), rng) },
  ]
}
