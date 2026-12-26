import type HanziWriter from 'hanzi-writer'
import { loadStrokeData } from './strokeOrder'

/** Shared Hanzi Writer colours (match the design tokens in styles/index.css). */
export const WRITER_COLORS = {
  strokeColor: '#34313a',
  outlineColor: '#efe4da',
  radicalColor: '#c2588a',
  highlightColor: '#f0b4cc',
  drawingColor: '#c2588a',
  highlightCompleteColor: '#4d9b78',
}

export type WriterStatus = 'loading' | 'ready' | 'error'

/**
 * Creates a Hanzi Writer instance in `target` for `hanzi` (library loaded on demand, data from strokeOrder.ts).
 * Returns null when the browser cannot load it; the caller shows the error state.
 */
export async function createWriter(target: HTMLElement, hanzi: string, size: number, options: Partial<Parameters<typeof HanziWriter.create>[2]> = {}) {
  const { default: Writer } = await import('hanzi-writer')
  await loadStrokeData(hanzi)
  return Writer.create(target, hanzi, {
    width: size,
    height: size,
    padding: Math.round(size * 0.06),
    ...WRITER_COLORS,
    charDataLoader: (ch, onLoad, onError) => {
      loadStrokeData(ch).then(onLoad, onError)
    },
    ...options,
  })
}

