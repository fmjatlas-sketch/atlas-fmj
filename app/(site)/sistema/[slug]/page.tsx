export const dynamic = 'force-dynamic'

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { X } from 'lucide-react'
import { Breadcrumb } from '@/components/breadcrumb'
import { LaminaCard } from '@/components/lamina-card'
import { SistemaProgressBar } from '@/components/study-progress'
import { getCategoriaBySlug, getLaminasPublicadasByCategoria, groupByOrgao } from '@/lib/data'
import { cn } from '@/lib/utils'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ tag?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const categoria = await getCategoriaBySlug(slug)
  return { title: categoria?.nome ?? 'Sistema não encontrado' }
}

export default async function SistemaPage({ params, searchParams }: Props) {
  const [{ slug }, { tag }] = await Promise.all([params, searchParams])
  const categoria = await getCategoriaBySlug(slug)
  if (!categoria) notFound()

  const laminas = await getLaminasPublicadasByCategoria(categoria.id)
  const allTags = [...new Map(laminas.flatMap((l) => l.tags).map((t) => [t.nome, t])).values()].sort((a, b) =>
    a.nome.localeCompare(b.nome, 'pt-BR'),
  )
  const filtered = tag ? laminas.filter((l) => l.tags.some((t) => t.nome === tag)) : laminas
  const groups = groupByOrgao(filtered)
  const tagHref = (nome: string) => `/sistema/${slug}?tag=${encodeURIComponent(nome)}`

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb items={[{ label: 'Início', href: '/' }, { label: categoria.nome }]} />

      <header className="flex flex-col gap-2 rounded-lg border border-border bg-card px-6 py-5">
        <h1 className="text-balance text-2xl font-bold md:text-3xl">{categoria.nome}</h1>
        <p className="text-muted-foreground">
          {laminas.length} {laminas.length === 1 ? 'lâmina publicada' : 'lâminas publicadas'} em{' '}
          {groupByOrgao(laminas).length} {groupByOrgao(laminas).length === 1 ? 'órgão' : 'órgãos'}
        </p>
      </header>

      <SistemaProgressBar laminaIds={laminas.map((l) => l.id)} />

      {allTags.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Filtrar por tag</p>
          <ul className="flex flex-wrap gap-2">
            {allTags.map((t) => {
              const active = t.nome === tag
              return (
                <li key={t.id}>
                  <Link
                    href={active ? `/sistema/${slug}` : tagHref(t.nome)}
                    aria-pressed={active}
                    scroll={false}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm font-medium transition-colors',
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card hover:border-primary hover:text-primary',
                    )}
                  >
                    #{t.nome}
                    {active && <X className="size-3.5" aria-label="remover filtro" />}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {groups.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-card px-6 py-16 text-center">
          <p className="font-heading text-lg font-semibold">Nenhuma lâmina publicada ainda</p>
          <p className="mt-1 text-muted-foreground">As lâminas deste sistema aparecerão aqui assim que forem publicadas.</p>
        </div>
      ) : (
        groups.map(([orgao, items]) => (
          <section key={orgao} aria-labelledby={`orgao-${orgao}`} className="flex flex-col gap-4">
            <div className="flex items-baseline gap-3 border-b border-border pb-2">
              <h2 id={`orgao-${orgao}`} className="text-xl font-bold text-primary">
                {orgao}
              </h2>
              <span className="text-sm text-muted-foreground">
                {items.length} {items.length === 1 ? 'lâmina' : 'lâminas'}
              </span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {items.map((lamina) => (
                <LaminaCard key={lamina.id} lamina={lamina} tagHref={tagHref} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
