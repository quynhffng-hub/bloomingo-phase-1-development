import { Link } from 'react-router-dom'
import { Gauge, Play, VolumeX } from 'lucide-react'
import { paths } from '@/app/navigation'
import { Button } from '@/components/ui/Button'
import { hasAnyAudio } from '@/services/audio/audio'
import { isLowQualityVoice, pickVoice, RATE_MAX, RATE_MIN, speak, useSpeechPrefs, useSpeechVoices, VOICE_LABEL, VOICES, type SpeechStatus } from '@/services/audio/speech'
import { cn } from '@/utils/cn'

const REGION_LABEL = { mainland: 'Trung Quốc đại lục', generic: 'tiếng Trung', taiwan: 'Đài Loan' } as const
const SAMPLE = '你好' // from data/hsk1_sample.json

const NOTICE: Record<Exclude<SpeechStatus, 'ready' | 'loading'>, string> = {
  unsupported: 'Trình duyệt này không hỗ trợ đọc văn bản (Web Speech API), nên nút “Nghe” được ẩn. Hãy thử Chrome, Edge hoặc Safari bản mới.',
  'no-chinese-voice':
    'Thiết bị chưa có giọng đọc tiếng Trung, nên nút “Nghe” được ẩn. Hãy cài thêm giọng “Tiếng Trung (Trung Quốc đại lục)” trong phần cài đặt giọng nói / chuyển văn bản thành giọng nói của thiết bị, rồi tải lại trang.',
}

const LOW_QUALITY =
  'Thiết bị chỉ có giọng tổng hợp chất lượng thấp (như espeak-ng); giọng này có thể đọc sai chữ Hán và thanh điệu. Hãy dựa vào Pinyin và cài thêm giọng tiếng Trung (Trung Quốc đại lục) tốt hơn.'

/** Shown on learning pages when the device cannot read Chinese aloud, or only with a low-quality voice. */
export function SpeechSupportNotice({ className }: { className?: string }) {
  const { status, voices } = useSpeechVoices()
  const [prefs] = useSpeechPrefs()
  if (status === 'loading' || hasAnyAudio()) return null
  const current = status === 'ready' ? pickVoice(voices, prefs) : null
  if (status === 'ready' && !(current && isLowQualityVoice(current.name))) return null
  return (
    <div role="status" className={cn('flex items-start gap-3 rounded-2xl bg-butter-100 p-4 text-sm ring-1 ring-line', className)}>
      <VolumeX className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
      <p>
        {status === 'ready' ? LOW_QUALITY : NOTICE[status]}{' '}
        <Link to={paths.profile} className="font-semibold text-blossom-700 underline">
          Cài đặt giọng đọc
        </Link>
      </p>
    </div>
  )
}

/** Voice (female/male or a specific voice) and speaking-rate settings. */
export function SpeechSettings() {
  const { status, voices } = useSpeechVoices()
  const [prefs, setPrefs] = useSpeechPrefs()
  const current = pickVoice(voices, prefs)
  const genders = new Set(voices.map((v) => v.gender).filter(Boolean))
  const ready = status === 'ready'

  return (
    <div className="flex flex-col gap-3">
      {status === 'loading' && (
        <p role="status" className="text-xs text-ink-muted">
          Đang tìm giọng đọc trên thiết bị…
        </p>
      )}
      {(status === 'unsupported' || status === 'no-chinese-voice') && <p className="text-xs text-ink-muted">{NOTICE[status]}</p>}

      <div>
        <p id="voice-gender-label" className="mb-1.5 text-sm font-semibold">
          Giọng nam / nữ
        </p>
        <div role="radiogroup" aria-labelledby="voice-gender-label" className="flex flex-wrap gap-2">
          {VOICES.map((g) => {
            const available = genders.has(g)
            return (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={prefs.gender === g && !prefs.voiceURI}
                disabled={!available}
                onClick={() => setPrefs({ gender: g, voiceURI: null })}
                className={cn(
                  'rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition disabled:cursor-not-allowed disabled:opacity-50',
                  prefs.gender === g && !prefs.voiceURI ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink-muted ring-line hover:text-ink',
                )}
              >
                {VOICE_LABEL[g]}
              </button>
            )
          })}
        </div>
        {ready && genders.size < 2 && (
          <p className="mt-1 text-xs text-ink-muted">
            {genders.size === 0 ? 'Thiết bị không cho biết giọng nào là nam hay nữ' : `Thiết bị chỉ có ${VOICE_LABEL[[...genders][0]!].toLowerCase()} nhận diện được`} — bạn có thể chọn giọng cụ thể bên dưới.
          </p>
        )}
      </div>

      {ready && (
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-semibold">Giọng đọc</span>
          <select
            aria-label="Giọng đọc"
            value={prefs.voiceURI ?? ''}
            onChange={(e) => setPrefs({ voiceURI: e.target.value || null })}
            className="rounded-xl bg-surface px-3 py-2 ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
          >
            <option value="">Tự động (ưu tiên zh-CN)</option>
            {voices.map((v) => (
              <option key={v.uri} value={v.uri}>
                {v.name} · {REGION_LABEL[v.region]}
                {v.gender ? ` · ${v.gender === 'female' ? 'nữ' : 'nam'}` : ''}
              </option>
            ))}
          </select>
          {current && (
            <span className="text-xs text-ink-muted">
              Đang dùng: {current.name} ({current.lang}){current.region === 'taiwan' ? ' — giọng Đài Loan, phát âm có thể khác chuẩn đại lục.' : ''}
            </span>
          )}
          {current && isLowQualityVoice(current.name) && (
            <span role="note" className="rounded-xl bg-butter-100 px-3 py-2 text-xs">
              {LOW_QUALITY}
            </span>
          )}
        </label>
      )}

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="flex items-center gap-1.5 font-semibold">
          <Gauge className="size-4 text-ink-muted" aria-hidden="true" />
          Tốc độ đọc: {prefs.rate.toFixed(2).replace(/0$/, '')}×
        </span>
        <input
          type="range"
          min={RATE_MIN}
          max={RATE_MAX}
          step={0.05}
          value={prefs.rate}
          onChange={(e) => setPrefs({ rate: Number(e.target.value) })}
          aria-label="Tốc độ đọc"
          aria-valuetext={`${prefs.rate} lần`}
          className="accent-blossom-600"
        />
        <span className="flex justify-between text-xs text-ink-muted">
          <span>Chậm</span>
          <span>Bình thường</span>
          <span>Nhanh</span>
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="secondary" disabled={!ready && !hasAnyAudio()} onClick={() => void speak(SAMPLE, prefs).catch(() => undefined)}>
          <Play className="size-4" aria-hidden="true" />
          Nghe thử
        </Button>
        <span lang="zh-CN" className="font-hanzi text-ink-muted">
          {SAMPLE}
        </span>
      </div>
      <p className="text-xs text-ink-muted">
        Dùng giọng đọc có sẵn của thiết bị (Web Speech API), miễn phí, không cần tài khoản. Chất lượng phát âm tùy thiết bị — hãy coi đây là tham khảo, không thay giáo viên.
      </p>
    </div>
  )
}
