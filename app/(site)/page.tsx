import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Microscope } from 'lucide-react'
import { LaminaCard } from '@/components/lamina-card'
import { HomeReviewSection } from '@/components/study-progress'
import { getCategorias, getLaminasPublicadas } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [categorias, laminas] = await Promise.all([getCategorias(), getLaminasPublicadas()])
  const destaque =
    laminas.find((l) => l.imagem_principal_url && l.numero_acervo.includes('42')) ??
    laminas.find((l) => l.imagem_principal_url) ??
    laminas[0] ??
    null
  const recentes = laminas.slice(0, 4)

  return (
    <div className="flex flex-col gap-10">
      <section className="grid overflow-hidden rounded-lg border border-border bg-card md:grid-cols-2">
        <div className="flex flex-col justify-center gap-5 p-6 md:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Acervo FMJ • {laminas.length} {laminas.length === 1 ? 'lâmina publicada' : 'lâminas publicadas'}
          </p>
          <h1 className="text-balance text-3xl font-bold leading-tight md:text-4xl">
            O laboratório de Histologia, aberto em qualquer tela.
          </h1>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
            Explore lâminas digitalizadas do acervo da Faculdade de Medicina de Jundiaí com zoom em alta resolução,
            marcações das estruturas e conteúdo didático preparado para o estudo.
          </p>
          {destaque ? (
            <Link
              href={`/lamina/${destaque.id}`}
              className="inline-flex w-fit items-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Abrir lâmina em destaque
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/admin"
              className="inline-flex w-fit items-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Acessar painel para publicar lâminas
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
        {destaque ? (
          <Link href={`/lamina/${destaque.id}`} className="group relative min-h-64 overflow-hidden bg-muted">
            <Image
              src={destaque.imagem_principal_url || '/placeholder.svg'}
              alt={`Lâmina em destaque: ${destaque.titulo}`}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute bottom-4 left-4 rounded-md bg-card/95 px-3 py-2 text-sm shadow-sm">
              {destaque.numero_acervo && <span className="font-mono font-semibold">{destaque.numero_acervo} — </span>}
              {destaque.titulo}
            </span>
          </Link>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 bg-secondary/40 p-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
              <Microscope className="size-7" aria-hidden="true" />
            </span>
            <p className="max-w-xs text-sm text-muted-foreground">
              As lâminas em revisão ficam guardadas como rascunho. Assim que forem publicadas na área administrativa,
              elas aparecerão aqui automaticamente.
            </p>
          </div>
        )}
      </section>

      <HomeReviewSection laminas={laminas} />

      <section aria-labelledby="sistemas" className="flex flex-col gap-4">
        <h2 id="sistemas" className="text-xl font-bold">
          Sistemas e Tecidos
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {categorias.map((categoria) => (
            <li key={categoria.id}>
              <Link
                href={`/sistema/${categoria.slug}`}
                className="flex items-center justify-between gap-3 rounded-md border border-border bg-card px-4 py-3 transition-colors hover:border-primary hover:text-primary"
              >
                <span className="font-medium">{categoria.nome}</span>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {categoria.total} {categoria.total === 1 ? 'lâmina' : 'lâminas'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="recentes" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="recentes" className="text-xl font-bold">
            Lâminas do acervo
          </h2>
          <Link href="/galeria" className="text-sm font-semibold text-primary hover:underline">
            Ver galeria completa
          </Link>
        </div>
        {recentes.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {recentes.map((lamina) => (
              <LaminaCard key={lamina.id} lamina={lamina} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border bg-card px-6 py-10 text-center text-muted-foreground">
            Nenhuma lâmina publicada ainda. Entre em{' '}
            <Link href="/admin" className="font-semibold text-primary hover:underline">
              Acesso Administrativo
            </Link>{' '}
            para adicionar fotos e publicar a primeira lâmina do acervo.
          </p>
        )}
      </section>
    </div>
  )
}
