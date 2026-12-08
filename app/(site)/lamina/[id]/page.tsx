import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumb } from '@/components/breadcrumb'
import { DidacticPanel } from '@/components/didactic-panel'
import { SlideViewer } from '@/components/slide-viewer'
import { getLaminaPublicada } from '@/lib/data'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const lamina = await getLaminaPublicada(id)
  if (!lamina) return { title: 'Lâmina não encontrada' }
  return {
    title: lamina.numero_acervo ? `${lamina.numero_acervo} — ${lamina.titulo}` : lamina.titulo,
    description: lamina.descricao_didatica || `Lâmina histológica de ${lamina.titulo} do acervo da FMJ.`,
  }
}

export default async function LaminaPage({ params }: Props) {
  const { id } = await params
  const lamina = await getLaminaPublicada(id)
  if (!lamina) notFound()

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Início', href: '/' },
          { label: lamina.categoria.nome, href: `/sistema/${lamina.categoria.slug}` },
          { label: lamina.orgao },
        ]}
      />

      <header className="flex flex-col gap-3 rounded-lg border border-border bg-card px-6 py-5 xl:flex-row xl:items-center xl:justify-between">
        <h1 className="text-balance text-2xl font-bold md:text-3xl">
          {lamina.numero_acervo ? `Lâmina ${lamina.numero_acervo} — ` : ''}
          {lamina.titulo}
        </h1>
        <ul className="flex flex-wrap gap-2 text-sm">
          {lamina.coloracao && (
            <li className="rounded-full bg-stain px-3 py-1 text-stain-foreground">Coloração: {lamina.coloracao}</li>
          )}
          {lamina.numero_acervo && <li className="rounded-full bg-muted px-3 py-1">Amostra: {lamina.numero_acervo}</li>}
          {lamina.orgao && (
            <li className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">Órgão: {lamina.orgao}</li>
          )}
        </ul>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <SlideViewer
          titulo={lamina.titulo}
          principal={{
            url: lamina.imagem_principal_url || '/placeholder.svg',
            legenda: 'Imagem principal',
            aumento: lamina.aumento || '4x',
            com_marcacao: false,
          }}
          complementares={lamina.imagens}
        />
        <DidacticPanel lamina={lamina} />
      </div>
    </div>
  )
}
