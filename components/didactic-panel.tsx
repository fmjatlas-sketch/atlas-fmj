import type { ReactNode } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import type { LaminaComRelacoes } from '@/lib/types'

const COLOR_CLASSES: Record<string, string> = {
  verde: 'text-emerald-700',
  vermelho: 'text-red-600',
  azul: 'text-blue-600',
  roxo: 'text-purple-700',
  rosa: 'text-pink-600',
  laranja: 'text-amber-600',
  cinza: 'text-muted-foreground',
}

const SIZE_CLASSES: Record<string, string> = {
  pequeno: 'text-xs',
  grande: 'text-lg',
  maior: 'text-xl font-semibold',
}

function renderInline(text: string, keyPrefix = 't'): ReactNode[] {
  const pattern =
    /\[cor=([a-z]+)\]([\s\S]*?)\[\/cor\]|\[tam=(pequeno|grande|maior)\]([\s\S]*?)\[\/tam\]|\*\*([^*]+)\*\*|\*([^*]+)\*/g
  const nodes: ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  let idx = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }

    const key = `${keyPrefix}-${idx++}`
    if (match[1] !== undefined && match[2] !== undefined) {
      const cls = COLOR_CLASSES[match[1]] ?? ''
      nodes.push(
        <span key={key} className={cls}>
          {renderInline(match[2], key)}
        </span>,
      )
    } else if (match[3] !== undefined && match[4] !== undefined) {
      const cls = SIZE_CLASSES[match[3]] ?? ''
      nodes.push(
        <span key={key} className={cls}>
          {renderInline(match[4], key)}
        </span>,
      )
    } else if (match[5] !== undefined) {
      nodes.push(
        <strong key={key} className="font-semibold text-foreground">
          {renderInline(match[5], key)}
        </strong>,
      )
    } else if (match[6] !== undefined) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(match[6], key)}
        </em>,
      )
    }

    lastIndex = pattern.lastIndex
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }

  return nodes
}

export function FormattedText({ text }: { text: string }) {
  const lines = text.split('\n')
  const blocks: ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i].trim()

    if (!line) {
      i++
      continue
    }

    if (/^[-•]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-•]\s+/, ''))
        i++
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc space-y-1.5 pl-5 leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ul-${i}-${idx}`)}</li>
          ))}
        </ul>,
      )
      continue
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i++
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal space-y-1.5 pl-5 leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ol-${i}-${idx}`)}</li>
          ))}
        </ol>,
      )
      continue
    }

    blocks.push(
      <p key={`p-${i}`} className="text-pretty leading-relaxed">
        {renderInline(line, `p-${i}`)}
      </p>,
    )
    i++
  }

  return <div className="flex flex-col gap-2.5">{blocks}</div>
}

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
          <FormattedText text={lamina.descricao_didatica} />
        </section>
      )}

      {lamina.estruturas_observaveis.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold">Estruturas Observáveis</h3>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 md:grid-cols-2">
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
          <FormattedText text={lamina.achados_principais} />
        </section>
      )}

      {ficha.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold">Ficha Técnica</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-md bg-muted p-4 text-sm sm:max-w-xl">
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
