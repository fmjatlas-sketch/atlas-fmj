'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { getSavedLaminaIds, toggleSavedLaminaId } from '@/lib/study-storage'
import { cn } from '@/lib/utils'
import type { LaminaComRelacoes } from '@/lib/types'

export function LaminaCard({
  lamina,
  tagBasePath,
  onToggleSaved,
}: {
  lamina: LaminaComRelacoes
  tagBasePath?: string
  onToggleSaved?: (ids: string[]) => void
}) {
  const [saved, setSaved] = useState(false)
  const metaLine = [lamina.coloracao, lamina.aumento].filter(Boolean).join(' • ')

  const buildTagHref = (tag: string) => {
    const encoded = encodeURIComponent(tag)
    if (tagBasePath) {
      const separator = tagBasePath.includes('?') ? '&' : '?'
      return `${tagBasePath}${separator}tag=${encoded}`
    }
    return `/busca?q=${encoded}`
  }

  useEffect(() => {
    const sync = () => {
      const nextIds = getSavedLaminaIds()
      setSaved(nextIds.includes(lamina.id))
      onToggleSaved?.(nextIds)
    }
    sync()
    window.addEventListener('atlas-fmj-progress-change', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('atlas-fmj-progress-change', sync)
      window.removeEventListener('storage', sync)
    }
  }, [lamina.id, onToggleSaved])

  function handleSaveClick() {
    const next = toggleSavedLaminaId(lamina.id)
    setSaved(next.includes(lamina.id))
    onToggleSaved?.(next)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/lamina/${lamina.id}`} className="relative block aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={lamina.imagem_principal_url || '/placeholder.svg'}
          alt={`Miniatura da lâmina ${lamina.titulo}`}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {lamina.numero_acervo && (
          <span className="absolute left-3 top-3 rounded bg-card/95 px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
            {lamina.numero_acervo}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h3 className="text-pretty text-lg font-semibold leading-snug">
              <Link href={`/lamina/${lamina.id}`} className="hover:text-primary">
                {lamina.titulo}
              </Link>
            </h3>
            {metaLine && <p className="text-sm text-muted-foreground">{metaLine}</p>}
          </div>

          <button
            type="button"
            onClick={handleSaveClick}
            aria-label={saved ? 'Remover de estudar mais tarde' : 'Salvar para estudar mais tarde'}
            title={saved ? 'Salva para estudar mais tarde' : 'Estudar mais tarde'}
            className={cn(
              'inline-flex shrink-0 items-center justify-center rounded-md border p-2 transition-colors',
              saved
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground',
            )}
          >
            {saved ? (
              <BookmarkCheck className="size-4" aria-hidden="true" />
            ) : (
              <Bookmark className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {lamina.tags.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5" aria-label="Tags">
            {lamina.tags.map((tag) => (
              <li key={tag.id}>
                <Link
                  href={buildTagHref(tag.nome)}
                  className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground hover:bg-primary hover:text-primary-foreground"
                >
                  #{tag.nome}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
