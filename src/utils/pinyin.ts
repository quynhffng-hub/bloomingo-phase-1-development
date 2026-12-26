const MARKS: Record<string, number> = {}
for (const [tone, chars] of [
  [1, 'āēīōūǖ'],
  [2, 'áéíóúǘ'],
  [3, 'ǎěǐǒǔǚ'],
  [4, 'àèìòùǜ'],
] as const) {
  for (const c of chars) MARKS[c] = tone
}

/** Tone number of a single Pinyin syllable (0 = no mark / neutral). */
export function toneOf(syllable: string): number {
  for (const c of syllable) if (MARKS[c]) return MARKS[c]
  return 0
}

/** Removes tone marks but keeps ü. */
export function stripTone(syllable: string): string {
  return syllable
    .normalize('NFD')
    .replace(/ü/g, 'ü')
    .replace(/[̀-̄̌]/g, '')
    .normalize('NFC')
}

export const toneLabel = (n: number) => (n === 0 ? 'Thanh nhẹ' : `Thanh ${n}`)
