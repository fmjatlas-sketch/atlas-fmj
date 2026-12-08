import Image from 'next/image'
import Link from 'next/link'
import type { LaminaComRelacoes } from '@/lib/types'

export function LaminaCard({ lamina, tagHref }: { lamina: LaminaComRelacoes; tagHref?: (tag: string) => string }) {
  const href = tagHref ?? ((tag: string) => `/busca?q=${encodeURIComponent(tag)}`)
  const metaLine = [lamina.coloracao, lamina.aumento].filter(Boolean).join(' • ')

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md">
      <Link href={`/lamina/${lamina.id}`} className="relative block aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={lamina.imagem_principal_url || '/placeholder.svg'}
          alt={`Miniatura da lâmina ${lamina.titulo}`}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {lamina.numero_acervo && (
          <span className="absolute left-3 top-3 rounded bg-card/95 px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
            {lamina.numero_acervo}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-pretty text-lg font-semibold leading-snug">
            <Link href={`/lamina/${lamina.id}`} className="hover:text-primary">
              {lamina.titulo}
            </Link>
          </h3>
          {metaLine && <p className="text-sm text-muted-foreground">{metaLine}</p>}
        </div>
        {lamina.tags.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5" aria-label="Tags">
            {lamina.tags.map((tag) => (
              <li key={tag.id}>
                <Link
                  href={href(tag.nome)}
                  className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground hover:bg-primary hover:text-primary-foreground"
                >
                  #{tag.nome}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
