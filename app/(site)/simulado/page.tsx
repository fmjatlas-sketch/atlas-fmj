import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/breadcrumb'
import { SimuladoClient } from '@/components/simulado-client'
import { getCategorias, getLaminasPublicadas } from '@/lib/data'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Simulado Prático — Atlas Histológico FMJ',
  description: 'Treine a identificação de lâminas histológicas e suas principais características no Atlas da FMJ.',
}

export default async function SimuladoPage() {
  const [categorias, laminas] = await Promise.all([getCategorias(), getLaminasPublicadas()])

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb items={[{ label: 'Início', href: '/' }, { label: 'Simulado' }]} />

      <header className="flex flex-col gap-2 rounded-lg border border-border bg-card px-6 py-5">
        <h1 className="text-balance text-2xl font-bold md:text-3xl">Simulado de Histologia</h1>
        <p className="text-muted-foreground">
          Selecione os sistemas que deseja revisar, identifique cada lâmina sorteada e anote as características
          observadas para conferir o gabarito no final.
        </p>
      </header>

      <SimuladoClient categorias={categorias} laminas={laminas} />
    </div>
  )
}
