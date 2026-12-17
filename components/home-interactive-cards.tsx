'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, BookmarkCheck, ClipboardCheck, Shuffle } from 'lucide-react'
import { getSavedLaminaIds } from '@/lib/study-storage'
import type { LaminaComRelacoes } from '@/lib/types'

type Props = {
  laminas: LaminaComRelacoes[]
}

export function HomeInteractiveCards({ laminas }: Props) {
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [hasVisitedBefore, setHasVisitedBefore] = useState(false)

  useEffect(() => {
    try {
      const visited = window.localStorage.getItem('atlas_fmj_visited')
      if (visited) setHasVisitedBefore(true)
      window.localStorage.setItem('atlas_fmj_visited', '1')
    } catch {
      // Ignora bloqueios de storage
    }
    setSavedIds(getSavedLaminaIds())
  }, [])

  const salvasLaminas = laminas.filter((l) => savedIds.includes(l.id))
  const aleatoria = laminas.length > 0 ? laminas[Math.floor(Math.random() * laminas.length)] : null

  return (
    <section aria-label="Atalhos de estudo" className="grid gap-4 md:grid-cols-3">
      <Link
        href="/simulado"
        className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
            <ClipboardCheck className="size-5" aria-hidden="true" />
          </span>
          <ArrowUpRight
            className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </div>

        <div>
          <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-primary">
            Simulado prático
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Teste sua identificação de lâminas e estruturas em ritmo de prova.
          </p>
        </div>

        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
          Abrir simulado →
        </span>
      </Link>

      <Link
        href={salvasLaminas.length > 0 ? `/lamina/${salvasLaminas[0].id}` : '/galeria'}
        className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
            <BookmarkCheck className="size-5" aria-hidden="true" />
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
            {salvasLaminas.length} {salvasLaminas.length === 1 ? 'lâmina' : 'lâminas'}
          </span>
        </div>

        <div>
          <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-primary">
            Estudar mais tarde
          </h2>
          {salvasLaminas.length > 0 ? (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              Próxima: <strong className="font-medium text-foreground">{salvasLaminas[0].titulo}</strong>
              {salvasLaminas.length > 1 ? ` (+${salvasLaminas.length - 1} salvas)` : ''}
            </p>
          ) : hasVisitedBefore ? (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Você ainda não deixou lâminas marcadas para depois. Veja a galeria para separar as suas.
            </p>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Marque lâminas durante seus estudos para voltar direto nelas depois.
            </p>
          )}
        </div>

        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
          {salvasLaminas.length > 0 ? 'Continuar salvas →' : 'Explorar galeria →'}
        </span>
      </Link>

      <Link
        href={aleatoria ? `/lamina/${aleatoria.id}` : '/galeria'}
        className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
            <Shuffle className="size-5" aria-hidden="true" />
          </span>
          <ArrowUpRight
            className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </div>

        <div>
          <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-primary">
            Treino rápido
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {aleatoria
              ? `Abra uma lâmina do acervo (${aleatoria.numero_acervo || aleatoria.titulo}) e tente identificar as estruturas.`
              : 'Abra lâminas do acervo para treinar a identificação microscópica.'}
          </p>
        </div>

        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
          Abrir lâmina →
        </span>
      </Link>
    </section>
  )
}'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, BookmarkCheck, ClipboardCheck, Shuffle } from 'lucide-react'
import { getSavedLaminaIds } from '@/lib/study-storage'
import type { LaminaComRelacoes } from '@/lib/types'

type Props = {
  laminas: LaminaComRelacoes[]
}

export function HomeInteractiveCards({ laminas }: Props) {
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [hasVisitedBefore, setHasVisitedBefore] = useState(false)

  useEffect(() => {
    try {
      const visited = window.localStorage.getItem('atlas_fmj_visited')
      if (visited) setHasVisitedBefore(true)
      window.localStorage.setItem('atlas_fmj_visited', '1')
    } catch {
      // Ignora bloqueios de storage
    }
    setSavedIds(getSavedLaminaIds())
  }, [])

  const salvasLaminas = laminas.filter((l) => savedIds.includes(l.id))
  const aleatoria = laminas.length > 0 ? laminas[Math.floor(Math.random() * laminas.length)] : null

  return (
    <section aria-label="Atalhos de estudo" className="grid gap-4 md:grid-cols-3">
      <Link
        href="/simulado"
        className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
            <ClipboardCheck className="size-5" aria-hidden="true" />
          </span>
          <ArrowUpRight
            className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </div>

        <div>
          <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-primary">
            Simulado prático
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Teste sua identificação de lâminas e estruturas em ritmo de prova.
          </p>
        </div>

        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
          Abrir simulado →
        </span>
      </Link>

      <Link
        href={salvasLaminas.length > 0 ? `/lamina/${salvasLaminas[0].id}` : '/galeria'}
        className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
            <BookmarkCheck className="size-5" aria-hidden="true" />
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
            {salvasLaminas.length} {salvasLaminas.length === 1 ? 'lâmina' : 'lâminas'}
          </span>
        </div>

        <div>
          <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-primary">
            Estudar mais tarde
          </h2>
          {salvasLaminas.length > 0 ? (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              Próxima: <strong className="font-medium text-foreground">{salvasLaminas[0].titulo}</strong>
              {salvasLaminas.length > 1 ? ` (+${salvasLaminas.length - 1} salvas)` : ''}
            </p>
          ) : hasVisitedBefore ? (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Você ainda não deixou lâminas marcadas para depois. Veja a galeria para separar as suas.
            </p>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Marque lâminas durante seus estudos para voltar direto nelas depois.
            </p>
          )}
        </div>

        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
          {salvasLaminas.length > 0 ? 'Continuar salvas →' : 'Explorar galeria →'}
        </span>
      </Link>

      <Link
        href={aleatoria ? `/lamina/${aleatoria.id}` : '/galeria'}
        className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-md"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
            <Shuffle className="size-5" aria-hidden="true" />
          </span>
          <ArrowUpRight
            className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        </div>

        <div>
          <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-primary">
            Treino rápido
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {aleatoria
              ? `Abra uma lâmina do acervo (${aleatoria.numero_acervo || aleatoria.titulo}) e tente identificar as estruturas.`
              : 'Abra lâminas do acervo para treinar a identificação microscópica.'}
          </p>
        </div>

        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
          Abrir lâmina →
        </span>
      </Link>
    </section>
  )
}
