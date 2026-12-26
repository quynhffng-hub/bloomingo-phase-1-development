import type { z } from 'zod'

/**
 * Thin, defensive wrapper around localStorage.
 * Every read is validated; corrupt or missing data returns `null` so callers fall back to defaults.
 * Storage can be unavailable (private mode, blocked site data), so all access is guarded.
 */
export function readValidated<T>(key: string, schema: z.ZodType<T>): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return null
    const parsed = schema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Storage unavailable: nothing to remove.
  }
}
