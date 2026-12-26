import { describe, expect, it } from 'vitest'
import namesJson from '../../../data/stroke_names.json'
import { strokeJson } from '@/test/strokeFixtures'
import { LABEL_RADIUS, placeStrokeLabels } from './strokeLabels'

describe('stroke-order number placement', () => {
  it('never overlaps another number, stays in the box and keeps one number per stroke (all project characters)', () => {
    let worstInk = Infinity
    for (const ch of Object.keys(namesJson.names)) {
      const m = strokeJson(ch).medians as number[][][]
      const labels = placeStrokeLabels(m)
      expect(labels).toHaveLength(m.length)
      for (let i = 0; i < labels.length; i++) {
        const l = labels[i]!
        expect(l.x).toBeGreaterThanOrEqual(LABEL_RADIUS)
        expect(l.x).toBeLessThanOrEqual(1024 - LABEL_RADIUS)
        expect(l.y).toBeGreaterThanOrEqual(LABEL_RADIUS)
        expect(l.y).toBeLessThanOrEqual(1024 - LABEL_RADIUS)
        // its leader points to its own stroke's start
        expect([l.sx, l.sy]).toEqual([m[i]![0]![0], 900 - m[i]![0]![1]!])
        for (let j = 0; j < i; j++) expect(Math.hypot(labels[j]!.x - l.x, labels[j]!.y - l.y), `${ch} ${i + 1}/${j + 1}`).toBeGreaterThanOrEqual(2 * LABEL_RADIUS)
        const ink = m.flat().reduce((min, [x, y]) => Math.min(min, Math.hypot(x! - l.x, 900 - y! - l.y)), Infinity)
        worstInk = Math.min(worstInk, ink)
      }
    }
    expect(worstInk).toBeGreaterThan(0)
  }, 20_000)
})
