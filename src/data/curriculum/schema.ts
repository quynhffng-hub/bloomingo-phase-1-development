import { z } from 'zod'

export const curriculumUnitSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  title: z.string().min(1),
  /** Optional Chinese term shown next to the title (simplified script). */
  termZh: z.string().optional(),
  termPinyin: z.string().optional(),
  description: z.string().min(1),
  /** Empty until real lesson content has been written and reviewed. */
  lessonIds: z.array(z.string()),
})

export const curriculumStageSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().nonnegative(),
  label: z.string().min(1),
  title: z.string().min(1),
  /** Approximate alignment only — never presented as official HSK certification. */
  approxLevel: z.string().optional(),
  goal: z.string().min(1),
  topics: z.array(z.string()),
  checkpoint: z.string().optional(),
  units: z.array(curriculumUnitSchema),
})

export type CurriculumUnit = z.infer<typeof curriculumUnitSchema>
export type CurriculumStage = z.infer<typeof curriculumStageSchema>
