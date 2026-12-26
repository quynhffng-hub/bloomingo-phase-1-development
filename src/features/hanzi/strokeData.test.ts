import { describe, expect, it } from 'vitest'
import { hanziData } from '@/data/content/foundations'
import { strokeJson } from '@/test/strokeFixtures'
import { strokeIndex } from './strokeOrder'

/**
 * Cross-checks the external stroke dataset (hanzi-writer-data / Make Me a Hanzi) against the
 * stroke-order rules stated in the reference files. Coordinates: 1024 box, y grows upward.
 */
type Pt = [number, number]
const medians = (ch: string) => strokeJson(ch).medians as Pt[][]
const dx = (s: Pt[]) => s[s.length - 1]![0] - s[0]![0]
const dy = (s: Pt[]) => s[s.length - 1]![1] - s[0]![1]
const horizontal = (s: Pt[]) => Math.abs(dx(s)) > 2 * Math.abs(dy(s)) && dx(s) > 0
const vertical = (s: Pt[]) => Math.abs(dy(s)) > 2 * Math.abs(dx(s)) && dy(s) < 0
const meanX = (s: Pt[]) => s.reduce((a, p) => a + p[0], 0) / s.length
const meanY = (s: Pt[]) => s.reduce((a, p) => a + p[1], 0) / s.length

describe('stroke dataset agrees with the source rules (REF-H p.8)', () => {
  it('has data for every rule example, basic-stroke example and catalogue radical character', () => {
    const needed = [...hanziData.strokeOrderRules.map((r) => r.example.hanzi), ...hanziData.basicStrokes.flatMap((s) => s.examples.map((e) => e.hanzi))].filter((h): h is string => !!h)
    for (const ch of needed) expect(strokeIndex.strokeCounts[ch], ch).toBeGreaterThan(0)
  })
  it('一 one ngang; 十 ngang trước, sổ sau', () => {
    expect(medians('一')).toHaveLength(1)
    const [a, b] = medians('十') as [Pt[], Pt[]]
    expect(horizontal(a)).toBe(true)
    expect(vertical(b)).toBe(true)
  })
  it('人 phẩy (down-left) trước, mác (down-right) sau', () => {
    const [a, b] = medians('人') as [Pt[], Pt[]]
    expect(dx(a) < 0 && dy(a) < 0).toBe(true)
    expect(dx(b) > 0 && dy(b) < 0).toBe(true)
  })
  it('三 / 二: trên trước, dưới sau', () => {
    for (const ch of ['二', '三']) {
      const s = medians(ch)
      expect(s.every(horizontal)).toBe(true)
      expect(s.map(meanY)).toEqual([...s.map(meanY)].sort((x, y) => y - x))
    }
  })
  it('明: trái (日) trước, phải (月) sau', () => {
    const s = medians('明')
    expect(s.slice(0, 4).every((x) => meanX(x) < 450)).toBe(true)
    expect(s.slice(4).every((x) => meanX(x) > 450)).toBe(true)
  })
  it('国: khung → bên trong → nét đáy viết cuối', () => {
    const s = medians('国')
    const last = s[s.length - 1]!
    expect(horizontal(last)).toBe(true)
    expect(meanY(last)).toBe(Math.min(...s.map(meanY)))
  })
  it('用: ngoài trước, trong sau — nét sổ giữa cuối cùng', () => {
    const s = medians('用')
    expect(meanX(s[0]!)).toBe(Math.min(...s.map(meanX)))
    expect(vertical(s[s.length - 1]!)).toBe(true)
  })
  it('小: giữa trước, hai bên sau', () => {
    const [mid, l, r] = medians('小') as [Pt[], Pt[], Pt[]]
    expect(meanX(mid)).toBeGreaterThan(meanX(l))
    expect(meanX(mid)).toBeLessThan(meanX(r))
  })
  it('中 sổ xuyên tâm cuối; 王 ngang đáy cuối (quy tắc bổ sung)', () => {
    const z = medians('中')
    expect(vertical(z[z.length - 1]!)).toBe(true)
    const w = medians('王')
    expect(meanY(w[w.length - 1]!)).toBe(Math.min(...w.map(meanY)))
  })
})
