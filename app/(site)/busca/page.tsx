export const dynamic = 'force-dynamic'

import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/breadcrumb'
import { LaminaCard } from '@/components/lamina-card'
import { searchLaminas } from '@/lib/data'

export const metadata: Metadata = { title: 'Busca' }

export default async function BuscaPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams
  const query = q.slice(0, 100)
  const results = await searchLaminas(query)

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb items={[{ label: 'Início', href: '/' }, { label: 'Busca' }]} />
      <header className="flex flex-col gap-1 rounded-lg border border-border bg-card px-6 py-5">
        <h1 className="text-balance text-2xl font-bold md:text-3xl">
          {query ? <>Resultados para “{query}”</> : 'Buscar no acervo'}
        </h1>
        <p className="text-muted-foreground">
          {query
            ? `${results.length} ${results.length === 1 ? 'lâmina encontrada' : 'lâminas encontradas'}`
            : 'Digite um título, órgão, número do acervo ou tag na barra de busca.'}
        </p>
      </header>
      {query && results.length === 0 && (
        <p className="rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Nenhuma lâmina corresponde à sua busca. Tente outro termo, como “Duodeno” ou “FMJ-042”.
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {results.map((lamina) => (
          <LaminaCard key={lamina.id} lamina={lamina} />
        ))}
      </div>
    </div>
  )
}
