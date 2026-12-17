import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LaminaInteractive } from '@/components/didactic-panel'
import { LaminaStudyTools } from '@/components/lamina-study-tools'
import { getLaminaPublicada, getLaminasPublicadasByCategoria } from '@/lib/data'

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

  const siblings = lamina.categoria_id ? await getLaminasPublicadasByCategoria(lamina.categoria_id) : []
  const idx = siblings.findIndex((item) => item.id === lamina.id)
  const prev = idx > 0 ? siblings[idx - 1] : null
  const next = idx !== -1 && idx < siblings.length - 1 ? siblings[idx + 1] : null

  return (
    <>
      <LaminaInteractive
        lamina={lamina}
        prevLamina={prev ? { id: prev.id, titulo: prev.titulo, numero_acervo: prev.numero_acervo } : null}
        nextLamina={next ? { id: next.id, titulo: next.titulo, numero_acervo: next.numero_acervo } : null}
      />
      <LaminaStudyTools lamina={lamina} />
    </>
  )
}
