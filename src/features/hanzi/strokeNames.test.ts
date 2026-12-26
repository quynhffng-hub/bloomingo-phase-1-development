import { describe, expect, it } from 'vitest'
import { hanziData } from '@/data/content/foundations'
import namesJson from '../../../data/stroke_names.json'
import { strokeCountOf } from './strokeOrder'
import { findStrokeExample, strokeNamesOf, strokeSteps, strokeTerms } from './strokeNames'

describe('stroke names (cnchar-order, validated against Make Me a Hanzi)', () => {
  it('cover most project characters and always match the stroke count', () => {
    expect(Object.keys(namesJson.names).length).toBeGreaterThan(250)
    for (const [ch, names] of Object.entries(namesJson.names)) expect(names.length, ch).toBe(strokeCountOf(ch))
  })
  it('give the standard names for reference characters (incl. resolved ambiguous codes)', () => {
    expect(strokeNamesOf('水')).toEqual(['竖钩', '横撇', '撇', '捺'])
    expect(strokeNamesOf('又')).toEqual(['横撇', '捺'])
    expect(strokeNamesOf('你')![3]).toBe('横钩')
    expect(strokeNamesOf('心')![1]).toBe('卧钩')
    expect(strokeNamesOf('我')![4]).toBe('斜钩')
    expect(strokeNamesOf('口')).toEqual(['竖', '横折', '横'])
    expect(strokeNamesOf('氵')).toBeNull() // radical form without name data
  })
  it('Pinyin/Vietnamese names come from the reference (撇 = piě as in REF-H)', () => {
    expect(strokeTerms('横撇')[0]).toEqual({ zh: '横撇', pinyin: 'héngpiě', vi: 'Ngang phẩy', composed: false })
    expect(strokeTerms('竖钩')[0]).toMatchObject({ pinyin: 'shùgōu', vi: 'Sổ móc', composed: true })
    expect(strokeTerms('横折折|横折弯').map((t) => t.zh)).toEqual(['横折折', '横折弯'])
    expect(strokeSteps('横撇').map((s) => s.how)).toEqual(hanziData.basicStrokes.filter((s) => ['横', '撇'].includes(s.nameZh)).map((s) => s.howToWriteVi))
  })
  it('find each basic stroke inside the reference example characters', () => {
    const found = Object.fromEntries(hanziData.basicStrokes.map((s) => [s.nameZh, findStrokeExample(s)]))
    expect(found['横']).toMatchObject({ hanzi: '一', index: 0 })
    expect(found['竖']).toMatchObject({ hanzi: '十', index: 1 })
    expect(found['钩']).toMatchObject({ hanzi: '小', name: '竖钩' })
    expect(found['折']).toMatchObject({ hanzi: '口', name: '横折' })
    for (const s of hanziData.basicStrokes) expect(found[s.nameZh], s.nameZh).not.toBeNull()
  })
})
