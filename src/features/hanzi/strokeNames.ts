import { z } from 'zod'
import { hanziData } from '@/data/content/foundations'
import namesJson from '../../../data/stroke_names.json'

/**
 * Stroke names per character (cnchar-order, validated against Make Me a Hanzi in
 * scripts/build-stroke-data.mjs) and their Pinyin / Vietnamese names.
 * - Basic stroke terms (横 竖 点 撇 捺 提 钩 折): Pinyin + Vietnamese from the Hanzi reference (REF-H).
 * - Compound names: Vietnamese from the reference's compound-stroke table when listed; otherwise
 *   composed from the reference's component names and marked as composed.
 * - 弯 wān, 斜 xié, 卧 wò: Pinyin from Unihan 17.0 kMandarin (not in the reference); Vietnamese from the
 *   reference's compound names (竖弯 "Sổ cong", 斜钩 "Nghiêng móc", 卧钩 "Nằm móc").
 */
const schema = z.object({
  meta: z.object({ source: z.string(), validation: z.string(), characters: z.number(), withoutNames: z.record(z.string(), z.string()) }),
  names: z.record(z.string(), z.array(z.string().min(1))),
})
const data = schema.parse(namesJson)
export const STROKE_NAME_CREDIT = 'Tên nét: cnchar-order (MIT), đã đối chiếu số nét và hướng nét với Make Me a Hanzi'

export const strokeNamesOf = (hanzi: string): string[] | null => data.names[hanzi] ?? null

const BASIC = Object.fromEntries(hanziData.basicStrokes.map((s) => [s.nameZh, { pinyin: s.pinyin, vi: s.nameVi }]))
const EXTRA: Record<string, { pinyin: string; vi: string }> = {
  弯: { pinyin: 'wān', vi: 'cong' },
  斜: { pinyin: 'xié', vi: 'nghiêng' },
  卧: { pinyin: 'wò', vi: 'nằm' },
}
const COMPOUND_VI = Object.fromEntries(hanziData.compoundStrokes.map((s) => [s.nameZh, s.nameVi]))

export interface StrokeTerm {
  zh: string
  pinyin: string | null
  vi: string | null
  /** True when the Vietnamese name is composed from component names (not listed in the reference). */
  composed: boolean
}

function term(zh: string): StrokeTerm {
  const parts = [...zh].map((c) => BASIC[c] ?? EXTRA[c])
  const pinyin = parts.every(Boolean) ? parts.map((p) => p!.pinyin).join('') : null
  const listed = BASIC[zh]?.vi ?? COMPOUND_VI[zh]
  if (listed) return { zh, pinyin, vi: listed, composed: false }
  if (!parts.every(Boolean)) return { zh, pinyin, vi: null, composed: false }
  const vi = parts.map((p, i) => (i === 0 ? p!.vi[0]!.toUpperCase() + p!.vi.slice(1).toLowerCase() : p!.vi.toLowerCase())).join(' ')
  return { zh, pinyin, vi, composed: true }
}

/** One or two candidate names ("A|B" stays ambiguous in the data). */
export const strokeTerms = (name: string): StrokeTerm[] => name.split('|').map(term)

// ---------- How to write a stroke (sourced text only) ----------
const HOW = Object.fromEntries(hanziData.basicStrokes.map((s) => [s.nameZh, { vi: s.nameVi, how: s.howToWriteVi, source: s.sources[0] ?? 'REF-H' }]))

export interface StrokeStep {
  zh: string
  vi: string
  how: string | null
}
/**
 * Writing steps of a stroke = its components in order, each with the reference's own description
 * (REF-H "cách viết"). 弯 / 斜 / 卧 have no description in the reference, so only their name is shown.
 */
export function strokeSteps(name: string): StrokeStep[] {
  return [...name].map((c) => ({ zh: c, vi: (BASIC[c] ?? EXTRA[c])?.vi ?? c, how: HOW[c]?.how ?? null }))
}

// ---------- Where the pen starts (measured from the Make Me a Hanzi median) ----------
type Pt = number[]
/** Coordinates: 1024 box, y up, baseline 900. */
export function startRegion([x, y]: Pt): string {
  const col = x! < 341 ? 'bên trái' : x! > 683 ? 'bên phải' : 'ở giữa'
  const row = y! > 558 ? 'phía trên' : y! < 216 ? 'phía dưới' : 'khoảng giữa'
  return col === 'ở giữa' && row === 'khoảng giữa' ? 'chính giữa ô chữ' : `${row}, ${col}`
}

// ---------- A real occurrence of a basic stroke in the reference's example characters ----------
export type BasicStroke = (typeof hanziData.basicStrokes)[number]

/**
 * Finds a real occurrence of a basic stroke inside one of the reference's own example characters:
 * the first stroke whose (validated) name is exactly this stroke — or, for 钩 / 折, a stroke whose
 * name contains it (e.g. 竖钩 in 小, 横折 in 口).
 */
export function findStrokeExample(stroke: BasicStroke): { hanzi: string; index: number; name: string } | null {
  for (const e of stroke.examples) {
    if (!e.hanzi) continue
    const names = strokeNamesOf(e.hanzi)
    if (!names) continue
    const exact = names.findIndex((n) => n === stroke.nameZh)
    const partial = names.findIndex((n) => !n.includes('|') && n.includes(stroke.nameZh))
    const index = exact >= 0 ? exact : ['钩', '折'].includes(stroke.nameZh) ? partial : -1
    if (index >= 0) return { hanzi: e.hanzi, index, name: names[index]! }
  }
  return null
}

