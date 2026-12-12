'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, Bookmark, CheckCircle2 } from 'lucide-react'
import { LaminaCard } from '@/components/lamina-card'
import type { LaminaComRelacoes } from '@/lib/types'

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
          <Link
            href="/revisar"
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-700 hover:bg-amber-500/25"
          >
            <Bookmark className="size-3.5" aria-hidden="true" />
            {reviewCount} {reviewCount === 1 ? 'lâmina' : 'lâminas'} para revisar depois
          </Link>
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

export function HomeReviewSection({ laminas }: { laminas: LaminaComRelacoes[] }) {
  const { reviewLater, studied } = useStudyProgress()
  const savedLaminas = laminas.filter((l) => reviewLater.includes(l.id))
  const studiedCount = laminas.filter((l) => studied.includes(l.id)).length

  if (savedLaminas.length === 0 && studiedCount === 0) return null

  return (
    <section aria-labelledby="revisar-depois-home" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bookmark className="size-5 text-amber-600" aria-hidden="true" />
          <h2 id="revisar-depois-home" className="text-xl font-bold">
            {savedLaminas.length > 0 ? 'Salvas para revisar depois' : 'Seu progresso de estudo'}
          </h2>
        </div>
        <Link href="/revisar" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          Ver lista completa ({savedLaminas.length})
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {savedLaminas.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {savedLaminas.slice(0, 4).map((lamina) => (
            <LaminaCard key={lamina.id} lamina={lamina} />
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-5 py-4 text-sm">
          <span className="flex items-center gap-2 font-medium text-foreground">
            <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" />
            Você já estudou {studiedCount} de {laminas.length} lâminas do acervo.
          </span>
          <Link href="/revisar" className="font-semibold text-primary hover:underline">
            Ver estudadas
          </Link>
        </div>
      )}
    </section>
  )
}

export function ReviewPageClient({ laminas }: { laminas: LaminaComRelacoes[] }) {
  const { studied, reviewLater, toggleStudied, toggleReviewLater } = useStudyProgress()
  const [tab, setTab] = useState<'revisar' | 'estudadas'>('revisar')

  const savedLaminas = laminas.filter((l) => reviewLater.includes(l.id))
  const studiedLaminas = laminas.filter((l) => studied.includes(l.id))
  const activeList = tab === 'revisar' ? savedLaminas : studiedLaminas
  const percent = laminas.length > 0 ? Math.round((studiedLaminas.length / laminas.length) * 100) : 0

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 rounded-lg border border-border bg-card px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" />
            Progresso geral no Atlas: {studiedLaminas.length} de {laminas.length} ({percent}%)
          </span>
          <span className="text-xs text-muted-foreground">Salvo automaticamente neste navegador</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'revisar'}
          onClick={() => setTab('revisar')}
          className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${
            tab === 'revisar'
              ? 'border-amber-500 bg-amber-500 text-white'
              : 'border-border bg-card text-foreground hover:border-amber-500'
          }`}
        >
          <Bookmark className="size-4" aria-hidden="true" />
          Revisar depois ({savedLaminas.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'estudadas'}
          onClick={() => setTab('estudadas')}
          className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${
            tab === 'estudadas'
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-border bg-card text-foreground hover:border-emerald-600'
          }`}
        >
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Já estudadas ({studiedLaminas.length})
        </button>
      </div>

      {activeList.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-card px-6 py-14 text-center">
          <p className="text-base font-semibold">
            {tab === 'revisar'
              ? 'Nenhuma lâmina marcada para revisar depois'
              : 'Nenhuma lâmina marcada como estudada ainda'}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Abra qualquer lâmina do acervo e clique em &ldquo;Revisar depois&rdquo; ou &ldquo;Já estudei&rdquo; para organizar seus estudos.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Explorar lâminas
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {activeList.map((lamina) => (
            <div key={lamina.id} className="flex flex-col gap-2">
              <LaminaCard lamina={lamina} />
              <div className="flex items-center justify-between gap-2 px-1">
                {tab === 'revisar' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleStudied(lamina.id)}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      {studied.includes(lamina.id) ? '✓ Estudada' : 'Marcar como estudada'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleReviewLater(lamina.id)}
                      className="text-xs font-medium text-muted-foreground hover:text-destructive hover:underline"
                    >
                      Remover
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleStudied(lamina.id)}
                    className="text-xs font-medium text-muted-foreground hover:text-destructive hover:underline"
                  >
                    Desmarcar estudada
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
