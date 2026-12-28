import { hanziData, numbersData, pinyinData, type ContentExample } from '@/data/content/foundations'
import type { CardSelector } from '@/data/lessons/lessons'
import { findCharacter, RADICAL_CHARACTERS, type CharacterEntry } from '@/features/hanzi/characters'
import { verifiedVocabulary } from '@/data/content/vocabulary'
import { findDialogueLine, textbookLesson, type TextbookBook, type TextbookSection } from '@/data/content/hsk1Textbook'
import { hsk2Appendix } from '@/data/content/hsk2Appendix'
import { hsk3Appendix } from '@/data/content/hsk3Appendix'
import { hsk4Appendix } from '@/data/content/hsk4Appendix'
import { findPhrase, phrasePairsOfUnit, phrasesOfUnit, stage2Unit, type PhraseLine } from '@/data/content/stage2Phrases'
import { vocabLibrary } from '@/features/vocabulary/library'
import { toneLabel } from '@/utils/pinyin'

/** Position of a word in the new-word lists of a Giáo trình chuẩn HSK 2 unit (s2-u1…u15); 0 for every other unit. */
const textbookWordOrder = (unit: string, hanzi: string) => {
  const m = /^s2-u(\d+)$/.exec(unit)
  const words = m ? textbookLesson(Number(m[1]), 2)?.texts.flatMap((t) => t.words.map((w) => w.hanzi)) : undefined
  if (!words) return 0
  const i = words.indexOf(hanzi)
  return i < 0 ? words.length : i
}
const verifiedOrder = (hanzi: string) => {
  const i = verifiedVocabulary.findIndex((v) => v.hanzi === hanzi)
  return i < 0 ? Number.MAX_SAFE_INTEGER : i
}

/** Display models for lesson cards. Built only from data/*.json; flagged content is skipped. */
export interface CardExample {
  hanzi: string
  pinyin: string | null
  meaningVi: string | null
  note?: string
}

export interface ItemCard {
  kind: 'item'
  id: string
  big: string
  bigLang: 'zh' | 'latin'
  /** Pinyin of a Chinese headword: shown under it, follows the learner's show/hide-Pinyin choice. */
  pinyin?: string
  subtitle?: string
  chips: string[]
  details: Array<{ label: string; value: string }>
  examples: CardExample[]
  contour?: string | null
  sources: string[]
  /** Rich illustration rendered instead of the plain layout (data-driven components). */
  visual?: { kind: 'basic-stroke'; id: string } | { kind: 'number'; value: number } | { kind: 'radical'; radical: string }
}
export interface RuleCard {
  kind: 'rule'
  id: string
  title: string
  body: string
  examples: CardExample[]
  sources: string[]
  /** Crop of the printed page; `src` is relative to the site base. */
  image?: { src: string; alt: string }
}
export interface TableCard {
  kind: 'table'
  id: string
  title: string
  columns: string[]
  rows: string[][]
  zhColumns: number[]
  sources: string[]
}
/** A textbook dialogue (or a list of textbook questions): lines in order, each with its speaker. */
export interface DialogueCard {
  kind: 'dialogue'
  id: string
  title: string
  subtitle?: string
  /** Pinyin of a Chinese subtitle, as printed (HSK 4). */
  subtitlePinyin?: string
  /** speaker null: a narrative paragraph (HSK 3 text 4 of lessons 11–20). */
  lines: Array<{ speaker: string | null; hanzi: string; pinyin: string; meaningVi: string | null; note?: string }>
  /** New words introduced with the dialogue. */
  words: CardExample[]
  /** Shown under the lines (a footnote of the book, or why there is no translation). */
  footnote?: string
  /** Recording of the whole text, a path under public/ (HSK 4). */
  audioSrc?: string
  sources: string[]
}
export type LessonCard = ItemCard | RuleCard | TableCard | DialogueCard

const SOURCE_LABEL: Record<string, string> = {
  'REF-P': 'Tài liệu Pinyin',
  'REF-T': 'Tài liệu Thanh điệu',
  'REF-N': 'Tài liệu Số đếm',
  'REF-H': 'Tài liệu Chữ Hán',
  PROJ: 'Dữ liệu dự án',
  UNIHAN: 'Unicode Unihan',
  HSK: 'Đề cương HSK',
  'CC-CEDICT': 'Từ điển CC-CEDICT',
  'GTC-HSK1': 'Giáo trình chuẩn HSK 1',
  'GTC-HSK2': 'Giáo trình chuẩn HSK 2',
  'GTC-HSK3': 'Giáo trình chuẩn HSK 3',
  'GTC-HSK4': 'Giáo trình chuẩn HSK 4 (Tập 1)',
  'SBT-HSK2': 'Sách bài tập HSK 2',
  ONBU: '3000 câu giao tiếp tiếng Trung thường ngày',
  'HSK3.1': 'Đề cương HSK 3.1 (cấp 2)',
}
/** "REF-N p.4" → "Tài liệu Số đếm, tr.4" */
export function formatSource(ref: string): string {
  const [code, ...rest] = ref.split(' ')
  const label = SOURCE_LABEL[code ?? ''] ?? code ?? ref
  const page = rest.join(' ').replace(/^p\./, 'tr.')
  return page ? `${label}, ${page}` : label
}

/** Single-character readings that appear in the data, used to show Pinyin next to bare characters. */
const readings = (() => {
  const map = new Map<string, string>()
  const visit = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(visit)
    else if (node && typeof node === 'object') {
      const o = node as Record<string, unknown>
      if (typeof o.hanzi === 'string' && typeof o.pinyin === 'string' && [...o.hanzi].length === 1) map.set(o.hanzi, o.pinyin)
      Object.values(o).forEach(visit)
    }
  }
  visit([pinyinData, numbersData, hanziData])
  return map
})()
export const readingOf = (ch: string) => readings.get(ch) ?? null

/**
 * Beginner examples with Hanzi + Pinyin present (docs/08: show Hanzi, Pinyin and meaning together).
 * Examples awaiting review are always excluded.
 */
export function usableExamples(list: ContentExample[] | null | undefined, opts: { showForm?: boolean } = {}): CardExample[] {
  return (list ?? [])
    .filter((e) => e.hanzi && e.pinyin && e.level !== 'advanced' && !e.pendingReview)
    .map((e) => ({
      hanzi: e.hanzi as string,
      pinyin: e.pinyin,
      meaningVi: e.meaningVi,
      ...(opts.showForm && e.form ? { note: `chứa dạng ${e.form}` } : {}),
    }))
}

const pairRows = (list: Array<{ hanzi: string; pinyin: string; meaningVi: string }>) => list.map((p) => [p.meaningVi, p.hanzi, p.pinyin])
const uniq = (xs: string[]) => [...new Set(xs)]

export function formatContour(c: string | null) {
  return c ? c.split('').join('-') : '—'
}

export function resolveCards(selector: CardSelector): LessonCard[] {
  switch (selector.kind) {
    case 'initials': {
      const items = pinyinData.initials.filter((i) => selector.groups.includes(i.group))
      const groups = uniq(items.map((i) => i.group))
      const overview: TableCard = {
        kind: 'table',
        id: `initials-overview-${groups.join('-')}`,
        title: 'Các nhóm thanh mẫu trong bài',
        columns: ['Nhóm', 'Thanh mẫu'],
        rows: groups.map((g) => {
          const members = items.filter((i) => i.group === g)
          const first = members[0]
          const label = first && !first.flags.some((f) => f.flagId.endsWith('-group')) ? ` — ${first.groupVi}` : ''
          return [`Nhóm ${first?.groupNumber ?? ''}${label}`, members.map((m) => m.symbol).join(', ')]
        }),
        zhColumns: [],
        sources: ['REF-P p.1–5'],
      }
      const note: RuleCard = {
        kind: 'rule',
        id: 'initials-note',
        title: 'Lưu ý khi đọc',
        body: String(pinyinData.meta.vietnameseApproximationNote ?? ''),
        examples: [],
        sources: ['REF-P'],
      }
      const cards: LessonCard[] = items.map((i) => {
        const groupFlagged = i.flags.some((f) => f.flagId.endsWith('-group'))
        const details = [
          { label: 'Gần giống tiếng Việt', value: i.approxVi },
          { label: 'Phát âm cụ thể', value: i.readingVi },
        ]
        if (i.guideVi) details.push({ label: 'Hướng dẫn', value: i.guideVi })
        const chips = i.aspirated === null ? [] : [i.aspirated ? 'Bật hơi' : 'Không bật hơi']
        return {
          kind: 'item',
          id: i.id,
          big: i.symbol,
          bigLang: 'latin',
          subtitle: `Nhóm ${i.groupNumber}${groupFlagged ? '' : ` — ${i.groupVi}`}`,
          chips,
          details,
          examples: usableExamples([i.example]),
          sources: i.sources,
        }
      })
      return [overview, note, ...cards]
    }
    case 'finals': {
      const groups = pinyinData.finals.filter((f) => selector.groups.includes(f.group))
      const order = uniq(groups.map((f) => f.group))
      return [
        {
          kind: 'table',
          id: `finals-${order.join('-')}`,
          title: 'Vận mẫu',
          columns: ['Loại', 'Số lượng', 'Vận mẫu'],
          rows: order.map((g) => {
            const list = groups.filter((f) => f.group === g)
            return [list[0]?.groupVi ?? g, String(list.length), list.map((f) => f.symbol).join(', ')]
          }),
          zhColumns: [],
          sources: ['REF-P p.1'],
        },
      ]
    }
    case 'spellingRules':
      return selector.ids.flatMap((id) => {
        const r = pinyinData.spellingRules.find((x) => x.id === id)
        if (!r) return []
        const body = r.spellings ? `${r.ruleVi}\nCách viết: ${r.spellings.join(', ')}.` : r.ruleVi
        return [
          {
            kind: 'rule' as const,
            id: r.id,
            title: 'Quy tắc viết',
            body,
            examples: usableExamples(r.examples),
            sources: r.sources,
          },
        ]
      })
    case 'tones':
      return pinyinData.tones.map((t) => ({
        kind: 'item' as const,
        id: `tone-${t.tone}`,
        big: t.mark,
        bigLang: 'latin' as const,
        subtitle: t.nameVi,
        chips: [],
        details: [
          { label: 'Độ cao', value: formatContour(t.contour) },
          { label: 'Mô tả', value: t.descriptionVi },
        ],
        examples: usableExamples(t.example ? [t.example] : []),
        contour: t.contour,
        sources: t.sources,
      }))
    case 'toneSandhi':
      return [
        {
          kind: 'rule',
          id: 'sandhi-convention',
          title: 'Cách ghi dấu trong bài',
          body: pinyinData.toneSandhi.conventionVi,
          examples: [],
          sources: ['REF-T p.2'],
        },
        ...pinyinData.toneSandhi.rules.map((r) => ({
          kind: 'rule' as const,
          id: r.id,
          title: 'Biến điệu',
          body: r.ruleVi,
          examples: r.examples.map((e) => ({
            hanzi: e.hanzi,
            pinyin: Array.isArray(e.pinyinSpoken) ? e.pinyinSpoken.join(' hoặc ') : e.pinyinSpoken,
            meaningVi: e.meaningVi,
            note: `gốc: ${e.pinyinCitation}`,
          })),
          sources: r.sources,
        })),
      ]
    case 'numbers': {
      const list = numbersData.items.filter((n) =>
        selector.sample ? selector.sample.includes(n.number) : n.number >= selector.from && n.number <= selector.to,
      )
      return [
        {
          kind: 'table',
          id: `numbers-${selector.from}-${selector.to}`,
          title: selector.sample ? 'Ví dụ ghép số' : `Số ${selector.from}–${selector.to}`,
          columns: ['Số', 'Chữ Hán', 'Pinyin', 'Nghĩa'],
          rows: list.map((n) => [String(n.number), n.hanzi, n.pinyin, n.meaningVi]),
          zhColumns: [1],
          sources: ['REF-N p.1', 'REF-N p.3'],
        },
      ]
    }
    case 'numberIntro': {
      const n = numbersData.items.find((x) => x.number === selector.number)
      if (!n) return []
      return [
        {
          kind: 'item' as const,
          id: `number-intro-${n.number}`,
          big: n.hanzi,
          bigLang: 'zh' as const,
          pinyin: n.pinyin,
          chips: [],
          details: [{ label: 'Nghĩa', value: n.meaningVi }],
          examples: [],
          sources: n.number <= 10 ? ['REF-N p.1'] : ['REF-N p.1–3'],
          visual: { kind: 'number' as const, value: n.number },
        },
      ]
    }
    case 'numberRules':
      return selector.ids.flatMap((id) => {
        const r = numbersData.rules.find((x) => x.id === id)
        if (!r) return []
        const sources = uniq(r.examples.flatMap((e) => e.sources))
        return [
          {
            kind: 'rule' as const,
            id: r.id,
            title: 'Quy tắc',
            body: r.ruleVi,
            examples: r.examples,
            sources: sources.length ? sources : ['REF-N p.1–2'],
          },
        ]
      })
    case 'numberUnits':
      return [
        {
          kind: 'table',
          id: 'number-units',
          title: 'Đơn vị lớn',
          columns: ['Giá trị', 'Chữ Hán', 'Pinyin', 'Nghĩa'],
          rows: numbersData.units.map((u) => [u.value.toLocaleString('vi-VN'), u.hanzi, u.pinyin, u.meaningVi]),
          zhColumns: [1],
          sources: ['REF-N p.1–2'],
        },
        {
          kind: 'table',
          id: 'number-large',
          title: 'Ví dụ số lớn',
          columns: ['Số', 'Chữ Hán', 'Pinyin'],
          rows: numbersData.largeNumberExamples.map((e) => [e.number.toLocaleString('vi-VN'), e.hanzi, e.pinyin]),
          zhColumns: [1],
          sources: ['REF-N p.2'],
        },
      ]
    case 'numbersInLife': {
      const cards: LessonCard[] = []
      const t = (id: string, title: string, rows: string[][], sources: string[]): TableCard => ({
        kind: 'table',
        id,
        title,
        columns: ['Nội dung', 'Chữ Hán', 'Pinyin'],
        rows,
        zhColumns: [1],
        sources,
      })
      for (const s of selector.sections) {
        if (s === 'time') cards.push(t('life-time', 'Giờ (số giờ + 点 + số phút + 分)', pairRows(numbersData.time), ['REF-N p.4']))
        if (s === 'age') cards.push(t('life-age', 'Tuổi (số tuổi + 岁)', pairRows(numbersData.age), ['REF-N p.5']))
        if (s === 'prices') cards.push(t('life-prices', 'Giá tiền (số tiền + 元/块)', pairRows(numbersData.money.prices), ['REF-N p.7']))
        if (s === 'dates')
          cards.push({
            kind: 'rule',
            id: 'life-dates',
            title: 'Ngày tháng năm',
            body: `${numbersData.dates.structureVi}\n${numbersData.dates.formatNote}`,
            examples: [...numbersData.dates.examples, numbersData.dates.sentence],
            sources: ['REF-N p.3–4'],
          })
        if (s === 'moneyUnits')
          cards.push({
            ...t('life-money-units', 'Đơn vị tiền', pairRows(numbersData.money.units), ['REF-N p.7']),
            columns: ['Ý nghĩa', 'Chữ Hán', 'Pinyin'],
          })
        if (s === 'rooms') cards.push(t('life-rooms', 'Số phòng, số nhà', pairRows(numbersData.roomAndHouseNumbers), ['REF-N p.6']))
        if (s === 'decimals')
          cards.push({
            kind: 'rule',
            id: 'life-decimals',
            title: 'Số thập phân',
            body: numbersData.decimals.ruleVi,
            examples: numbersData.decimals.examples,
            sources: ['REF-N p.8'],
          })
        if (s === 'fractions')
          cards.push({
            kind: 'rule',
            id: 'life-fractions',
            title: 'Phân số',
            body: numbersData.fractions.ruleVi,
            examples: numbersData.fractions.examples,
            sources: ['REF-N p.8'],
          })
        if (s === 'percent')
          cards.push({
            kind: 'rule',
            id: 'life-percent',
            title: 'Phần trăm',
            body: numbersData.percent.ruleVi,
            examples: numbersData.percent.examples,
            sources: ['REF-N p.9'],
          })
        if (s === 'ordinals')
          cards.push({
            kind: 'rule',
            id: 'life-ordinals',
            title: 'Số thứ tự',
            body: numbersData.ordinals.ruleVi,
            examples: numbersData.ordinals.examples,
            sources: ['REF-N p.9'],
          })
        if (s === 'digits') {
          const rule = numbersData.rules.find((r) => r.id === 'yao_digit_reading')
          if (rule)
            cards.push({
              kind: 'rule',
              id: 'life-digits',
              title: 'Đọc từng chữ số',
              body: rule.ruleVi,
              examples: rule.examples,
              sources: ['REF-N p.6'],
            })
        }
      }
      return cards
    }
    case 'basicStrokes':
      return hanziData.basicStrokes.map((s) => ({
        kind: 'item' as const,
        id: s.id,
        big: s.nameZh,
        bigLang: 'zh' as const,
        subtitle: `${s.nameVi} · ${s.pinyin}`,
        chips: [],
        details: [{ label: 'Cách viết', value: s.howToWriteVi }],
        examples: usableExamples(s.examples),
        sources: s.sources,
        visual: { kind: 'basic-stroke' as const, id: s.id },
      }))
    case 'compoundStrokes': {
      const rows = hanziData.compoundStrokes.map((c) => [
        c.nameVi,
        c.nameZh,
        usableExamples(c.examples)
          .map((e) => `${e.hanzi} ${e.pinyin}${e.meaningVi ? ` (${e.meaningVi})` : ''}`)
          .join('; '),
      ])
      const half = Math.ceil(rows.length / 2)
      return [rows.slice(0, half), rows.slice(half)].map((part, i) => ({
        kind: 'table' as const,
        id: `compound-${i + 1}`,
        title: `Nét phát sinh (${i + 1}/2)`,
        columns: ['Nét', 'Tên Hán', 'Ví dụ'],
        rows: part,
        zhColumns: [1],
        sources: ['REF-H p.1–7'],
      }))
    }
    case 'strokeOrderRules':
      return [
        {
          kind: 'table',
          id: 'order-rules',
          title: '7 quy tắc thứ tự viết',
          columns: ['Quy tắc', 'Ví dụ'],
          rows: hanziData.strokeOrderRules.map((r) => [r.ruleVi, `${r.example.hanzi} ${r.example.pinyin ?? ''}`.trim()]),
          zhColumns: [],
          sources: ['REF-H p.8'],
        },
        {
          kind: 'table',
          id: 'order-rules-extra',
          title: 'Quy tắc bổ sung',
          columns: ['Quy tắc', 'Ví dụ'],
          rows: hanziData.supplementaryRules.map((r) => [
            r.ruleVi,
            r.examples.map((e) => `${e.hanzi} ${e.pinyin ?? readingOf(e.hanzi) ?? ''}`.trim()).join(', '),
          ]),
          zhColumns: [],
          sources: ['REF-H p.8'],
        },
      ]
    case 'radicals': {
      const list = hanziData.radicalsLevel1.slice(selector.from, selector.to + 1).filter((r) => r.flags.length === 0 && r.meaningVi && r.pinyin)
      const intro: RuleCard = {
        kind: 'rule',
        id: `radicals-intro-${selector.from}`,
        title: 'Về ví dụ bộ thủ',
        body: String(hanziData.meta.radicalExampleNote ?? ''),
        examples: [],
        sources: ['REF-H p.9–13'],
      }
      return [
        intro,
        ...list.map((r) => ({
          kind: 'item' as const,
          id: `radical-${r.radical}`,
          big: r.radical,
          bigLang: 'zh' as const,
          pinyin: r.pinyin ?? undefined,
          chips: r.forms.length ? [`Dạng khác: ${r.forms.join(', ')}`] : [],
          details: [{ label: 'Nghĩa gốc', value: r.meaningVi ?? '' }, ...(r.usageVi ? [{ label: 'Cách dùng', value: r.usageVi }] : [])],
          examples: usableExamples(r.examples, {
            showForm: r.examples.some((e) => e.form),
          }),
          sources: r.sources,
          visual: { kind: 'radical' as const, radical: r.radical },
        })),
      ]
    }
    case 'characters': {
      const list = RADICAL_CHARACTERS.map((h) => findCharacter(h)).filter((c): c is CharacterEntry => !!c)
      return list.map((c) => ({
        kind: 'item' as const,
        id: `char-${c.hanzi}`,
        big: c.hanzi,
        bigLang: 'zh' as const,
        pinyin: c.pinyin,
        subtitle: toneLabel(c.tone),
        chips: c.radicalOf?.forms.length ? [`Khi làm bộ thủ: ${c.radicalOf.forms.join(', ')}`] : [],
        details: [{ label: 'Nghĩa', value: c.meanings.join('; ') }],
        examples: c.words.slice(0, 3).map((w) => ({
          hanzi: w.hanzi,
          pinyin: w.pinyin,
          meaningVi: w.meaningVi,
        })),
        sources: c.sources.length ? c.sources : ['REF-H p.9–13'],
      }))
    }
    case 'vocabulary':
      return vocabLibrary
        .filter((v) => v.unitIds.includes(selector.unit))
        // Teaching order = order in data/vocabulary_stage0.json, or the 生词 order of Giáo trình chuẩn HSK 2 for s2-u1…u15.
        .sort((a, b) => textbookWordOrder(selector.unit, a.hanzi) - textbookWordOrder(selector.unit, b.hanzi) || verifiedOrder(a.hanzi) - verifiedOrder(b.hanzi))
        .map((v) => ({
          kind: 'item' as const,
          id: `vocab-${v.hanzi}`,
          big: v.hanzi,
          bigLang: 'zh' as const,
          pinyin: v.pinyin,
          chips: [],
          details: [{ label: 'Nghĩa', value: v.meaningVi }],
          examples: v.example ? [{ hanzi: v.example.zh, pinyin: v.example.pinyin, meaningVi: v.example.vi }] : [],
          sources: v.sources,
        }))
    case 'hsk1Dialogue':
      return hsk1DialogueCards(selector.lesson, selector.book)
    case 'hsk1Grammar':
      return hsk1GrammarCards(selector.lesson, selector.book)
    case 'hsk1Practice':
      return hsk1PracticeCards(selector.lesson, selector.book, selector.kinds)
    case 'hsk2Appendix':
      return hsk2AppendixCards()
    case 'hsk3Appendix':
      return hsk3AppendixCards()
    case 'hsk4Appendix':
      return appendixCards(hsk4Appendix, 4, hsk4Appendix.meta.sectionPages, '超纲词 Từ vựng bổ sung (ngoài đề cương HSK 4; cột cuối là cấp độ sách ghi, gạch ngang để trống)')
    case 'stage2Phrases':
      return stage2PhraseCards(selector.unit)
    case 'stage2Dialogues':
      return stage2DialogueCards(selector.unit)
    case 'confusables':
      return [
        {
          kind: 'rule',
          id: 'confusables-note',
          title: 'Về các nhóm chữ',
          body: hanziData.confusableNote,
          examples: [],
          sources: ['REF-H p.9–13'],
        },
        ...hanziData.confusableSets.map((set) => ({
          kind: 'rule' as const,
          id: `confusable-${set.id}`,
          title: set.titleVi,
          body: `${set.noteVi}\n${set.items.map((i) => `${i.label}: ${i.pinyin}`).join(' · ')}`,
          examples: set.items.flatMap((i) =>
            i.examples.map((e) => ({
              hanzi: e.hanzi,
              pinyin: e.pinyin,
              meaningVi: e.meaningVi,
              note: `chứa ${i.label.split(' — ')[0]}`,
            })),
          ),
          sources: [set.noteSource],
        })),
      ]
    case 'structure': {
      const withReading = (e: { hanzi: string; pinyin: string | null; meaningVi?: unknown }): CardExample => ({
        hanzi: e.hanzi,
        pinyin: e.pinyin ?? readingOf(e.hanzi),
        meaningVi: typeof e.meaningVi === 'string' ? e.meaningVi : null,
      })
      const s = hanziData.structure
      return [
        {
          kind: 'rule',
          id: 'structure-levels',
          title: 'Các cấp độ cấu tạo',
          body: s.levels.map((l) => `${l.nameVi}: ${l.descriptionVi}`).join('\n'),
          examples: [],
          sources: s.sources,
        },
        ...s.layouts.map((l) => ({
          kind: 'rule' as const,
          id: `layout-${l.id}`,
          title: 'Bố cục chữ',
          body: l.nameVi,
          examples: l.examples.map(withReading),
          sources: s.sources,
        })),
        ...s.sixWritings
          .filter((w) => w.level === 'beginner')
          .map((w) => ({
            kind: 'rule' as const,
            id: `writing-${w.id}`,
            title: w.nameVi,
            body: w.descriptionVi,
            examples: w.examples.map(withReading),
            sources: s.sources,
          })),
      ]
    }
  }
}

// ---------- Giáo trình chuẩn HSK 1 / HSK 2 / HSK 3 (data/hsk1_textbook.json, data/hsk2_textbook.json, data/hsk3_textbook.json) ----------
/** HSK 3 texts carry no printed translation; say so instead of leaving the learner guessing. */
export const NO_TRANSLATION = 'Sách không in bản dịch tiếng Việt của bài khóa — xem nghĩa từ mới bên dưới.'
/** Footnote for cards with smoothed translations (data/vi_smooth.json); lists the source's own wording. */
export function smoothedNote(lines: Array<{ zh: string; vi: string | null; viSource?: string }>): string {
  const changed = lines.filter((x) => x.viSource)
  return changed.length ? `Bản dịch đã chỉnh cho tự nhiên ở ${changed.length} câu. Sách dịch: ${changed.map((x) => `«${x.viSource}»`).join('; ')}.` : ''
}
const HAN_CHAR = /\p{Script=Han}/u
const bookRef = (page: number, book: TextbookBook = 1) => `GTC-HSK${book} tr.${page}`
/** Card id prefix: 'hsk1-…' for HSK 1 (unchanged), 'hsk2-…' / 'hsk3-…' for HSK 2 / HSK 3. */
const idPrefix = (n: number, book: TextbookBook = 1) => `hsk${book}-${n}`

function hsk1DialogueCards(n: number, book: TextbookBook = 1): LessonCard[] {
  const l = textbookLesson(n, book)
  const pre = idPrefix(n, book)
  if (!l) return []
  const cards: LessonCard[] = l.texts.map((t) => ({
    kind: 'dialogue',
    id: `${pre}-text-${t.n}`,
    title: `Bài khóa ${t.n}${t.sceneVi ? ` · ${t.sceneVi}` : ''}`,
    subtitle: t.sceneZh,
    ...(t.scenePinyin ? { subtitlePinyin: t.scenePinyin } : {}),
    ...(t.audio ? { audioSrc: t.audio } : {}),
    lines: t.lines.map((x) => ({ speaker: x.speaker, hanzi: x.zh, pinyin: x.pinyin, meaningVi: x.vi })),
    words: [
      ...t.words.map((w) => ({ hanzi: w.hanzi, pinyin: w.pinyin, meaningVi: w.vi, note: [w.pos, w.supplementary ? 'từ bổ sung' : '', w.viSource ? `sách: ${w.viSource}` : ''].filter(Boolean).join(' · ') || undefined })),
      ...t.proper.map((p) => ({ hanzi: p.hanzi, pinyin: p.pinyin, meaningVi: p.vi, note: 'danh từ riêng' })),
    ],
    ...(() => {
      const footnote = [t.note, t.lines.some((x) => !x.vi) ? NO_TRANSLATION : '', smoothedNote(t.lines)].filter(Boolean).join('\n')
      return footnote ? { footnote } : {}
    })(),
    sources: [bookRef(t.page ?? l.bookPage, book)],
  }))
  if (l.readingList.length)
    cards.push({
      kind: 'table',
      id: `${pre}-reading`,
      title: 'Đọc và ghi nhớ',
      columns: ['Chữ Hán', 'Pinyin', 'Nghĩa'],
      rows: l.readingList.map((r) => [r.zh, r.pinyin, r.vi]),
      zhColumns: [0],
      sources: [bookRef(l.bookPage, book)],
    })
  return cards
}

/** "A：…… B：……" → one example per speaker; Pinyin/meaning only when the sentence is a dialogue line. */
function noteExamples(zh: string, book: TextbookBook = 1): CardExample[] {
  const parts = zh.split(/\s*(?=[AB]：)/).filter(Boolean)
  return parts.map((part) => {
    const m = /^([AB])：(.*)$/.exec(part)
    const text = (m ? m[2] : part)!.trim()
    const line = findDialogueLine(text, book)
    return { hanzi: text, pinyin: line?.pinyin ?? null, meaningVi: line?.vi ?? null, ...(m ? { note: `Người nói ${m[1]}` } : {}) }
  })
}

function hsk1GrammarCards(n: number, book: TextbookBook = 1): LessonCard[] {
  const l = textbookLesson(n, book)
  if (!l) return []
  const pre = idPrefix(n, book)
  const fallback = [bookRef(l.bookPage + 2, book)]
  const cards: LessonCard[] = []
  if (l.notes.length === 0 && l.missing)
    cards.push({ kind: 'rule', id: `${pre}-missing`, title: 'Phần chú thích', body: `${l.missing} Phần này sẽ được bổ sung khi có bản đầy đủ.`, examples: [], sources: fallback })
  l.notes.forEach((note, i) => {
    const src = note.page ? [bookRef(note.page, book)] : fallback
    cards.push({
      kind: 'rule',
      id: `${pre}-note-${i + 1}`,
      title: `${note.titleZh} — ${note.titleVi}`,
      body: note.bodyVi,
      examples: [...note.examples.flatMap((e) => noteExamples(e.zh, book)), ...note.glossary.map((g) => ({ hanzi: g.hanzi, pinyin: g.pinyin, meaningVi: g.vi, note: 'chú giải' }))],
      sources: src,
    })
    note.tables.forEach((t, j) =>
      cards.push({
        kind: 'table',
        id: `${pre}-note-${i + 1}-table-${j + 1}`,
        title: note.titleVi,
        columns: t.head,
        rows: t.rows,
        zhColumns: t.head.map((_, c) => c).filter((c) => t.rows.some((r) => HAN_CHAR.test(r[c] ?? ''))),
        sources: src,
      }),
    )
    // 练一练: the book prints no answers — self-practice, nothing is checked. HSK 4 比一比 has printed answers, shown on the next card.
    if (note.practice) {
      const key = note.practice.answerKey
      cards.push({
        kind: 'table',
        id: `${pre}-note-${i + 1}-practice`,
        title: `Luyện tập (${key ? 'tự làm trước, đáp án ở thẻ tiếp theo' : 'tự luyện, sách không in đáp án'}): ${note.practice.vi}`,
        columns: ['Câu', 'Đề bài'],
        rows: note.practice.items.map((x, j) => [String(j + 1), x]),
        zhColumns: [1],
        sources: src,
      })
      if (key)
        cards.push({
          kind: 'table',
          id: `${pre}-note-${i + 1}-answers`,
          title: `Đáp án · ${note.titleZh} (câu 1–2 là mẫu của sách)`,
          columns: ['Câu', 'Đáp án'],
          rows: key.items.map((a, j) => [String(j + 1), a]),
          zhColumns: [1],
          sources: [bookRef(key.page, book)],
        })
    }
  })
  if (l.questions.length)
    cards.push({
      kind: 'dialogue',
      id: `${pre}-questions`,
      ...(l.questionsKind === 'personal'
        ? { title: 'Trả lời câu hỏi theo thực tế của bạn', subtitle: 'Sách không in đáp án — tự trả lời về bản thân bằng tiếng Trung, có thể hỏi đáp với bạn học.' }
        : { title: 'Trả lời câu hỏi theo nội dung bài học', subtitle: 'Tự trả lời thành tiếng, rồi đọc lại bài khóa để kiểm tra.' }),
      lines: l.questions.map((q, i) => ({ speaker: String(i + 1), hanzi: q.zh, pinyin: q.pinyin, meaningVi: null, note: q.correction })),
      words: [],
      sources: [bookRef(l.bookPage + 3, book)],
    })
  return cards
}

const SECTION_LABEL: Record<TextbookSection['kind'], string> = {
  phonetics: 'Ngữ âm',
  classroom: 'Câu dùng trong lớp học',
  hanzi: 'Chữ Hán',
  exercise: 'Bài tập tự luyện',
  application: 'Vận dụng',
  culture: 'Văn hóa',
  warmup: 'Khởi động',
  workbook: 'Sách bài tập',
  proverb: 'Tục ngữ',
  extension: 'Mở rộng',
}
const SELF_PRACTICE = new Set<TextbookSection['kind']>(['exercise', 'application', 'warmup', 'workbook'])
export const NO_ANSWER_KEY = 'Sách không in đáp án — đây là phần tự luyện, không chấm điểm.'
export const ANSWER_KEY_NEXT = 'Tự làm trước, rồi xem đáp án của sách ở thẻ tiếp theo (không chấm điểm).'

/** Extra textbook sections: one rule card (text + Chinese items) and one table card per printed table. */
function hsk1PracticeCards(n: number, book: TextbookBook = 1, kinds?: readonly TextbookSection['kind'][]): LessonCard[] {
  const l = textbookLesson(n, book)
  if (!l) return []
  return l.sections.flatMap((s, i): LessonCard[] => {
    if (kinds && !kinds.includes(s.kind)) return []
    const id = `${idPrefix(n, book)}-${s.kind}-${i + 1}`
    const title = `${SECTION_LABEL[s.kind]} · ${s.titleZh} — ${s.titleVi}`
    const src = [s.kind === 'workbook' ? `SBT-HSK${book} tr.${s.page}` : bookRef(s.page, book)]
    const examples: CardExample[] = s.items.map((it) => {
      const m = /^([AB])：(.*)$/.exec(it.zh)
      const note = [m ? `Người nói ${m[1]}` : undefined, it.label, it.note].filter(Boolean).join(' · ')
      return { hanzi: m ? m[2]! : it.zh, pinyin: it.pinyin, meaningVi: it.vi, ...(note ? { note } : {}) }
    })
    const practiceNote = s.answerKey ? ANSWER_KEY_NEXT : SELF_PRACTICE.has(s.kind) ? NO_ANSWER_KEY : undefined
    const body = [s.bodyZh, s.bodyVi, practiceNote, smoothedNote(s.items)].filter(Boolean).join('\n')
    const cards: LessonCard[] = []
    if (body || examples.length || s.image) cards.push({ kind: 'rule', id, title, body, examples, sources: src, ...(s.image ? { image: s.image } : {}) })
    s.tables.forEach((t, j) =>
      cards.push({
        kind: 'table',
        id: `${id}-table-${j + 1}`,
        title: cards.length ? s.titleVi : title,
        columns: t.head,
        rows: t.rows,
        zhColumns: t.head.map((_, c) => c).filter((c) => t.rows.some((r) => HAN_CHAR.test(r[c] ?? ''))),
        sources: src,
      }),
    )
    if (s.answerKey)
      cards.push({
        kind: 'table',
        id: `${id}-answers`,
        title: `Đáp án · ${s.titleZh} — ${s.titleVi}`,
        columns: ['Câu', 'Đáp án'],
        rows: s.answerKey.items.map((a, j) => [String(j + 1), a]),
        zhColumns: [1],
        sources: [bookRef(s.answerKey.page, book)],
      })
    return cards
  })
}

// ---------- Giáo trình chuẩn HSK 2 / HSK 3 / HSK 4: phụ lục (data/hsk2_appendix.json, data/hsk3_appendix.json) ----------
type AppendixWord = { hanzi: string; pinyin: string; pos: string | null; vi: string; lesson: number }
type Appendix = {
  posAbbreviations: { zh: string; vi: string; abbr: string }[]
  words: (AppendixWord & { page: number })[]
  proper: Omit<AppendixWord, 'pos'>[]
  supplementary: (AppendixWord & { level: string | null; correction?: string })[]
  related: (AppendixWord & { learned: string[] })[]
  extra: { hanzi: string; pinyin: string | null; learned: string[] }[]
}
type AppendixPages = { pos: number; proper: number; supplementary: number; related: number; extra: number }

/** The appendix as tables, in book order; the word list is split by book page. */
function appendixCards(a: Appendix, book: TextbookBook, pages: AppendixPages, supplementaryTitle: string): TableCard[] {
  const table = (id: string, title: string, page: number, columns: string[], rows: string[][], zhColumns: number[]): TableCard => ({
    kind: 'table',
    id: `hsk${book}-appendix-${id}`,
    title,
    columns,
    rows,
    zhColumns,
    sources: [bookRef(page, book)],
  })
  const WORD_COLS = ['Từ ngữ', 'Pinyin', 'Từ loại', 'Nghĩa', 'Bài']
  const wordPages = [...new Set(a.words.map((w) => w.page))]
  const wordTables = wordPages.map((page, i) => {
    const chunk = a.words.filter((w) => w.page === page)
    return table(
      `words-${i + 1}`,
      `生词 Từ mới (${i + 1}/${wordPages.length}): ${chunk[0]!.hanzi} … ${chunk.at(-1)!.hanzi}`,
      page,
      WORD_COLS,
      chunk.map((w) => [w.hanzi, w.pinyin, w.pos ?? '', w.vi, String(w.lesson)]),
      [0],
    )
  })
  return [
    table('pos', '词性对照表 Cách viết tắt các từ loại', pages.pos, ['Từ loại', 'Tiếng Việt', 'Viết tắt'], a.posAbbreviations.map((p) => [p.zh, p.vi, p.abbr]), [0]),
    ...wordTables,
    table('proper', '专有名词 Danh từ riêng', pages.proper, ['Từ ngữ', 'Pinyin', 'Nghĩa', 'Bài'], a.proper.map((w) => [w.hanzi, w.pinyin, w.vi, String(w.lesson)]), [0]),
    table(
      'supplementary',
      supplementaryTitle,
      pages.supplementary,
      [...WORD_COLS, 'Cấp độ'],
      a.supplementary.map((w) => [w.hanzi, w.correction ? `${w.pinyin} (${w.correction})` : w.pinyin, w.pos ?? '', w.vi, String(w.lesson), w.level ?? '']),
      [0, 5],
    ),
    table(
      'related',
      '旧字新词 Các từ mới có liên quan đến những từ đã học',
      pages.related,
      [...WORD_COLS, 'Từ đã học'],
      a.related.map((w) => [w.hanzi, w.pinyin, w.pos ?? '', w.vi, String(w.lesson), w.learned.join('、')]),
      [0, 5],
    ),
    table(
      'extra',
      '补充 Các từ bổ sung — đoán nghĩa từ những từ đã học (sách không in Pinyin và nghĩa; Pinyin theo CC-CEDICT, để trống khi từ điển không có)',
      pages.extra,
      ['Từ mới', 'Pinyin (CC-CEDICT)', 'Từ đã học'],
      a.extra.map((w) => [w.hanzi, w.pinyin ?? '—', w.learned.join('、')]),
      [0, 2],
    ),
  ]
}

function hsk2AppendixCards(): LessonCard[] {
  const a = hsk2Appendix
  const tables = appendixCards(a, 2, { pos: 135, proper: 140, supplementary: 140, related: 141, extra: 142 }, '超纲词 Từ vựng bổ sung (ngoài đề cương HSK 2; cột cuối là cấp độ sách ghi)')
  const table = (id: string, title: string, columns: string[], rows: string[][]): TableCard => ({ kind: 'table', id: `hsk2-appendix-${id}`, title, columns, rows, zhColumns: [0], sources: [bookRef(143, 2)] })
  return [
    ...tables,
    table('characters', '汉字总表 Bảng chữ Hán', ['Chữ Hán', 'Bài'], a.characters.map((c) => [c.hanzi, String(c.lesson)])),
    table('radicals', '偏旁总表 Các bộ trong chữ Hán', ['Bộ', 'Bài'], a.radicals.map((r) => [r.radical, String(r.lesson)])),
  ]
}

function hsk3AppendixCards(): LessonCard[] {
  return appendixCards(hsk3Appendix, 3, hsk3Appendix.meta.sectionPages, '超纲词 Từ vựng bổ sung (ngoài đề cương HSK 3; cột cuối là cấp độ sách ghi, "/" để trống)')
}

// ---------- Chặng 2: "3000 câu giao tiếp" (data/stage2_phrases.json) ----------
const onbuRef = (lines: PhraseLine[]) => {
  const pages = [...new Set(lines.map((l) => l.page))].sort((a, b) => a - b)
  return [`ONBU tr.${pages.length > 3 ? `${pages[0]}–${pages.at(-1)}` : pages.join(', ')}`]
}
const PHRASES_PER_CARD = 8

/** The unit's HSK 2 words (each shown in one of its sentences), then its sentences in book order. */
function stage2PhraseCards(unitId: string): LessonCard[] {
  const unit = stage2Unit(unitId)
  const lines = phrasesOfUnit(unitId)
  if (!unit || lines.length === 0) return []
  const cards: LessonCard[] = []
  if (unit.words.length)
    cards.push({
      kind: 'table',
      id: `${unitId}-words`,
      title: 'Từ cấp HSK 2 trong đơn vị (xem nghĩa qua câu ví dụ)',
      columns: ['Từ', 'Pinyin', 'Câu ví dụ', 'Nghĩa của câu'],
      rows: unit.words.map((w) => {
        const ex = findPhrase(w.example)!
        return [w.hanzi, w.pinyin, ex.zh, ex.vi]
      }),
      zhColumns: [0, 2],
      sources: ['HSK3.1', ...onbuRef(unit.words.map((w) => findPhrase(w.example)!))],
    })
  const total = Math.ceil(lines.length / PHRASES_PER_CARD)
  for (let k = 0; k < total; k++) {
    const chunk = lines.slice(k * PHRASES_PER_CARD, (k + 1) * PHRASES_PER_CARD)
    cards.push({
      kind: 'dialogue',
      id: `${unitId}-phrases-${k + 1}`,
      title: `Câu mẫu ${k + 1}/${total} · ${unit.titleVi}`,
      subtitle: 'Đọc to từng câu, bấm nghe để so sánh.',
      lines: chunk.map((l, i) => ({ speaker: String(k * PHRASES_PER_CARD + i + 1), hanzi: l.zh, pinyin: l.pinyin, meaningVi: l.vi })),
      words: [],
      ...(smoothedNote(chunk) ? { footnote: smoothedNote(chunk) } : {}),
      sources: onbuRef(chunk),
    })
  }
  return cards
}

/** Question → answer pairs printed one after the other in the book. */
function stage2DialogueCards(unitId: string): LessonCard[] {
  const unit = stage2Unit(unitId)
  const pairs = phrasePairsOfUnit(unitId)
  if (!unit || pairs.length === 0) return []
  return [
    {
      kind: 'dialogue',
      id: `${unitId}-pairs`,
      title: `Hỏi – đáp · ${unit.titleVi}`,
      subtitle: 'Câu hỏi và câu trả lời đi liền nhau trong sách. Đóng vai B và tự trả lời trước khi xem.',
      lines: pairs.flatMap(([a, b]) => [
        { speaker: 'A', hanzi: a.zh, pinyin: a.pinyin, meaningVi: a.vi },
        { speaker: 'B', hanzi: b.zh, pinyin: b.pinyin, meaningVi: b.vi },
      ]),
      words: [],
      ...(smoothedNote(pairs.flat()) ? { footnote: smoothedNote(pairs.flat()) } : {}),
      sources: onbuRef(pairs.flat()),
    },
  ]
}
