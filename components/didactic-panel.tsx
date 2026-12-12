'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { Check, ChevronLeft, ChevronRight, Eye, EyeOff, MapPin } from 'lucide-react'
import { Breadcrumb } from '@/components/breadcrumb'
import { SlideViewer } from '@/components/slide-viewer'
import { StudyActions } from '@/components/study-progress'
import type { LaminaComRelacoes, LaminaMarcacao } from '@/lib/types'

const REVIEW_STORAGE_KEY = 'atlas-fmj-review-mode'

export type LaminaNavItem = {
  id: string
  titulo: string
  numero_acervo: string
}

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

function normalizeKey(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
}

export function DidacticPanel({
  lamina,
  activeMarcacaoId,
  onSelectMarcacao,
  reviewMode = false,
  onReveal,
}: {
  lamina: LaminaComRelacoes
  activeMarcacaoId?: string | null
  onSelectMarcacao?: (marcacao: LaminaMarcacao) => void
  reviewMode?: boolean
  onReveal?: () => void
}) {
  const ficha = [
    { label: 'Coloração', value: lamina.coloracao },
    { label: 'Nº da amostra', value: lamina.numero_acervo },
    { label: 'Órgão', value: lamina.orgao },
    { label: 'Plano de corte', value: lamina.plano_corte },
    { label: 'Material', value: lamina.tipo_material },
    { label: 'Aumento original', value: lamina.aumento },
  ].filter((item) => Boolean(item.value))

  const marcacoes = lamina.marcacoes ?? []
  const findMarcacao = (estrutura: string) =>
    marcacoes.find((m) => normalizeKey(m.estrutura) === normalizeKey(estrutura))

  const extraMarcacoes = marcacoes.filter(
    (m) => !lamina.estruturas_observaveis.some((e) => normalizeKey(e) === normalizeKey(m.estrutura)),
  )

  const hasInteractive = marcacoes.length > 0

  return (
    <aside
      aria-labelledby="conteudo-didatico"
      className="relative flex flex-col gap-6 overflow-hidden rounded-lg border border-border bg-card p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <h2 id="conteudo-didatico" className="text-lg font-bold uppercase tracking-wide text-primary">
          Conteúdo Didático
        </h2>
        {reviewMode && onReveal && (
          <button
            type="button"
            onClick={onReveal}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Eye className="size-3.5" aria-hidden="true" />
            Revelar conteúdo
          </button>
        )}
      </div>

      <div
        aria-hidden={reviewMode}
        className={
          reviewMode
            ? 'pointer-events-none select-none blur-md transition-[filter] duration-300'
            : 'flex flex-col gap-6 transition-[filter] duration-300'
        }
      >
        <div className="flex flex-col gap-6">
          {lamina.descricao_didatica && (
            <section className="flex flex-col gap-2">
              <h3 className="text-lg font-semibold">Descrição Didática</h3>
              <FormattedText text={lamina.descricao_didatica} />
            </section>
          )}

          {(lamina.estruturas_observaveis.length > 0 || extraMarcacoes.length > 0) && (
            <section className="flex flex-col gap-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold">Estruturas Observáveis</h3>
                {hasInteractive && (
                  <span className="text-xs text-muted-foreground">
                    Clique nos itens com pino para localizar na lâmina
                  </span>
                )}
              </div>
              <ul className="grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-2">
                {lamina.estruturas_observaveis.map((estrutura) => {
                  const marcacao = findMarcacao(estrutura)
                  const isSelected = Boolean(marcacao && activeMarcacaoId === marcacao.id)

                  if (marcacao && onSelectMarcacao) {
                    return (
                      <li key={estrutura}>
                        <button
                          type="button"
                          onClick={() => onSelectMarcacao(marcacao)}
                          className={`group flex w-full items-start gap-2 rounded-md border px-2.5 py-1.5 text-left leading-relaxed transition-colors ${
                            isSelected
                              ? 'border-primary bg-secondary text-secondary-foreground'
                              : 'border-border/70 bg-muted/30 hover:border-primary hover:bg-secondary/50'
                          }`}
                        >
                          <MapPin className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                          <span className="flex-1 font-medium">{estrutura}</span>
                          <span className="mt-0.5 shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                            Ver na foto
                          </span>
                        </button>
                      </li>
                    )
                  }

                  return (
                    <li key={estrutura} className="flex items-start gap-2 px-1 py-1 leading-relaxed">
                      <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                      {estrutura}
                    </li>
                  )
                })}

                {extraMarcacoes.map((marcacao) => {
                  const isSelected = activeMarcacaoId === marcacao.id
                  return (
                    <li key={marcacao.id}>
                      <button
                        type="button"
                        onClick={() => onSelectMarcacao?.(marcacao)}
                        className={`group flex w-full items-start gap-2 rounded-md border px-2.5 py-1.5 text-left leading-relaxed transition-colors ${
                          isSelected
                            ? 'border-primary bg-secondary text-secondary-foreground'
                            : 'border-border/70 bg-muted/30 hover:border-primary hover:bg-secondary/50'
                        }`}
                      >
                        <MapPin className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                        <span className="flex-1 font-medium">{marcacao.estrutura}</span>
                        <span className="mt-0.5 shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                          Ver na foto
                        </span>
                      </button>
                    </li>
                  )
                })}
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
        </div>
      </div>

      {reviewMode && onReveal && (
        <div className="absolute inset-x-0 bottom-0 top-16 flex items-center justify-center bg-background/40 p-6">
          <div className="flex max-w-md flex-col items-center gap-3 rounded-lg border border-border bg-card/95 p-6 text-center shadow-lg backdrop-blur-sm">
            <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
              <EyeOff className="size-5" aria-hidden="true" />
            </span>
            <p className="text-base font-semibold">Modo Revisão ativo</p>
            <p className="text-sm text-muted-foreground">
              Tente identificar o órgão, a coloração e as principais estruturas na imagem antes de conferir a resposta.
            </p>
            <button
              type="button"
              onClick={onReveal}
              className="mt-1 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Eye className="size-4" aria-hidden="true" />
              Revelar Conteúdo Didático
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}

export function LaminaInteractive({
  lamina,
  prevLamina = null,
  nextLamina = null,
}: {
  lamina: LaminaComRelacoes
  prevLamina?: LaminaNavItem | null
  nextLamina?: LaminaNavItem | null
}) {
  const [focusedMarcacao, setFocusedMarcacao] = useState<LaminaMarcacao | null>(null)
  const [focusTrigger, setFocusTrigger] = useState(0)
  const [reviewMode, setReviewMode] = useState(false)

  useEffect(() => {
    try {
      if (sessionStorage.getItem(REVIEW_STORAGE_KEY) === '1') {
        setReviewMode(true)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const toggleReviewMode = () => {
    setReviewMode((prev) => {
      const next = !prev
      try {
        sessionStorage.setItem(REVIEW_STORAGE_KEY, next ? '1' : '0')
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  const handleSelect = (marcacao: LaminaMarcacao) => {
    setFocusedMarcacao(marcacao)
    setFocusTrigger((n) => n + 1)
  }

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb
        items={[
          { label: 'Início', href: '/' },
          { label: lamina.categoria.nome, href: `/sistema/${lamina.categoria.slug}` },
          { label: reviewMode ? 'Modo Revisão' : lamina.orgao },
        ]}
      />

      <header className="flex flex-col gap-4 rounded-lg border border-border bg-card px-6 py-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {reviewMode ? (
            <div className="flex flex-col gap-1">
              <h1 className="text-balance text-2xl font-bold text-primary md:text-3xl">
                Qual é esta lâmina?
              </h1>
              <p className="text-sm text-muted-foreground">
                Modo Revisão ativo — título, órgão e texto estão ocultos para teste.
              </p>
            </div>
          ) : (
            <h1 className="text-balance text-2xl font-bold md:text-3xl">
              {lamina.numero_acervo ? `Lâmina ${lamina.numero_acervo} — ` : ''}
              {lamina.titulo}
            </h1>
          )}

          <div className="flex flex-wrap items-center gap-2 text-sm">
            {!reviewMode && (
              <ul className="flex flex-wrap gap-2">
                {lamina.coloracao && (
                  <li className="rounded-full bg-stain px-3 py-1 text-stain-foreground">Coloração: {lamina.coloracao}</li>
                )}
                {lamina.numero_acervo && (
                  <li className="rounded-full bg-muted px-3 py-1">Amostra: {lamina.numero_acervo}</li>
                )}
                {lamina.orgao && (
                  <li className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">Órgão: {lamina.orgao}</li>
                )}
              </ul>
            )}

            <button
              type="button"
              onClick={toggleReviewMode}
              aria-pressed={reviewMode}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-semibold transition-colors ${
                reviewMode
                  ? 'border-primary bg-primary text-primary-foreground hover:opacity-90'
                  : 'border-primary/40 bg-card text-primary hover:bg-secondary'
              }`}
            >
              {reviewMode ? <Eye className="size-4" aria-hidden="true" /> : <EyeOff className="size-4" aria-hidden="true" />}
              {reviewMode ? 'Revelar resposta' : 'Modo Revisão'}
            </button>
          </div>
        </div>

        <div className="border-t border-border/70 pt-3">
          <StudyActions laminaId={lamina.id} />
        </div>
      </header>

      <SlideViewer
        titulo={lamina.titulo}
        principal={{
          url: lamina.imagem_principal_url || '/placeholder.svg',
          legenda: 'Imagem principal',
          aumento: lamina.aumento || '4x',
          com_marcacao: false,
        }}
        complementares={lamina.imagens}
        marcacoes={lamina.marcacoes ?? []}
        focusedMarcacao={focusedMarcacao}
        focusTrigger={focusTrigger}
        onSelectMarcacao={setFocusedMarcacao}
        reviewMode={reviewMode}
        onToggleReviewMode={toggleReviewMode}
      />

      <DidacticPanel
        lamina={lamina}
        activeMarcacaoId={focusedMarcacao?.id ?? null}
        onSelectMarcacao={handleSelect}
        reviewMode={reviewMode}
        onReveal={toggleReviewMode}
      />

      {(prevLamina || nextLamina) && (
        <nav
          aria-label="Navegação entre lâminas do sistema"
          className="grid gap-3 sm:grid-cols-2"
        >
          {prevLamina ? (
            <Link
              href={`/lamina/${prevLamina.id}`}
              className="group flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3.5 transition-colors hover:border-primary"
            >
              <ChevronLeft className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-primary" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Lâmina anterior
                </p>
                <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                  {reviewMode
                    ? 'Ver lâmina anterior'
                    : prevLamina.numero_acervo
                      ? `${prevLamina.numero_acervo} — ${prevLamina.titulo}`
                      : prevLamina.titulo}
                </p>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextLamina && (
            <Link
              href={`/lamina/${nextLamina.id}`}
              className="group flex items-center justify-end gap-3 rounded-lg border border-border bg-card px-4 py-3.5 text-right transition-colors hover:border-primary"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Próxima lâmina
                </p>
                <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                  {reviewMode
                    ? 'Ir para próxima lâmina'
                    : nextLamina.numero_acervo
                      ? `${nextLamina.numero_acervo} — ${nextLamina.titulo}`
                      : nextLamina.titulo}
                </p>
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>
          )}
        </nav>
      )}
    </div>
  )
}
