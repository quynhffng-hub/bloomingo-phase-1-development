export type DayPeriod = 'morning' | 'afternoon' | 'evening'

export function getDayPeriod(date: Date): DayPeriod {
  const hour = date.getHours()
  if (hour >= 4 && hour < 11) return 'morning'
  if (hour >= 11 && hour < 18) return 'afternoon'
  return 'evening'
}

const periodGreeting: Record<DayPeriod, string> = {
  morning: 'Chào buổi sáng',
  afternoon: 'Chào buổi chiều',
  evening: 'Chào buổi tối',
}

/** Builds the home greeting. Falls back to a neutral form of address when no name is saved. */
export function buildGreeting(date: Date, displayName: string | null | undefined): string {
  const name = displayName?.trim()
  return `${periodGreeting[getDayPeriod(date)]}, ${name ? name : 'bạn'}!`
}
