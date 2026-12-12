import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/breadcrumb'
import { ReviewPageClient } from '@/components/study-progress'
import { getLaminasPublicadas } from '@/lib/data'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Revisar Depois — Atlas Histológico FMJ',
  description: 'Lâminas salvas para revisão e progresso de estudo no Atlas Histológico da FMJ.',
}

export default async function RevisarPage() {
  const laminas = await getLaminasPublicadas()

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb items={[{ label: 'Início', href: '/' }, { label: 'Revisar depois' }]} />

      <header className="flex flex-col gap-2 rounded-lg border border-border bg-card px-6 py-5">
        <h1 className="text-balance text-2xl font-bold md:text-3xl">Minha Lista de Revisão</h1>
        <p className="text-muted-foreground">
          Acompanhe as lâminas que você marcou para revisar antes da prova prática e o seu progresso no acervo.
        </p>
      </header>

      <ReviewPageClient laminas={laminas} />
    </div>
  )
}
