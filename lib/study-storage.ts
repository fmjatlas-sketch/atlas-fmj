'use client'

const SAVED_LAMINAS_KEY = 'atlas_fmj_estudar_mais_tarde'
const SYNC_EVENT = 'atlas-fmj-progress-change'

export function getSavedLaminaIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(SAVED_LAMINAS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

export function setSavedLaminaIds(ids: string[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      SAVED_LAMINAS_KEY,
      JSON.stringify(Array.from(new Set(ids.map(String)))),
    )
    window.dispatchEvent(new Event(SYNC_EVENT))
  } catch {
    // Ignora bloqueios de storage
  }
}

export function toggleSavedLaminaId(id: string): string[] {
  const current = getSavedLaminaIds()
  const exists = current.includes(id)
  const next = exists ? current.filter((item) => item !== id) : [...current, id]
  setSavedLaminaIds(next)
  return next
}
