'use client'

import { useEffect, useState } from 'react'
import { Bookmark, CheckCircle2 } from 'lucide-react'

const STUDIED_KEY = 'atlas-fmj-studied'
const REVIEW_LATER_KEY = 'atlas-fmj-review-later'
const SYNC_EVENT = 'atlas-fmj-progress-change'

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

function toggleId(key: string, id: string): string[] {
  const current = new Set(readIds(key))
  if (current.has(id)) current.delete(id)
  else current.add(id)
  const next = [...current]
  try {
    localStorage.setItem(key, JSON.stringify(next))
    window.dispatchEvent(new Event(SYNC_EVENT))
  } catch {
    // ignore storage errors
  }
  return next
}

function useStudyProgress() {
  const [studied, setStudied] = useState<string[]>([])
  const [reviewLater, setReviewLater] = useState<string[]>([])

  useEffect(() => {
    const sync = () => {
      setStudied(readIds(STUDIED_KEY))
      setReviewLater(readIds(REVIEW_LATER_KEY))
    }
    sync()
    window.addEventListener(SYNC_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(SYNC_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return {
    studied,
    reviewLater,
    toggleStudied: (id: string) => setStudied(toggleId(STUDIED_KEY, id)),
    toggleReviewLater: (id: string) => setReviewLater(toggleId(REVIEW_LATER_KEY, id)),
  }
}

export function StudyActions({ laminaId }: { laminaId: string }) {
  const { studied, reviewLater, toggleStudied, toggleReviewLater } = useStudyProgress()
  const isStudied = studied.includes(laminaId)
  const isReviewLater = reviewLater.includes(laminaId)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => toggleStudied(laminaId)}
        aria-pressed={isStudied}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
          isStudied
            ? 'border-emerald-600 bg-emerald-600 text-white hover:opacity-90'
            : 'border-border bg-card text-foreground hover:border-emerald-600 hover:text-emerald-700'
        }`}
      >
        <CheckCircle2 className="size-4" aria-hidden="true" />
        {isStudied ? 'Estudada' : 'Já estudei'}
      </button>

      <button
        type="button"
        onClick={() => toggleReviewLater(laminaId)}
        aria-pressed={isReviewLater}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
          isReviewLater
            ? 'border-amber-500 bg-amber-500 text-white hover:opacity-90'
            : 'border-border bg-card text-foreground hover:border-amber-500 hover:text-amber-600'
        }`}
      >
        <Bookmark className="size-4" aria-hidden="true" />
        {isReviewLater ? 'Salva p/ revisão' : 'Revisar depois'}
      </button>
    </div>
  )
}

export function SistemaProgressBar({ laminaIds }: { laminaIds: string[] }) {
  const { studied, reviewLater } = useStudyProgress()
  const total = laminaIds.length
  if (total === 0) return null

  const studiedCount = laminaIds.filter((id) => studied.includes(id)).length
  const reviewCount = laminaIds.filter((id) => reviewLater.includes(id)).length
  const percent = Math.round((studiedCount / total) * 100)

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-card px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="flex items-center gap-2 font-semibold text-foreground">
          <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" />
          Seu progresso neste sistema: {studiedCount} de {total} ({percent}%)
        </span>
        {reviewCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
            <Bookmark className="size-3.5" aria-hidden="true" />
            {reviewCount} {reviewCount === 1 ? 'lâmina' : 'lâminas'} para revisar depois
          </span>
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-emerald-600 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
