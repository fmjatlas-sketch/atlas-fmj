import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LaminaInteractive } from '@/components/didactic-panel'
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

  return <LaminaInteractive lamina={lamina} />
}
