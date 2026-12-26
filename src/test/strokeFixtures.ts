import type { CharacterStrokeJson } from '@/features/hanzi/strokeOrder'

/** Test-only access to public/strokes/*.json (the same files the app fetches at runtime). */
const files = import.meta.glob<CharacterStrokeJson>('../../public/strokes/*.json', { eager: true, import: 'default' })
const byChar = new Map(Object.entries(files).map(([path, data]) => [String.fromCodePoint(parseInt(path.split('/').pop()!.replace(/\.json$/, ''), 16)), data]))

export const strokeJson = (hanzi: string) => {
  const d = byChar.get(hanzi)
  if (!d) throw new Error(`no fixture for ${hanzi}`)
  return d
}
export const diskStrokeLoader = async (hanzi: string) => strokeJson(hanzi)
