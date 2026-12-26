import { z } from 'zod'
import manifestJson from '../../../data/audio_manifest.json'

/**
 * Pre-generated audio files (provider "file"). `npm run data:tts` can fill data/audio_manifest.json
 * from Google Cloud TTS later; while it is empty, speech falls back to the Web Speech API (speech.ts).
 * The API key is only used by the offline script and never reaches the client.
 */
export const VOICES = ['female', 'male'] as const
export type Voice = (typeof VOICES)[number]
export const VOICE_LABEL: Record<Voice, string> = { female: 'Giọng nữ', male: 'Giọng nam' }

const manifestSchema = z.object({
  meta: z.object({
    provider: z.string(),
    languageCode: z.string(),
    voices: z.object({ female: z.string().nullable(), male: z.string().nullable() }),
    generatedAt: z.string().nullable(),
    reviewStatus: z.enum(['machine-generated-unreviewed', 'reviewed']),
    note: z.string(),
  }),
  items: z.record(z.string(), z.object({ female: z.string().optional(), male: z.string().optional() })),
})
export type AudioManifest = z.infer<typeof manifestSchema>
export const audioManifest: AudioManifest = manifestSchema.parse(manifestJson)

export interface ResolvedAudio {
  src: string
  voice: Voice
  /** True when the preferred voice was missing and the other voice is used. */
  fallback: boolean
}

/** Finds the audio file for `text` in the preferred voice, falling back to the other voice. */
export function resolveAudio(text: string | null | undefined, voice: Voice, manifest: AudioManifest = audioManifest, base = import.meta.env.BASE_URL): ResolvedAudio | null {
  if (!text) return null
  const entry = manifest.items[text.trim()]
  if (!entry) return null
  const other: Voice = voice === 'female' ? 'male' : 'female'
  const pick = entry[voice] ? voice : entry[other] ? other : null
  if (!pick) return null
  return { src: `${base}audio/tts/${pick}/${entry[pick]}`, voice: pick, fallback: pick !== voice }
}

export const hasAnyAudio = (manifest: AudioManifest = audioManifest) => Object.keys(manifest.items).length > 0
