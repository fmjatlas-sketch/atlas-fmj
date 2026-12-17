'use client'

import { useEffect, useState } from 'react'
import { BookmarkCheck } from 'lucide-react'
import { LaminaCard } from '@/components/lamina-card'
import { getSavedLaminaIds } from '@/lib/study-storage'
import { cn } from '@/lib/utils'
import type { LaminaComRelacoes } from '@/lib/types'

export function GaleriaClient({ laminas }: { laminas: LaminaComRelacoes[] }) {
  const [filter, setFilter] = useState<'todas' | 'salvas'>('todas')
  const [savedIds, setSavedIds] = useState<string[]>([])

  useEffect(() => {
    setSavedIds(getSavedLaminaIds())
  }, [])

  const ordenadas = [...laminas].sort((a, b) => a.numero_acervo.localeCompare(b.numero_acervo))
  const exibidas = filter === 'salvas' ? ordenadas.filter((l) => savedIds.includes(l.id)) : ordenadas

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('todas')}
          className={cn(
            'rounded-md border px-3.5 py-1.5 text-sm font-medium transition-colors',
            filter === 'todas'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-foreground hover:bg-accent',
          )}
        >
          Todas ({ordenadas.length})
        </button>

        <button
          type="button"
          onClick={() => setFilter('salvas')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-sm font-medium transition-colors',
            filter === 'salvas'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-foreground hover:bg-accent',
          )}
        >
          <BookmarkCheck className="size-4" aria-hidden="true" />
          Estudar mais tarde ({savedIds.length})
        </button>
      </div>

      {exibidas.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {exibidas.map((lamina) => (
            <LaminaCard key={lamina.id} lamina={lamina} onToggleSaved={setSavedIds} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Você ainda não salvou nenhuma lâmina em <strong>Estudar mais tarde</strong>. Clique no ícone de marcador nos cartões ou na página da lâmina.
        </div>
      )}
    </div>
  )
}
