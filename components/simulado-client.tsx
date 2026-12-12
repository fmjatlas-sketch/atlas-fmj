'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  Flag,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import { FormattedText } from '@/components/didactic-panel'
import { SlideViewer } from '@/components/slide-viewer'
import type { Categoria, LaminaComRelacoes } from '@/lib/types'

type CategoriaComTotal = Categoria & { total: number }

type UserAnswer = {
  selectedLaminaId: string
  caracteristicas: string
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function SimuladoClient({
  categorias,
  laminas,
}: {
  categorias: CategoriaComTotal[]
  laminas: LaminaComRelacoes[]
}) {
  const categoriasDisponiveis = useMemo(
    () => categorias.filter((c) => c.total > 0),
    [categorias],
  )

  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup')
  const [selectedCategorias, setSelectedCategorias] = useState<string[]>(() =>
    categoriasDisponiveis.map((c) => c.id),
  )
  const [deck, setDeck] = useState<LaminaComRelacoes[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, UserAnswer>>({})

  const laminasDosTemas = useMemo(
    () => laminas.filter((l) => l.categoria_id && selectedCategorias.includes(l.categoria_id)),
    [laminas, selectedCategorias],
  )

  const selectOptions = useMemo(() => {
    const pool = deck.length > 0 ? deck : laminas
    return [...pool].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'))
  }, [deck, laminas])

  const laminaById = useMemo(() => {
    const map = new Map<string, LaminaComRelacoes>()
    for (const l of laminas) map.set(l.id, l)
    return map
  }, [laminas])

  const toggleCategoria = (id: string) => {
    setSelectedCategorias((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const startSimulado = () => {
    if (laminasDosTemas.length === 0) return
    setDeck(shuffleArray(laminasDosTemas))
    setAnswers({})
    setCurrentIndex(0)
    setPhase('running')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const restartSameThemes = () => {
    setDeck((prev) => shuffleArray(prev))
    setAnswers({})
    setCurrentIndex(0)
    setPhase('running')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const finishSimulado = () => {
    setPhase('result')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const updateCurrentAnswer = (laminaId: string, patch: Partial<UserAnswer>) => {
    setAnswers((prev) => ({
      ...prev,
      [laminaId]: {
        selectedLaminaId: prev[laminaId]?.selectedLaminaId ?? '',
        caracteristicas: prev[laminaId]?.caracteristicas ?? '',
        ...patch,
      },
    }))
  }

  // --- TELA 1: SELEÇÃO DE TEMAS ---
  if (phase === 'setup') {
    return (
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-bold">Escolha os temas do simulado</h2>
              <p className="text-sm text-muted-foreground">
                Todas as lâminas publicadas dos temas selecionados entrarão em ordem sorteada, sem limite de tempo.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSelectedCategorias(categoriasDisponiveis.map((c) => c.id))}
                className="rounded-md border border-border px-3 py-1.5 hover:border-primary hover:text-primary"
              >
                Selecionar todos
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategorias([])}
                className="rounded-md border border-border px-3 py-1.5 text-muted-foreground hover:border-primary hover:text-foreground"
              >
                Limpar
              </button>
            </div>
          </div>

          {categoriasDisponiveis.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Ainda não há lâminas publicadas no acervo para iniciar um simulado.
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categoriasDisponiveis.map((cat) => {
                const checked = selectedCategorias.includes(cat.id)
                return (
                  <li key={cat.id}>
                    <label
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-md border px-4 py-3 transition-colors ${
                        checked
                          ? 'border-primary bg-secondary/50 text-foreground'
                          : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCategoria(cat.id)}
                          className="size-4 accent-primary"
                        />
                        <span className="text-sm font-semibold text-foreground">{cat.nome}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                        {cat.total} {cat.total === 1 ? 'lâmina' : 'lâminas'}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          )}

          <div className="flex flex-col items-start justify-between gap-4 border-t border-border pt-4 sm:flex-row sm:items-center">
            <p className="text-sm text-muted-foreground">
              {laminasDosTemas.length > 0 ? (
                <>
                  <strong className="text-foreground">{laminasDosTemas.length}</strong>{' '}
                  {laminasDosTemas.length === 1 ? 'lâmina selecionada' : 'lâminas selecionadas'} para este simulado.
                </>
              ) : (
                'Selecione pelo menos um tema para começar.'
              )}
            </p>

            <button
              type="button"
              onClick={startSimulado}
              disabled={laminasDosTemas.length === 0}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="size-4" aria-hidden="true" />
              Iniciar simulado
            </button>
          </div>
        </section>
      </div>
    )
  }

  // --- TELA 2: SIMULADO EM ANDAMENTO ---
  if (phase === 'running') {
    const current = deck[currentIndex]
    const currentAnswer = answers[current.id] ?? { selectedLaminaId: '', caracteristicas: '' }
    const answeredCount = deck.filter((l) => Boolean(answers[l.id]?.selectedLaminaId)).length
    const progressPercent = Math.round(((currentIndex + 1) / deck.length) * 100)

    const cleanComplementares = current.imagens
      .filter((img) => !img.com_marcacao)
      .map((img, idx) => ({
        url: img.url,
        legenda: `Imagem ${idx + 2}`,
        aumento: img.aumento || '',
        com_marcacao: false,
      }))

    const sanitizedMarcacoes = (current.marcacoes ?? []).map((m, idx) => ({
      ...m,
      estrutura: `Pino ${idx + 1}`,
    }))

    return (
      <div className="flex flex-col gap-6">
        {/* Barra de progresso do simulado */}
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-card px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-primary-foreground tabular-nums">
                Lâmina {currentIndex + 1} de {deck.length}
              </span>
              <span className="text-xs text-muted-foreground">
                {answeredCount} de {deck.length} {answeredCount === 1 ? 'respondida' : 'respondidas'}
              </span>
            </div>

            <button
              type="button"
              onClick={finishSimulado}
              className="inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-card px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-secondary"
            >
              <Flag className="size-3.5" aria-hidden="true" />
              Finalizar simulado
            </button>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Visualizador da lâmina sem spoilers */}
        <SlideViewer
          key={current.id}
          titulo={`Lâmina ${currentIndex + 1} do simulado`}
          principal={{
            url: current.imagem_principal_url || '/placeholder.svg',
            legenda: 'Imagem principal',
            aumento: current.aumento || '4x',
            com_marcacao: false,
          }}
          complementares={cleanComplementares}
          marcacoes={sanitizedMarcacoes}
        />

        {/* Formulário de resposta */}
        <section className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6">
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Sua resposta — Lâmina {currentIndex + 1}
          </h2>

          <div className="flex flex-col gap-2">
            <label htmlFor="simulado-nome-lamina" className="text-sm font-semibold">
              Qual é o nome desta lâmina?
            </label>
            <select
              id="simulado-nome-lamina"
              value={currentAnswer.selectedLaminaId}
              onChange={(e) => updateCurrentAnswer(current.id, { selectedLaminaId: e.target.value })}
              className="h-11 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
            >
              <option value="">Selecione o nome da lâmina...</option>
              {selectOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.titulo}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="simulado-caracteristicas" className="text-sm font-semibold">
              5 características que você vê na lâmina{' '}
              <span className="font-normal text-muted-foreground">(opcional — pode escrever mais ou menos)</span>
            </label>
            <textarea
              id="simulado-caracteristicas"
              rows={6}
              value={currentAnswer.caracteristicas}
              onChange={(e) => updateCurrentAnswer(current.id, { caracteristicas: e.target.value })}
              placeholder={'1. \n2. \n3. \n4. \n5. '}
              className="rounded-md border border-input bg-card p-3 text-sm leading-relaxed outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => {
                setCurrentIndex((i) => Math.max(0, i - 1))
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Anterior
            </button>

            {currentIndex < deck.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setCurrentIndex((i) => Math.min(deck.length - 1, i + 1))
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Próxima lâmina
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finishSimulado}
                className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                <ClipboardCheck className="size-4" aria-hidden="true" />
                Finalizar e ver gabarito
              </button>
            )}
          </div>
        </section>
      </div>
    )
  }

  // --- TELA 3: RESULTADO E GABARITO ---
  const total = deck.length
  const acertos = deck.filter((l) => answers[l.id]?.selectedLaminaId === l.id).length
  const percentual = total > 0 ? Math.round((acertos / total) * 100) : 0

  return (
    <div className="flex flex-col gap-6">
      {/* Placar geral */}
      <section className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-6 md:flex-row md:items-center">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Simulado finalizado</p>
          <h2 className="text-2xl font-bold">
            Você acertou {acertos} de {total} {total === 1 ? 'lâmina' : 'lâminas'} ({percentual}%)
          </h2>
          <p className="text-sm text-muted-foreground">
            Confira abaixo o gabarito completo e compare as características que você escreveu com o conteúdo do Atlas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={restartSameThemes}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold hover:border-primary hover:text-primary"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Refazer mesmos temas
          </button>
          <button
            type="button"
            onClick={() => {
              setPhase('setup')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Novo simulado
          </button>
        </div>
      </section>

      {/* Revisão lâmina por lâmina */}
      <div className="flex flex-col gap-5">
        {deck.map((lamina, idx) => {
          const ans = answers[lamina.id]
          const chosen = ans?.selectedLaminaId ? laminaById.get(ans.selectedLaminaId) : null
          const isCorrect = ans?.selectedLaminaId === lamina.id

          return (
            <article
              key={lamina.id}
              className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5"
            >
              <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                    <Image
                      src={lamina.imagem_principal_url || '/placeholder.svg'}
                      alt={lamina.titulo}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Questão {idx + 1}
                      </span>
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="size-3.5" aria-hidden="true" />
                          Acertou
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2.5 py-0.5 text-xs font-semibold text-destructive">
                          <XCircle className="size-3.5" aria-hidden="true" />
                          {chosen ? 'Errou' : 'Não respondida'}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-foreground">
                      {lamina.numero_acervo ? `Lâmina ${lamina.numero_acervo} — ` : ''}
                      {lamina.titulo}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {[lamina.categoria.nome, lamina.orgao, lamina.coloracao].filter(Boolean).join(' • ')}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/lamina/${lamina.id}`}
                  target="_blank"
                  className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:border-primary hover:bg-secondary/40"
                >
                  Abrir lâmina
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              {/* Nome escolhido vs correto */}
              {!isCorrect && (
                <div className="rounded-md bg-muted/60 px-4 py-2.5 text-sm">
                  <span className="text-muted-foreground">Sua resposta: </span>
                  <strong className="text-foreground">{chosen ? chosen.titulo : 'Nenhuma lâmina selecionada'}</strong>
                </div>
              )}

              {/* Comparação das características */}
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/30 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Características que você escreveu
                  </h4>
                  {ans?.caracteristicas?.trim() ? (
                    <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                      {ans.caracteristicas}
                    </p>
                  ) : (
                    <p className="text-sm italic text-muted-foreground">
                      Você não escreveu características para esta lâmina.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 rounded-md border border-primary/25 bg-secondary/20 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-primary">
                    Gabarito do Atlas (para conferir)
                  </h4>

                  {lamina.estruturas_observaveis.length > 0 && (
                    <ul className="flex flex-col gap-1 text-sm">
                      {lamina.estruturas_observaveis.map((est) => (
                        <li key={est} className="flex items-start gap-2">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                          <span>{est}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {lamina.achados_principais && (
                    <div className="border-t border-border/70 pt-2 text-sm">
                      <p className="mb-1 text-xs font-semibold text-muted-foreground">Achados principais:</p>
                      <FormattedText text={lamina.achados_principais} />
                    </div>
                  )}

                  {lamina.estruturas_observaveis.length === 0 && !lamina.achados_principais && (
                    <p className="text-sm italic text-muted-foreground">
                      Abra a lâmina completa para consultar a descrição didática.
                    </p>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
