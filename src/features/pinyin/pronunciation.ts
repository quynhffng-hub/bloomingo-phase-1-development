import { pinyinData } from '@/data/content/foundations'
import { stripTone, toneOf } from '@/utils/pinyin'

/**
 * Pronunciation guide for one Pinyin syllable, assembled ONLY from the Pinyin reference data
 * (data/pinyin_initials_finals.json): its tone, its initial (reading + tip), its final, and the
 * spelling rules that explain how the syllable is written. Flagged fields are left out.
 */
export interface GuideLine {
  label: string
  text: string
  source?: string
}

const INITIALS = [...pinyinData.initials].sort((a, b) => b.symbol.length - a.symbol.length)
const FINALS = new Map(pinyinData.finals.map((f) => [f.symbol, f]))
const rule = (id: string) => pinyinData.spellingRules.find((r) => r.id === id)
const ABBREVIATED: Record<string, string> = { iu: 'iou', ui: 'uei', un: 'uen' }
const flagged = (flags: Array<{ flagId: string }>, ...ids: string[]) => flags.some((f) => ids.some((id) => f.flagId.startsWith(id)))

/** Splits a toneless syllable into initial + final using the reference tables and spelling rules. */
export function analyseSyllable(syllable: string): { initial: string | null; final: string | null; ruleIds: string[] } {
  const s = stripTone(syllable.toLowerCase())
  if (s === 'er') return { initial: null, final: 'er', ruleIds: [] }
  if (s.startsWith('y') || s.startsWith('w')) {
    if (s.startsWith('yu')) return { initial: null, final: 'ü' + s.slice(2), ruleIds: ['rule_u_umlaut'] }
    if (s.startsWith('w')) return { initial: null, final: s === 'wu' ? 'u' : 'u' + s.slice(1), ruleIds: ['rule_u_to_w'] }
    const rest = s.slice(1)
    return { initial: null, final: rest.startsWith('i') ? rest : 'i' + rest, ruleIds: ['rule_i_to_y'] }
  }
  const init = INITIALS.find((i) => s.startsWith(i.symbol))
  if (!init) return { initial: null, final: FINALS.has(s) ? s : null, ruleIds: [] }
  let final = s.slice(init.symbol.length)
  const ruleIds: string[] = []
  if (ABBREVIATED[final]) {
    final = ABBREVIATED[final]!
    ruleIds.push('rule_abbreviation')
  }
  if ('jqx'.includes(init.symbol) && final.startsWith('u')) {
    final = 'ü' + final.slice(1)
    ruleIds.push('rule_u_umlaut')
  }
  if (['z', 'c', 's', 'zh', 'ch', 'sh', 'r'].includes(init.symbol) && final === 'i') ruleIds.push('rule_special_i')
  return { initial: init.symbol, final: FINALS.has(final) ? final : null, ruleIds }
}

export function pronunciationGuide(pinyin: string): GuideLine[] {
  const lines: GuideLine[] = []
  const tone = toneOf(pinyin)
  const t = pinyinData.tones.find((x) => (x.tone === 'neutral' ? 0 : x.tone) === tone)
  if (t) lines.push({ label: 'Thanh điệu', text: `${t.nameVi} — ${t.descriptionVi}`, source: t.sources[0] })

  const { initial, final, ruleIds } = analyseSyllable(pinyin)
  const init = pinyinData.initials.find((i) => i.symbol === initial)
  if (init) {
    const parts = [init.readingVi, flagged(init.flags, 'P-s-guide') ? null : init.guideVi].filter(Boolean).map((p) => p!.replace(/\.?\s*$/, '.'))
    const group = flagged(init.flags, 'P-j-group', 'P-q-group', 'P-x-group') ? `Nhóm ${init.groupNumber}` : init.groupVi
    lines.push({ label: `Thanh mẫu ${init.symbol}`, text: `${group}. ${parts.join(' ')}`.trim(), source: 'REF-P' })
  } else lines.push({ label: 'Thanh mẫu', text: 'Không có thanh mẫu (âm tiết bắt đầu bằng vận mẫu).', source: 'REF-P' })

  const fin = final ? FINALS.get(final) : undefined
  if (fin) lines.push({ label: `Vận mẫu ${fin.symbol}`, text: fin.groupVi, source: fin.sources[0] })

  for (const id of ruleIds) {
    const r = rule(id)
    if (r) lines.push({ label: 'Quy tắc viết', text: r.ruleVi, source: r.sources[0] })
  }
  return lines
}
