import appendixJson from '../../../data/hsk4_appendix.json'
import { appendixSchemaFor } from './hsk3Appendix'

/**
 * Giáo trình chuẩn HSK 4 (Tập 1) — vocabulary appendix (book pages 137–150): part-of-speech abbreviations, the word list,
 * proper names, supplementary words (超纲词), new words built from learned ones (旧字新词) and extra words (补充).
 * Every row was checked against the lesson word lists (see meta.review).
 */
export const hsk4Appendix = appendixSchemaFor('GTC-HSK4', 10, [137, 150], [137, 146]).parse(appendixJson)
export type Hsk4Appendix = typeof hsk4Appendix
