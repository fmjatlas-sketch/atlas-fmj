'use client'

import { useEffect, useState } from 'react'
import { Bookmark, BookmarkCheck, CheckSquare, Eye, EyeOff, Square } from 'lucide-react'
import { getSavedLaminaIds, toggleSavedLaminaId } from '@/lib/study-storage'
import { cn } from '@/lib/utils'
import type { LaminaComRelacoes } from '@/lib/types'

const CHECKLIST_PREFIX = 'atlas_fmj_checklist_'

export function LaminaStudyTools({ lamina }: { lamina: LaminaComRelacoes }) {
  const [saved, setSaved] = useState(false)
  const [hideAnswer, setHideAnswer] = useState(false)
  const [checkedItems, setCheckedItems] = useState<string[]>([])

  const checklistKey = `${CHECKLIST_PREFIX}${lamina.id}`

  useEffect(() => {
    const syncSaved = () => setSaved(getSavedLaminaIds().includes(lamina.id))
    syncSaved()
    window.addEventListener('atlas-fmj-progress-change', syncSaved)
    window.addEventListener('storage', syncSaved)
    return () => {
      window.removeEventListener('atlas-fmj-progress-change', syncSaved)
      window.removeEventListener('storage', syncSaved)
    }
  }, [lamina.id])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(checklistKey)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) setCheckedItems(parsed.map(String))
      }
    } catch {
      // Ignora bloqueios de storage
    }
  }, [checklistKey])

  function handleToggleSave() {
    const next = toggleSavedLaminaId(lamina.id)
    setSaved(next.includes(lamina.id))
  }

  function handleToggleStructure(estrutura: string) {
    setCheckedItems((prev) => {
      const next = prev.includes(estrutura) ? prev.filter((item) => item !== estrutura) : [...prev, estrutura]
      try {
        window.localStorage.setItem(checklistKey, JSON.stringify(next))
      } catch {
        // Ignora bloqueios de storage
      }
      return next
    })
  }

  const estruturas = lamina.estruturas_observaveis ?? []
  const totalEstruturas = estruturas.length
  const totalMarcadas = estruturas.filter((e) => checkedItems.includes(e)).length
  const progresso = totalEstruturas > 0 ? Math.round((totalMarcadas / totalEstruturas) * 100) : 0

  return (
    <section
      aria-label="Ferramentas de estudo da lâmina"
      className="mt-8 flex flex-col gap-5 rounded-xl border border-border bg-card p-5 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2 className="text-base font-bold text-foreground">Modo de estudo</h2>
          <p className="text-xs text-muted-foreground">
            Pratique a identificação antes de conferir e salve lâminas para revisar depois.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleSave}
            className={cn(
              'inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors',
              saved
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-background text-foreground hover:bg-accent',
            )}
          >
            {saved ? (
              <>
                <BookmarkCheck className="size-4" aria-hidden="true" />
                Salva para estudar mais tarde
              </>
            ) : (
              <>
                <Bookmark className="size-4" aria-hidden="true" />
                Estudar mais tarde
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setHideAnswer((v) => !v)}
            className={cn(
              'inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors',
              hideAnswer
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-foreground hover:bg-accent',
            )}
          >
            {hideAnswer ? (
              <>
                <Eye className="size-4" aria-hidden="true" />
                Mostrar gabarito
              </>
            ) : (
              <>
                <EyeOff className="size-4" aria-hidden="true" />
                Ocultar gabarito
              </>
            )}
          </button>
        </div>
      </div>

      {hideAnswer ? (
        <div className="rounded-lg border border-dashed border-primary/40 bg-muted/40 p-6 text-center">
          <p className="text-sm font-semibold text-foreground">Gabarito oculto para treino prático</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Observe a lâmina e tente identificar as estruturas principais. Quando quiser conferir, clique em{' '}
            <strong className="text-foreground">Mostrar gabarito</strong>.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-border/80 bg-background p-4">
            <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Achados principais</h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground">
              {lamina.achados_principais || 'Nenhum achado principal cadastrado para esta lâmina.'}
            </p>
          </div>

          <div className="rounded-lg border border-border/80 bg-background p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                Checklist de estruturas
              </h3>
              {totalEstruturas > 0 && (
                <span className="text-xs font-semibold tabular-nums text-primary">
                  {totalMarcadas}/{totalEstruturas} ({progresso}%)
                </span>
              )}
            </div>

            {totalEstruturas > 0 ? (
              <>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${progresso}%` }}
                  />
                </div>
                <ul className="mt-3 flex flex-col gap-1.5">
                  {estruturas.map((estrutura) => {
                    const isChecked = checkedItems.includes(estrutura)
                    return (
                      <li key={estrutura}>
                        <button
                          type="button"
                          onClick={() => handleToggleStructure(estrutura)}
                          className={cn(
                            'flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors',
                            isChecked
                              ? 'bg-primary/10 font-medium text-foreground line-through decoration-primary/70'
                              : 'text-foreground hover:bg-accent',
                          )}
                        >
                          {isChecked ? (
                            <CheckSquare className="size-4 shrink-0 text-primary" aria-hidden="true" />
                          ) : (
                            <Square className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                          )}
                          <span>{estrutura}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Nenhuma estrutura listada nesta lâmina para checklist.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
