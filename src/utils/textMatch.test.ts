import { describe, expect, it } from 'vitest'
import { alignMatches, numberToHan, pinyinLetters, scoreDictation, scoreHan, scoreLabel } from './textMatch'

describe('textMatch', () => {
  it('aligns in order', () => {
    expect(alignMatches([...'你好吗'], [...'你吗'])).toEqual([true, false, true])
    expect(alignMatches([...'abc'], [])).toEqual([false, false, false])
  })
  it('reads numbers', () => {
    expect(numberToHan('12')).toBe('十二')
    expect(numberToHan('105')).toBe('一百零五')
    expect(numberToHan('2008')).toBe('二千零八')
    expect(numberToHan('30')).toBe('三十')
    expect(numberToHan('007')).toBe('零零七')
  })
  it('scores recognised speech against the sentence, ignoring punctuation and digits written as numerals', () => {
    expect(scoreHan('你好！', ['你好'])).toMatchObject({ score: 100 })
    expect(scoreHan('我今年二十岁。', ['我今年20岁'])).toMatchObject({ score: 100 })
    expect(scoreHan('二零零八年', ['2008年']).score).toBe(100)
    const half = scoreHan('你好吗', ['你吗'])
    expect(half.score).toBe(67)
    expect(half.marks.map((m) => m.ok)).toEqual([true, false, true])
    // The best alternative wins; extra words lower the score.
    expect(scoreHan('谢谢', ['写写', '谢谢']).heard).toBe('谢谢')
    expect(scoreHan('谢谢', ['谢谢你们']).score).toBe(50)
    expect(scoreHan('谢谢', []).score).toBe(0)
  })
  it('scores dictation typed as characters or toneless Pinyin', () => {
    expect(scoreDictation('你好吗？', 'Nǐ hǎo ma?', '你好吗')).toEqual({ score: 100, mode: 'han' })
    expect(scoreDictation('你好吗？', 'Nǐ hǎo ma?', 'ni hao ma')).toEqual({ score: 100, mode: 'pinyin' })
    expect(scoreDictation('女', 'nǚ', 'nv').score).toBe(100)
    expect(pinyinLetters('Lǜ sè')).toEqual(['l', 'u', 's', 'e'])
    expect(scoreDictation('你好', 'nǐ hǎo', ' ')).toEqual({ score: 0, mode: 'empty' })
    expect(scoreDictation('你好', 'nǐ hǎo', 'ni').score).toBeLessThan(50)
  })
  it('labels scores', () => {
    expect([95, 75, 50, 10].map(scoreLabel)).toEqual(['Rất tốt', 'Khá tốt', 'Cần luyện thêm', 'Chưa đúng, thử lại'])
  })
})
