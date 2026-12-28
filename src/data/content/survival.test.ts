import { describe, expect, it } from 'vitest'
import { resolveDialogue, resolveLine, situationDialogues, situationLines, SURVIVAL_SITUATIONS } from './survival'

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

  it('shows the smoothed translation and keeps the source one', () => {
    expect(resolveLine('onbu:onbu-238')).toMatchObject({ zh: '你要喝咖啡还是喝茶？', vi: 'Bạn muốn uống cà phê hay trà?', viSource: 'Bạn muốn uống trà hay là café?' })
    expect(resolveLine('class:1-0')).toMatchObject({ zh: '上课！', vi: 'Bắt đầu giờ học!', viSource: 'Vào học đi!' })
    expect(resolveLine('hsk1:2-2-1')?.viSource).toBeUndefined()
  })

  it('copies text from the source unchanged', () => {
    expect(resolveLine('hsk1:2-2-1')).toMatchObject({ zh: '不客气！', pinyin: expect.any(String), source: 'GTC-HSK1 bài 2' })
        expect(resolveLine('onbu:onbu-127')).toMatchObject({ zh: '我是越南人。' })
    expect(resolveLine('onbu:onbu-680')?.zh).toBe('这个词是什么意思？')
    expect(resolveLine('hsk1:99-1-0')).toBeNull()
    expect(resolveLine('class:1-99')).toBeNull()
    expect(resolveDialogue('hsk1:1-3')?.lines.map((l) => l.zh)).toEqual(['对不起！', '没关系！'])
  })
})
