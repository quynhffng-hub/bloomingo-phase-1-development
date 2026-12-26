import { describe, expect, it } from 'vitest'
import { hanziData } from '@/data/content/foundations'
import { buildQuiz, createRng } from '@/features/lessons/quiz'
import { resolveCards } from '@/features/lessons/content'
import { createEmptyProgress, recordPracticeSession } from '@/services/progress/progress'
import { beginnerCharacters, characters, findCharacter, RADICAL_CHARACTERS } from './characters'
import { strokeCountOf } from './strokeOrder'

describe('character catalogue (index over verified data only)', () => {
  it('every entry has Hanzi, Pinyin, a tone and at least one Vietnamese meaning', () => {
    expect(characters.length).toBeGreaterThan(100)
    for (const c of characters) {
      expect([...c.hanzi]).toHaveLength(1)
      expect(c.pinyin).toMatch(/\S/)
      expect(c.tone).toBeGreaterThanOrEqual(0)
      expect(c.tone).toBeLessThanOrEqual(4)
      expect(c.meanings.length).toBeGreaterThan(0)
    }
    expect(beginnerCharacters.every((c) => c.level === 'beginner')).toBe(true)
  })

  it('takes radical-character meanings from the radical cards and links HSK1 words', () => {
    expect(findCharacter('人')).toMatchObject({ pinyin: 'rén', tone: 2, meanings: ['người'] })
    expect(findCharacter('手')?.meanings).toContain('bàn tay')
    expect(findCharacter('手')?.words.map((w) => w.hanzi)).toContain('手机')
    for (const h of RADICAL_CHARACTERS) expect(findCharacter(h), h).toBeDefined()
  })

  it('never indexes a flagged radical (艹 has an open flag)', () => {
    expect(findCharacter('艹')).toBeUndefined()
  })
})

describe('confusable sets', () => {
  it('each example contains its own radical side only (no example in two groups of a set)', () => {
    for (const set of hanziData.confusableSets) {
      const all = set.items.flatMap((i) => i.examples.map((e) => e.hanzi))
      expect(new Set(all).size, set.id).toBe(all.length)
      for (const item of set.items) expect(item.examples.length, `${set.id} ${item.label}`).toBeGreaterThan(0)
    }
    const bing = hanziData.confusableSets.find((s) => s.id === 'bing-shui')!
    expect(bing.items.flatMap((i) => i.examples.map((e) => e.hanzi))).not.toContain('冰')
  })

  it('confusable quiz answers match the set item that lists the example', () => {
    const qs = buildQuiz({ type: 'quiz', generator: 'confusable', count: 50 }, createRng(3))
    expect(qs.length).toBeGreaterThan(10)
    for (const q of qs) {
      const set = hanziData.confusableSets.find((s) => q.id.startsWith(`cf-${s.id}-`))!
      const item = set.items.find((i) => i.examples.some((e) => e.hanzi === q.promptZh))!
      expect(q.options[q.answerIndex]).toBe(item.label)
      expect(new Set(q.options).size).toBe(q.options.length)
    }
  })

  it('recognition quizzes use catalogue meanings with unique options', () => {
    for (const generator of ['hanzi-meaning', 'meaning-hanzi'] as const) {
      const qs = buildQuiz({ type: 'quiz', generator, count: 16 }, createRng(7))
      expect(qs).toHaveLength(16)
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(q.options.length)
        const c = findCharacter(generator === 'hanzi-meaning' ? q.promptZh! : q.options[q.answerIndex]!)!
        if (generator === 'hanzi-meaning') expect(q.options[q.answerIndex]).toBe(c.meanings[0])
        else expect(q.prompt).toContain(c.meanings[0])
      }
    }
  })

  it('lesson cards resolve for both new selectors', () => {
    expect(resolveCards({ kind: 'characters', set: 'radical-characters' })).toHaveLength(RADICAL_CHARACTERS.length)
    expect(resolveCards({ kind: 'confusables' })).toHaveLength(hanziData.confusableSets.length + 1)
  })
})

describe('stroke-count quiz', () => {
  it('uses dataset stroke counts as answers', () => {
    const qs = buildQuiz({ type: 'quiz', generator: 'stroke-count', count: 16 }, createRng(5))
    expect(qs.length).toBeGreaterThan(5)
    for (const q of qs) expect(q.options[q.answerIndex]).toBe(String(strokeCountOf(q.promptZh!)))
    expect(strokeCountOf('人')).toBe(2)
    expect(strokeCountOf('口')).toBe(3)
  })
})

describe('learned words from practice', () => {
  it('merges learned ids without duplicates and awards no XP', () => {
    let p = recordPracticeSession(createEmptyProgress(), 'hanzi', { correct: 2, total: 3 }, new Date(), ['hanzi:人', 'hanzi:口', 'hanzi:人'])
    p = recordPracticeSession(p, 'hanzi', { correct: 1, total: 1 }, new Date(), ['hanzi:口', 'hanzi:女'])
    expect(p.learnedWordIds).toEqual(['hanzi:人', 'hanzi:口', 'hanzi:女'])
    expect(p.xp).toBe(0)
    expect(p.practice.hanzi?.sessions).toBe(2)
  })
})
