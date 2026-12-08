import Link from 'next/link'
import { Check } from 'lucide-react'
import type { LaminaComRelacoes } from '@/lib/types'

export function DidacticPanel({ lamina }: { lamina: LaminaComRelacoes }) {
  const ficha = [
    { label: 'Coloração', value: lamina.coloracao },
    { label: 'Nº da amostra', value: lamina.numero_acervo },
    { label: 'Órgão', value: lamina.orgao },
    { label: 'Plano de corte', value: lamina.plano_corte },
    { label: 'Material', value: lamina.tipo_material },
    { label: 'Aumento original', value: lamina.aumento },
  ].filter((item) => Boolean(item.value))

  return (
    <aside aria-labelledby="conteudo-didatico" className="flex flex-col gap-6 rounded-lg border border-border bg-card p-6">
      <h2 id="conteudo-didatico" className="border-b border-border pb-3 text-lg font-bold uppercase tracking-wide text-primary">
        Conteúdo Didático
      </h2>

      {lamina.descricao_didatica && (
        <section className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold">Descrição Didática</h3>
          <p className="whitespace-pre-line text-pretty leading-relaxed">{lamina.descricao_didatica}</p>
        </section>
      )}

      {lamina.estruturas_observaveis.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold">Estruturas Observáveis</h3>
          <ul className="flex flex-col gap-1.5">
            {lamina.estruturas_observaveis.map((estrutura) => (
              <li key={estrutura} className="flex items-start gap-2 leading-relaxed">
                <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                {estrutura}
              </li>
            ))}
          </ul>
        </section>
      )}

      {lamina.achados_principais && (
        <section className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold">Achados Principais</h3>
          <p className="whitespace-pre-line text-pretty leading-relaxed">{lamina.achados_principais}</p>
        </section>
      )}

      {ficha.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold">Ficha Técnica</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-md bg-muted p-4 text-sm">
            {ficha.map((item) => (
              <div key={item.label} className="contents">
                <dt className="text-muted-foreground">{item.label}</dt>
                <dd className="font-medium">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {lamina.tags.length > 0 && (
        <ul className="flex flex-wrap gap-2 border-t border-border pt-4" aria-label="Tags">
          {lamina.tags.map((tag) => (
            <li key={tag.id}>
              <Link
                href={`/busca?q=${encodeURIComponent(tag.nome)}`}
                className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                #{tag.nome}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
