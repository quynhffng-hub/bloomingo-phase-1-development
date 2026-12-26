import { hanziData, numbersData, pinyinData } from '@/data/content/foundations'
import type { LifeSection, QuizStep } from '@/data/lessons/lessons'
import { findCharacter, RADICAL_CHARACTERS, type CharacterEntry } from '@/features/hanzi/characters'
import { STROKE_DATA_CREDIT, strokeCountOf } from '@/features/hanzi/strokeOrder'
import { vocabLibrary, type VocabEntry } from '@/features/vocabulary/library'
import { formatContour } from './content'

/**
 * Quiz generators. Every correct answer and every distractor comes from data/*.json —
 * no syllable, character or meaning is invented. Flagged content is never used.
 */
export { createRng, makeQuestion, shuffle, type OptionNote, type Question, type Rng } from './quizCore'
import { makeQuestion, shuffle, type Question, type Rng } from './quizCore'
import { bankBuilders, TOPIC_REVIEWS, type ReviewTopic } from './quizBank'
import { dialogueBuilders, phraseBuilders } from './dialogueQuiz'

const inRange = (n: number, step: QuizStep) => n >= (step.from ?? 0) && n <= (step.to ?? Number.MAX_SAFE_INTEGER)

/**
 * Answer option for an initial group: number + articulation name from the Pinyin reference only —
 * never the member initials (that would give the answer away). Groups whose name is flagged
 * (group 6, P-j/q/x-group) show the number alone.
 */
const groupLabel = (n: number) => {
  const members = pinyinData.initials.filter((i) => i.groupNumber === n)
  const flagged = members.some((m) => m.flags.some((f) => /^P-[jqx]-group$/.test(f.flagId)))
  return flagged || !members[0] ? `Nhóm ${n}` : `Nhóm ${n} – ${members[0].groupVi}`
}
/** Shown only after answering: the initials that belong to the group. */
const groupMembers = (n: number) =>
  pinyinData.initials
    .filter((i) => i.groupNumber === n)
    .map((i) => i.symbol)
    .join(', ')

/** Example lists of the "numbers in daily life" sections (all from data/numbers_zh_vi.json). */
export function lifeSection(s: LifeSection) {
  const map: Record<LifeSection, Array<{ hanzi: string; pinyin: string; meaningVi: string }>> = {
    time: numbersData.time,
    age: numbersData.age,
    prices: numbersData.money.prices,
    moneyUnits: numbersData.money.units,
    dates: numbersData.dates.examples,
    rooms: numbersData.roomAndHouseNumbers,
    digits: numbersData.rules.find((r) => r.id === 'yao_digit_reading')?.examples ?? [],
    decimals: numbersData.decimals.examples,
    fractions: numbersData.fractions.examples,
    percent: numbersData.percent.examples,
    ordinals: numbersData.ordinals.examples,
  }
  return map[s]
}

type Builder = (step: QuizStep, rng: Rng) => Question[]

const builders: Record<QuizStep['generator'], Builder> = {
  'initial-group': (step, rng) => {
    const pool = pinyinData.initials.filter((i) => !step.groups || step.groups.includes(i.group))
    const allGroups = [1, 2, 3, 4, 5, 6].map(groupLabel)
    return pool
      .map((i) =>
        makeQuestion(
          `ig-${i.symbol}`,
          `Thanh mẫu "${i.symbol}" thuộc nhóm nào?`,
          groupLabel(i.groupNumber),
          allGroups,
          `"${i.symbol}" thuộc ${groupLabel(i.groupNumber)}. Các thanh mẫu của nhóm ${i.groupNumber}: ${groupMembers(i.groupNumber)}.`,
          rng,
        ),
      )
      .filter(Boolean) as Question[]
  },
  'initial-pair': (step, rng) => {
    const pool = pinyinData.initials.filter((i) => (!step.groups || step.groups.includes(i.group)) && i.aspirationPair)
    const all = pinyinData.initials.map((i) => i.symbol)
    return pool
      .map((i) => {
        const prompt = i.aspirated ? `Âm KHÔNG bật hơi đi cặp với "${i.symbol}" là?` : `Âm BẬT HƠI đi cặp với "${i.symbol}" là?`
        return makeQuestion(
          `ip-${i.symbol}`,
          prompt,
          i.aspirationPair as string,
          all.filter((s) => s !== i.symbol),
          `"${i.symbol}" và "${i.aspirationPair}" là một cặp: ${i.aspirated ? `"${i.symbol}" bật hơi` : `"${i.aspirationPair}" bật hơi`}.`,
          rng,
        )
      })
      .filter(Boolean) as Question[]
  },
  'initial-example': (step, rng) => {
    const pool = pinyinData.initials.filter((i) => (!step.groups || step.groups.includes(i.group)) && i.example.hanzi && i.example.pinyin)
    const lessonSymbols = pool.map((i) => i.symbol)
    return pool
      .map((i) => {
        const py = (i.example.pinyin as string).toLowerCase()
        // A distractor must not also be a prefix of the syllable (e.g. "c" for "chī").
        const distractors = lessonSymbols.filter((s) => s !== i.symbol && !py.startsWith(s))
        return makeQuestion(
          `ie-${i.symbol}`,
          `${i.example.pinyin}${i.example.meaningVi ? ` (${i.example.meaningVi})` : ''} bắt đầu bằng thanh mẫu nào?`,
          i.symbol,
          distractors,
          `${i.example.hanzi} ${i.example.pinyin} bắt đầu bằng "${i.symbol}".`,
          rng,
          i.example.hanzi as string,
        )
      })
      .filter(Boolean) as Question[]
  },
  'final-group': (step, rng) => {
    const pool = pinyinData.finals.filter((f) => !step.groups || step.groups.includes(f.group))
    const labels = [...new Set(pinyinData.finals.map((f) => f.groupVi))]
    return pool
      .map((f) =>
        makeQuestion(`fg-${f.symbol}`, `"${f.symbol}" thuộc loại vận mẫu nào?`, f.groupVi, labels, `"${f.symbol}" là ${f.groupVi.toLowerCase()}.`, rng),
      )
      .filter(Boolean) as Question[]
  },
  'spelling-example': (_step, rng) => {
    const pool = pinyinData.spellingRules
      .filter((r) => ['rule_i_to_y', 'rule_u_to_w', 'rule_u_umlaut'].includes(r.id))
      .flatMap((r) => r.examples.map((e) => ({ ...e, rule: r.ruleVi })))
      .filter((e) => e.hanzi && e.pinyin && e.meaningVi)
    const all = pool.map((e) => e.pinyin as string)
    return pool
      .map((e) =>
        makeQuestion(
          `se-${e.hanzi}`,
          `Chọn Pinyin đúng của chữ này (${e.meaningVi})`,
          e.pinyin as string,
          all,
          `${e.hanzi} viết là ${e.pinyin}. Quy tắc: ${e.rule}`,
          rng,
          e.hanzi as string,
        ),
      )
      .filter(Boolean) as Question[]
  },
  'tone-mark': (_step, rng) => {
    const names = pinyinData.tones.map((t) => t.nameVi)
    return pinyinData.tones
      .map((t) => {
        const prompt = t.tone === 'neutral' ? 'Âm tiết không mang dấu thanh là thanh nào?' : `Dấu trên "${t.mark}" là thanh nào?`
        return makeQuestion(`tm-${t.tone}`, prompt, t.nameVi, names, `"${t.mark}": ${t.nameVi} — ${t.descriptionVi}`, rng)
      })
      .filter(Boolean) as Question[]
  },
  'tone-contour': (_step, rng) => {
    const pool = pinyinData.tones.filter((t) => t.contour)
    const names = pool.map((t) => t.nameVi)
    return pool
      .map((t) =>
        makeQuestion(
          `tc-${t.tone}`,
          `Thanh có độ cao ${formatContour(t.contour)} là thanh nào?`,
          t.nameVi,
          names,
          `Độ cao ${formatContour(t.contour)}: ${t.nameVi} (${t.mark}) — ${t.descriptionVi}`,
          rng,
        ),
      )
      .filter(Boolean) as Question[]
  },
  'sandhi-spoken': (_step, rng) => {
    const pool = pinyinData.toneSandhi.rules.flatMap((r) =>
      r.examples
        .filter((e) => typeof e.pinyinSpoken === 'string' && e.pinyinSpoken.replace(/\s/g, '') !== e.pinyinCitation.replace(/\s/g, ''))
        .map((e) => ({ ...e, rule: r.ruleVi })),
    )
    return pool
      .map((e) =>
        makeQuestion(
          `ss-${e.hanzi}`,
          `Thanh gốc: ${e.pinyinCitation}. Khi nói, đọc là?`,
          e.pinyinSpoken as string,
          [e.pinyinCitation],
          `${e.hanzi} đọc là ${e.pinyinSpoken as string}. ${e.rule}`,
          rng,
          e.hanzi,
        ),
      )
      .filter(Boolean) as Question[]
  },
  'number-hanzi': (step, rng) => {
    const pool = numbersData.items.filter((n) => inRange(n.number, step))
    const all = pool.map((n) => n.hanzi)
    return pool
      .map((n) => makeQuestion(`nh-${n.number}`, `Số ${n.number} viết bằng chữ Hán là?`, n.hanzi, all, `${n.number} = ${n.hanzi} (${n.pinyin}).`, rng))
      .filter(Boolean) as Question[]
  },
  'hanzi-pinyin': (step, rng) => {
    const pool = numbersData.items.filter((n) => inRange(n.number, step))
    const all = pool.map((n) => n.pinyin)
    return pool
      .map((n) => makeQuestion(`hp-${n.number}`, 'Chữ số này đọc là?', n.pinyin, all, `${n.hanzi} = ${n.number}, đọc là ${n.pinyin}.`, rng, n.hanzi))
      .filter(Boolean) as Question[]
  },
  'unit-meaning': (_step, rng) => {
    const all = numbersData.units.map((u) => u.meaningVi)
    return numbersData.units
      .map((u) =>
        makeQuestion(
          `um-${u.hanzi}`,
          `${u.pinyin} có nghĩa là?`,
          u.meaningVi,
          all,
          `${u.hanzi} (${u.pinyin}) = ${u.meaningVi} (${u.value.toLocaleString('vi-VN')}).`,
          rng,
          u.hanzi,
        ),
      )
      .filter(Boolean) as Question[]
  },
  'large-number-pinyin': (_step, rng) => {
    const pool = numbersData.largeNumberExamples
    const all = pool.map((e) => e.pinyin)
    return pool
      .map((e) => makeQuestion(`lp-${e.number}`, `Số ${e.number.toLocaleString('vi-VN')} đọc là?`, e.pinyin, all, `${e.hanzi}: ${e.pinyin}.`, rng, e.hanzi))
      .filter(Boolean) as Question[]
  },
  'life-pinyin': (step, rng) => {
    const sections = (step.sections ?? ['time', 'age', 'prices', 'dates']).map((s) => lifeSection(s))
    return sections
      .flatMap((section) => {
        const all = section.map((e) => e.pinyin)
        return section.map((e) => makeQuestion(`lf-${e.hanzi}`, `Chọn Pinyin đúng (${e.meaningVi})`, e.pinyin, all, `${e.hanzi}: ${e.pinyin}.`, rng, e.hanzi))
      })
      .filter(Boolean) as Question[]
  },
  'stroke-name': (_step, rng) => {
    const names = hanziData.basicStrokes.map((s) => s.nameVi)
    return hanziData.basicStrokes
      .map((s) =>
        makeQuestion(
          `sn-${s.id}`,
          `Nét ${s.pinyin} gọi là nét gì?`,
          s.nameVi,
          names,
          `${s.nameZh} (${s.pinyin}) là nét ${s.nameVi.toLowerCase()}: ${s.howToWriteVi}.`,
          rng,
          s.nameZh,
        ),
      )
      .filter(Boolean) as Question[]
  },
  'compound-stroke-name': (_step, rng) => {
    const names = hanziData.compoundStrokes.map((s) => s.nameVi)
    return hanziData.compoundStrokes
      .map((s) =>
        makeQuestion(`cs-${s.nameZh}`, 'Đây là tên Hán của nét nào?', s.nameVi, names, `${s.nameZh} là nét ${s.nameVi.toLowerCase()}.`, rng, s.nameZh),
      )
      .filter(Boolean) as Question[]
  },
  'order-rule': (_step, rng) => {
    const rules = hanziData.strokeOrderRules
    const all = rules.map((r) => r.ruleVi)
    return rules
      .map((r) =>
        makeQuestion(
          `or-${r.id}`,
          `Chữ ${r.example.pinyin ?? ''} minh họa quy tắc nào?`.replace('  ', ' '),
          r.ruleVi,
          all,
          `${r.example.hanzi}: ${r.ruleVi}.`,
          rng,
          r.example.hanzi,
        ),
      )
      .filter(Boolean) as Question[]
  },
  'radical-meaning': (step, rng) => {
    const usable = hanziData.radicalsLevel1.filter((r) => r.flags.length === 0 && r.meaningVi)
    const pool = hanziData.radicalsLevel1.slice(step.from ?? 0, (step.to ?? 99) + 1).filter((r) => usable.includes(r))
    const all = usable.map((r) => r.meaningVi as string)
    return pool
      .map((r) =>
        makeQuestion(
          `rm-${r.radical}`,
          'Bộ thủ này có nghĩa gốc là?',
          r.meaningVi as string,
          all,
          `${r.radical} (${r.pinyin}): ${r.meaningVi}.`,
          rng,
          r.radical,
        ),
      )
      .filter(Boolean) as Question[]
  },
  'radical-form': (step, rng) => {
    const usable = hanziData.radicalsLevel1.filter((r) => r.flags.length === 0 && r.forms.length > 0)
    const pool = hanziData.radicalsLevel1.slice(step.from ?? 0, (step.to ?? 99) + 1).filter((r) => usable.includes(r))
    const all = usable.map((r) => r.forms.join(', '))
    return pool
      .map((r) =>
        makeQuestion(
          `rf-${r.radical}`,
          'Dạng biến thể của bộ thủ này là?',
          r.forms.join(', '),
          all,
          `${r.radical} còn có dạng ${r.forms.join(', ')}.`,
          rng,
          r.radical,
        ),
      )
      .filter(Boolean) as Question[]
  },
  'layout-example': (_step, rng) => {
    const layouts = hanziData.structure.layouts
    const names = layouts.map((l) => l.nameVi)
    return layouts
      .flatMap((l) =>
        l.examples.map((e) => makeQuestion(`le-${e.hanzi}`, 'Chữ này có bố cục kiểu nào?', l.nameVi, names, `${e.hanzi}: ${l.nameVi}.`, rng, e.hanzi)),
      )
      .filter(Boolean) as Question[]
  },
  'writing-definition': (_step, rng) => {
    const pool = hanziData.structure.sixWritings.filter((w) => w.level === 'beginner')
    const all = pool.map((w) => w.descriptionVi)
    return pool
      .map((w) => makeQuestion(`wd-${w.id}`, `"${w.nameVi}" là cách cấu tạo chữ nào?`, w.descriptionVi, all, `${w.nameVi}: ${w.descriptionVi}`, rng))
      .filter(Boolean) as Question[]
  },
  'hanzi-meaning': (_step, rng) => {
    const list = RADICAL_CHARACTERS.map((h) => findCharacter(h)).filter((c): c is CharacterEntry => !!c)
    const all = list.map((c) => c.meanings[0] as string)
    return list
      .map((c) =>
        makeQuestion(
          `hm-${c.hanzi}`,
          'Chữ này có nghĩa là?',
          c.meanings[0] as string,
          all,
          `${c.hanzi} (${c.pinyin}): ${c.meanings.join('; ')}.`,
          rng,
          c.hanzi,
        ),
      )
      .filter(Boolean) as Question[]
  },
  'meaning-hanzi': (_step, rng) => {
    const list = RADICAL_CHARACTERS.map((h) => findCharacter(h)).filter((c): c is CharacterEntry => !!c)
    const all = list.map((c) => c.hanzi)
    return list
      .map((c) => makeQuestion(`mh-${c.hanzi}`, `Chữ nào có nghĩa "${c.meanings[0]}"?`, c.hanzi, all, `"${c.meanings[0]}" là ${c.hanzi} (${c.pinyin}).`, rng))
      .filter(Boolean) as Question[]
  },
  confusable: (_step, rng) =>
    hanziData.confusableSets
      .flatMap((set) => {
        const labels = set.items.map((i) => i.label)
        return set.items.flatMap((item) =>
          item.examples.map((e) =>
            makeQuestion(
              `cf-${set.id}-${e.hanzi}`,
              `${e.pinyin} (${e.meaningVi}) chứa bộ nào?`,
              item.label,
              labels,
              `${e.hanzi} chứa ${item.label}. ${set.noteVi}`,
              rng,
              e.hanzi,
            ),
          ),
        )
      })
      .filter(Boolean) as Question[],
  // Shared vocabulary library (sourced items only; distractors from the same category).
  'vocab-meaning': (step, rng) =>
    vocabPool(step)
      .map((v) => makeQuestion(`vm-${v.hanzi}`, 'Từ này có nghĩa là?', v.meaningVi, distractorsFor(v, step).map((x) => x.meaningVi), `${v.hanzi} (${v.pinyin}): ${v.meaningVi}.`, rng, v.hanzi))
      .filter(Boolean) as Question[],
  'meaning-vocab': (step, rng) =>
    vocabPool(step)
      .map((v) => makeQuestion(`mv-${v.hanzi}`, `Chọn chữ Hán cho "${v.meaningVi}"`, v.hanzi, distractorsFor(v, step).map((x) => x.hanzi), `"${v.meaningVi}" là ${v.hanzi} (${v.pinyin}).`, rng))
      .filter(Boolean) as Question[],
  'vocab-pinyin': (step, rng) =>
    vocabPool(step)
      .map((v) => makeQuestion(`vp-${v.hanzi}`, `Pinyin đúng của từ này (${v.meaningVi})?`, v.pinyin, distractorsFor(v, step).map((x) => x.pinyin), `${v.hanzi}: ${v.pinyin}.`, rng, v.hanzi))
      .filter(Boolean) as Question[],
  // One number at a time: recognise the value from the character, then its Pinyin (mastery questions).
  'number-focus': (step, rng) => {
    const target = numbersData.items.filter((n) => inRange(n.number, step))
    const pool = numbersData.items.filter((n) => (target.every((t) => t.number <= 10) ? n.number <= 10 : true))
    return target.flatMap((n) =>
      [
        makeQuestion(`nf-v-${n.number}`, 'Chữ này là số mấy?', String(n.number), pool.map((x) => String(x.number)), `${n.hanzi} (${n.pinyin}) là số ${n.number} — ${n.meaningVi}.`, rng, n.hanzi),
        makeQuestion(`nf-p-${n.number}`, `Chữ ${n.hanzi} đọc là?`, n.pinyin, pool.map((x) => x.pinyin), `${n.hanzi} đọc là ${n.pinyin}.`, rng),
      ]
        .filter((q): q is Question => !!q)
        .map((q) => ({ ...q, retry: true })),
    )
  },
  ...bankBuilders,
  ...dialogueBuilders,
  ...phraseBuilders,
  // Mixed topic review: draws from the topic's whole question bank, easiest types first, never the
  // same question type twice in a row when another type is available.
  'topic-review': (step, rng) => topicReview(step.topic ?? 'initials', step.count, rng),
  'stroke-count': (_step, rng) => {
    const list = RADICAL_CHARACTERS.map((h) => findCharacter(h)).filter((c): c is CharacterEntry => !!c && strokeCountOf(c.hanzi) !== undefined)
    const all = [...new Set(list.map((c) => String(strokeCountOf(c.hanzi))))]
    return list
      .map((c) =>
        makeQuestion(`sc-${c.hanzi}`, `Chữ ${c.hanzi} (${c.pinyin}) có bao nhiêu nét?`, String(strokeCountOf(c.hanzi)), all, `${c.hanzi} có ${strokeCountOf(c.hanzi)} nét. ${STROKE_DATA_CREDIT}.`, rng, c.hanzi),
      )
      .filter(Boolean) as Question[]
  },
}

// Hanzi recognition and confusable characters (catalogue and sets built from data only).
/** Library items for a vocabulary quiz step: the whole library, or one unit's vocabulary. */
function vocabPool(step: QuizStep) {
  return step.unit ? vocabLibrary.filter((v) => v.unitIds.includes(step.unit!)) : vocabLibrary
}
/** Distractors from the same unit when it is big enough, otherwise from the same category. */
function distractorsFor(v: VocabEntry, step: QuizStep) {
  const unit = vocabPool(step).filter((x) => x.hanzi !== v.hanzi && x.meaningVi !== v.meaningVi)
  return step.unit && unit.length >= 3 ? unit : sameCategory(v)
}

/** Same-category neighbours, so distractors look alike (characters vs characters, words vs words). */
function sameCategory(v: VocabEntry) {
  return vocabLibrary.filter((x) => x.category === v.category && x.hanzi !== v.hanzi && x.meaningVi !== v.meaningVi)
}

/**
 * Mixed topic review: an even share of every question type of the topic, ordered from recognition
 * (tier 1) to application (tier 3), and never the same type twice in a row when it can be avoided.
 */
export function topicReview(topic: ReviewTopic, count: number, rng: Rng): Question[] {
  const spec = TOPIC_REVIEWS[topic] as ReadonlyArray<readonly [QuizStep['generator'], 1 | 2 | 3]>
  const pools = shuffle(
    spec.map(([g, tier]) => ({ g, tier, qs: shuffle(builders[g]({ type: 'quiz', generator: g, count: 50 }, rng), rng) })).filter((p) => p.qs.length),
    rng,
  )
  // Quota: round-robin until `count` questions are reserved.
  const quota = new Map(pools.map((p) => [p.g, 0]))
  for (let k = 0, left = count; left > 0 && k < count * 4; k++) {
    const p = pools[k % pools.length]!
    if (quota.get(p.g)! < p.qs.length) {
      quota.set(p.g, quota.get(p.g)! + 1)
      left--
    }
  }
  const queue = pools.map((p) => ({ ...p, qs: p.qs.slice(0, quota.get(p.g)) })).filter((p) => p.qs.length)
  const out: Question[] = []
  let last = ''
  while (queue.some((p) => p.qs.length)) {
    const open = queue.filter((p) => p.qs.length)
    const left = open.reduce((n, p) => n + p.qs.length, 0)
    const candidates = open.filter((p) => p.g !== last)
    // A type holding more than half of what is left must go now, or a repeat becomes unavoidable later.
    const crowded = candidates.find((p) => p.qs.length * 2 > left)
    const pick = crowded ?? candidates.sort((a, b) => a.tier - b.tier || b.qs.length - a.qs.length)[0] ?? open[0]!
    out.push(pick.qs.shift()!)
    last = pick.g
  }
  return out
}

/** Builds up to `step.count` questions for a quiz step. */
export function buildQuiz(step: QuizStep, rng: Rng): Question[] {
  const qs = builders[step.generator](step, rng)
  return (step.generator === 'number-focus' || step.generator === 'topic-review' ? qs : shuffle(qs, rng)).slice(0, step.count)
}
