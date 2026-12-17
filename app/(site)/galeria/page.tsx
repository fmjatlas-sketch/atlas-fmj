export const dynamic = 'force-dynamic'

import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/breadcrumb'
import { GaleriaClient } from '@/components/galeria-client'
import { getLaminasPublicadas } from '@/lib/data'

export const metadata: Metadata = { title: 'Galeria' }

export default async function GaleriaPage() {
  const laminas = await getLaminasPublicadas()

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb items={[{ label: 'Início', href: '/' }, { label: 'Galeria' }]} />
      <header className="flex flex-col gap-1 rounded-lg border border-border bg-card px-6 py-5">
        <h1 className="text-2xl font-bold md:text-3xl">Galeria do Acervo</h1>
        <p className="text-muted-foreground">Todas as {laminas.length} lâminas publicadas, em ordem de número de acervo.</p>
      </header>
      <GaleriaClient laminas={laminas} />
    </div>
  )
}
