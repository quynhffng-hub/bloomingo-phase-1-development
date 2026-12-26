import { describe, expect, it } from 'vitest'
import { buildGreeting, getDayPeriod } from './greeting'

const at = (hour: number) => new Date(2026, 0, 1, hour, 0)

describe('greeting', () => {
  it('picks the period of day', () => {
    expect(getDayPeriod(at(7))).toBe('morning')
    expect(getDayPeriod(at(14))).toBe('afternoon')
    expect(getDayPeriod(at(21))).toBe('evening')
    expect(getDayPeriod(at(2))).toBe('evening')
  })
  it('uses the saved name or a neutral fallback', () => {
    expect(buildGreeting(at(7), 'Lan')).toBe('Chào buổi sáng, Lan!')
    expect(buildGreeting(at(14), '  ')).toBe('Chào buổi chiều, bạn!')
    expect(buildGreeting(at(21), null)).toBe('Chào buổi tối, bạn!')
  })
})
