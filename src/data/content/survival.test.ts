import { describe, expect, it } from 'vitest'
import { resolveDialogue, resolveLine, situationDialogues, situationLines, SMOOTH_VI, sourceLine, SURVIVAL_SITUATIONS } from './survival'

describe('Tiếng Trung sinh tồn data', () => {
  it('every reference resolves to a sourced sentence with Pinyin and a Vietnamese translation', () => {
    for (const s of SURVIVAL_SITUATIONS) {
      for (const r of s.phrases) expect(resolveLine(r), `${s.id} ${r}`).not.toBeNull()
      for (const r of s.dialogues) expect(resolveDialogue(r), `${s.id} ${r}`).not.toBeNull()
      expect(situationLines(s).length).toBeGreaterThanOrEqual(6)
      expect(situationDialogues(s).length).toBeGreaterThanOrEqual(3)
      expect(new Set(s.phrases).size).toBe(s.phrases.length)
    }
    expect(new Set(SURVIVAL_SITUATIONS.map((s) => s.id)).size).toBe(SURVIVAL_SITUATIONS.length)
  })

  it('smoothed translations only replace the Vietnamese of sentences the module shows, keeping the source', () => {
    const used = new Set(SURVIVAL_SITUATIONS.flatMap((s) => [...situationLines(s), ...situationDialogues(s).flatMap((d) => d.lines)]).map((l) => l.ref))
    for (const [ref, vi] of Object.entries(SMOOTH_VI)) {
      expect(used.has(ref), ref).toBe(true)
      const src = sourceLine(ref)!
      expect(vi, ref).not.toBe(src.vi)
      expect(resolveLine(ref)).toEqual({ ...src, vi, viSource: src.vi })
    }
    expect(resolveLine('onbu:onbu-238')).toMatchObject({ zh: '你要喝咖啡还是喝茶？', vi: 'Bạn muốn uống cà phê hay trà?', viSource: 'Bạn muốn uống trà hay là café?' })
    expect(resolveLine('onbu:onbu-2')?.viSource).toBeUndefined()
  })

  it('copies text from the source unchanged', () => {
    expect(resolveLine('hsk1:2-2-1')).toMatchObject({ zh: '不客气！', pinyin: expect.any(String), source: 'GTC-HSK1 bài 2' })
    expect(sourceLine('class:1-0')).toMatchObject({ zh: '上课！', vi: 'Vào học đi!' })
    expect(resolveLine('onbu:onbu-127')).toMatchObject({ zh: '我是越南人。' })
    expect(resolveLine('onbu:onbu-680')?.zh).toBe('这个词是什么意思？')
    expect(resolveLine('hsk1:99-1-0')).toBeNull()
    expect(resolveLine('class:1-99')).toBeNull()
    expect(resolveDialogue('hsk1:1-3')?.lines.map((l) => l.zh)).toEqual(['对不起！', '没关系！'])
  })
})
