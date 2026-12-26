import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { findPhrase, phrasePairsOfUnit, phrasesOfUnit, stage2Lines, stage2Meta, stage2Units } from '@/data/content/stage2Phrases'
import { curriculumStages } from '@/data/curriculum/stages'
import { findLesson } from '@/data/lessons/lessons'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import excluded from '../../../references/05-giao-tiep/chang2_loai_bo.json'
import { resolveCards } from './content'
import { buildQuiz, createRng } from './quiz'

const stage2 = curriculumStages.find((s) => s.id === 'stage-2')!

describe('Chặng 2 sentence data', () => {
  it('uses only checked HSK 1–2 sentences with Pinyin and a Vietnamese meaning; ids are unique', () => {
    expect(new Set(stage2Lines.map((l) => l.id)).size).toBe(stage2Lines.length)
    expect(new Set(stage2Lines.map((l) => l.zh)).size).toBe(stage2Lines.length)
    for (const l of stage2Lines) {
      expect(l.level).toBeLessThanOrEqual(2)
      expect(l.zh).toMatch(/\p{Script=Han}/u)
      expect(l.zh).not.toMatch(/[（()）]/)
      expect(l.pinyin.trim()).not.toBe('')
      expect(l.vi.trim()).not.toBe('')
    }
    expect(stage2Meta.pending).toMatch(/Giáo trình chuẩn HSK 2/)
  })
  it('leaves out rows whose translation is wrong, and pairs only rows printed one after the other', () => {
    const bad = excluded.filter((e) => !/không ghép/.test(e.issue)).map((e) => `onbu-${e.no}`)
    expect(bad.length).toBeGreaterThan(0)
    for (const id of bad) expect(findPhrase(id)).toBeNull()
    for (const u of stage2Units)
      for (const [a, b] of phrasePairsOfUnit(u.id)) {
        expect(b.no).toBe(a.no + 1)
        expect(a.zh).toMatch(/[？?]$/)
      }
    for (const e of excluded.filter((x) => /không ghép/.test(x.issue))) expect(findPhrase(`onbu-${e.no + 1}`)?.replyTo).toBeUndefined()
  })
  it('every HSK 2 word of a unit appears in its example sentence', () => {
    for (const u of stage2Units) for (const w of u.words) expect(findPhrase(w.example)!.zh, `${u.id} ${w.hanzi}`).toContain(w.hanzi)
  })
})

describe('Chặng 2 curriculum', () => {
  it('ends with 10 sentence units (s2-u16…u25), each with a sentence lesson and a listening/dialogue lesson', () => {
    const phraseUnits = stage2.units.slice(15)
    expect(phraseUnits.map((u) => u.id)).toEqual(stage2Units.map((u) => u.id))
    expect(phraseUnits.map((u) => u.id)).toEqual(Array.from({ length: 10 }, (_, i) => `s2-u${i + 16}`))
    for (const u of phraseUnits) {
      expect(u.lessonIds).toEqual([`${u.id}-l1`, `${u.id}-l2`])
      expect(phrasesOfUnit(u.id).length, u.id).toBeGreaterThanOrEqual(14)
    }
  })
  it('sentence cards show every sentence of the unit in book order; pair cards alternate A/B', () => {
    for (const u of stage2Units) {
      const shown = resolveCards({ kind: 'stage2Phrases', unit: u.id }).flatMap((c) => (c.kind === 'dialogue' ? c.lines.map((l) => l.hanzi) : []))
      expect(shown).toEqual(phrasesOfUnit(u.id).map((l) => l.zh))
      const pairs = resolveCards({ kind: 'stage2Dialogues', unit: u.id })
      if (phrasePairsOfUnit(u.id).length) expect(pairs[0]!.kind === 'dialogue' && pairs[0]!.lines.map((l) => l.speaker).join('')).toMatch(/^(AB)+$/)
      else expect(pairs).toEqual([])
    }
  })
  it('every Chặng 2 quiz answer is source data from the same unit, with unique options', () => {
    for (const u of stage2.units.slice(15))
      for (const id of u.lessonIds)
        for (const step of findLesson(id)!.steps) {
          if (step.type !== 'quiz') continue
          const qs = buildQuiz(step, createRng(3))
          expect(qs.length, `${id} ${step.generator}`).toBeGreaterThan(0)
          const lines = phrasesOfUnit(step.unit!)
          for (const q of qs) {
            expect(new Set(q.options).size).toBe(q.options.length)
            const answer = q.options[q.answerIndex]!
            if (step.generator === 'phrase-meaning') expect(lines.some((l) => l.zh === q.promptZh && l.vi === answer)).toBe(true)
            if (step.generator === 'phrase-pinyin') expect(lines.some((l) => l.zh === q.promptZh && l.pinyin === answer)).toBe(true)
            if (step.generator === 'phrase-sentence') expect(lines.some((l) => l.zh === answer && q.prompt.includes(l.vi))).toBe(true)
            if (step.generator === 'phrase-listen') expect(lines.some((l) => l.zh === answer && q.audio === answer)).toBe(true)
            if (step.generator === 'phrase-reply') expect(phrasePairsOfUnit(step.unit!).some(([a, b]) => a.zh === q.promptZh && b.zh === answer)).toBe(true)
          }
        }
  })
})

describe('Chặng 2 lesson player', () => {
  it('plays the dialogue lesson of unit s2-u25 to the end and records it', async () => {
    const user = userEvent.setup()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/bai-hoc/s2-u25-l2'] })} />
      </LearnerDataProvider>,
    )
    await user.click(await screen.findByRole('button', { name: 'Bắt đầu' }))
    const pairs = screen.getByRole('list', { name: /Hỏi – đáp · Câu có bổ ngữ/ })
    expect(within(pairs).getByText('她汉语说得怎么样？')).toBeInTheDocument()
    expect(screen.getByText(/Nguồn: 3000 câu giao tiếp tiếng Trung thường ngày, tr\./)).toBeInTheDocument()
    for (let guard = 0; guard < 60; guard++) {
      const quiz = screen.queryByRole('group')
      if (quiz) await user.click(within(quiz).getAllByRole('button')[0]!)
      const finish = screen.queryByRole('button', { name: /Hoàn thành/ })
      if (finish) {
        await user.click(finish)
        break
      }
      await user.click(screen.getByRole('button', { name: /Tiếp tục/ }))
    }
    const progress = JSON.parse(window.localStorage.getItem('bloomingo.progress.v1') ?? '{}')
    expect(progress.completedLessonIds).toContain('s2-u25-l2')
  }, 15_000)
})
