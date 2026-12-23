/**
 * Versioned localStorage. Every value is wrapped as { v, data }.
 * Missing, corrupt or old-version data is discarded and the fallback is used,
 * so a bad value can never break the page.
 */
const VERSION = 1
const PREFIX = 'fb:'

export function readStore<T>(key: string, validate: (raw: unknown) => T | null, fallback: T): T {
  try {
    const text = localStorage.getItem(PREFIX + key)
    if (!text) return fallback
    const parsed = JSON.parse(text) as { v?: number; data?: unknown }
    if (!parsed || parsed.v !== VERSION) throw new Error('version')
    return validate(parsed.data) ?? fallback
  } catch {
    try { localStorage.removeItem(PREFIX + key) } catch { /* storage unavailable */ }
    return fallback
  }
}

export function writeStore(key: string, data: unknown) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify({ v: VERSION, data })) } catch { /* private mode or quota */ }
}

export function clearStore() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k))
  } catch { /* storage unavailable */ }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
export const guards = { isObj }
