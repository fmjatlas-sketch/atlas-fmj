'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import {
  ArrowLeft,
  Bold,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileEdit,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react'
import { FormattedText } from '@/components/didactic-panel'
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase'
import type { Categoria, LaminaMarcacao, LaminaStatus } from '@/lib/types'

type AdminImageItem = {
  id?: string
  url: string
  legenda: string
  aumento: string
  com_marcacao: boolean
  ordem: number
}

type AdminLamina = {
  id: string
  titulo: string
  numero_acervo: string
  categoria_id: string
  orgao: string
  tipo_material: string
  coloracao: string
  aumento: string
  plano_corte: string
  descricao_didatica: string
  estruturas_observaveis: string
  achados_principais: string
  imagem_principal_url: string
  marcacoes: LaminaMarcacao[]
  status: LaminaStatus
  tagsText: string
  imagens: AdminImageItem[]
}

const EMPTY_FORM: Omit<AdminLamina, 'id'> = {
  titulo: '',
  numero_acervo: '',
  categoria_id: '',
  orgao: '',
  tipo_material: '',
  coloracao: '',
  aumento: '',
  plano_corte: '',
  descricao_didatica: '',
  estruturas_observaveis: '',
  achados_principais: '',
  imagem_principal_url: '',
  marcacoes: [],
  status: 'rascunho',
  tagsText: '',
  imagens: [],
}

const TEXT_COLORS = [
  { key: 'verde', label: 'Verde FMJ', dot: 'bg-emerald-700' },
  { key: 'vermelho', label: 'Vermelho', dot: 'bg-red-600' },
  { key: 'azul', label: 'Azul', dot: 'bg-blue-600' },
  { key: 'roxo', label: 'Roxo (basófilo)', dot: 'bg-purple-700' },
  { key: 'rosa', label: 'Rosa (acidófilo)', dot: 'bg-pink-600' },
  { key: 'laranja', label: 'Laranja', dot: 'bg-amber-600' },
]

const ZOOM_OPTIONS = [
  { label: '1.5× (visão geral)', value: 1.5 },
  { label: '2.5× (médio)', value: 2.5 },
  { label: '3.5× (aproximado)', value: 3.5 },
  { label: '5× (detalhe)', value: 5 },
]

function parseMarcacoesClient(value: unknown): LaminaMarcacao[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item, idx) => ({
      id: String(item.id ?? `m-${idx}`),
      estrutura: String(item.estrutura ?? '').trim(),
      imagem_url: String(item.imagem_url ?? '').trim(),
      x: Number(item.x ?? 50),
      y: Number(item.y ?? 50),
      zoom: Number(item.zoom ?? 2.5),
    }))
    .filter((m) => Boolean(m.estrutura) && Boolean(m.imagem_url))
}

function parseEstruturasList(text: string): string[] {
  return text
    .split(/\r?\n|;/)
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)
}

function createPinId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `pin-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function RichTextField({
  label,
  value,
  onChange,
  placeholder,
  rows = 5,
}: {
  label: string
  value: string
  onChange: (next: string) => void
  placeholder: string
  rows?: number
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [showPreview, setShowPreview] = useState(false)

  const wrapSelection = (prefix: string, suffix: string, fallback: string) => {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end) || fallback
    const next = value.slice(0, start) + prefix + selected + suffix + value.slice(end)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length)
    })
  }

  const formatList = (ordered: boolean) => {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const lineStart = value.lastIndexOf('\n', start - 1) + 1
    const lineEndIdx = value.indexOf('\n', end)
    const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx
    const block = value.slice(lineStart, lineEnd)

    let formatted: string
    if (!block.trim()) {
      formatted = ordered ? '1. Tópico' : '- Tópico'
    } else {
      let counter = 1
      formatted = block
        .split('\n')
        .map((line) => {
          const clean = line.trim().replace(/^([-•]|\d+\.)\s+/, '')
          if (!clean) return line
          return ordered ? `${counter++}. ${clean}` : `- ${clean}`
        })
        .join('\n')
    }

    const next = value.slice(0, lineStart) + formatted + value.slice(lineEnd)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(lineStart, lineStart + formatted.length)
    })
  }

  const toolBtn =
    'inline-flex h-7 items-center justify-center rounded border border-transparent px-2 text-xs font-medium text-foreground transition-colors hover:border-border hover:bg-card'

  return (
    <div className="flex flex-col gap-1.5 md:col-span-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-semibold">{label}</label>
        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
            showPreview ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          }`}
        >
          <Eye className="size-3.5" />
          {showPreview ? 'Ocultar prévia' : 'Ver prévia'}
        </button>
      </div>

      <div className="overflow-hidden rounded-md border border-input bg-card focus-within:border-primary">
        <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/50 px-2 py-1.5">
          <button
            type="button"
            title="Negrito"
            onClick={() => wrapSelection('**', '**', 'texto em negrito')}
            className={toolBtn}
          >
            <Bold className="size-3.5" />
          </button>
          <button
            type="button"
            title="Itálico"
            onClick={() => wrapSelection('*', '*', 'texto em itálico')}
            className={toolBtn}
          >
            <Italic className="size-3.5" />
          </button>

          <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

          <button type="button" title="Lista com tópicos" onClick={() => formatList(false)} className={toolBtn}>
            <List className="size-3.5" />
          </button>
          <button type="button" title="Lista numerada" onClick={() => formatList(true)} className={toolBtn}>
            <ListOrdered className="size-3.5" />
          </button>

          <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

          <button
            type="button"
            title="Letra pequena"
            onClick={() => wrapSelection('[tam=pequeno]', '[/tam]', 'texto menor')}
            className={toolBtn}
          >
            A−
          </button>
          <button
            type="button"
            title="Letra grande"
            onClick={() => wrapSelection('[tam=grande]', '[/tam]', 'texto grande')}
            className={toolBtn}
          >
            A+
          </button>
          <button
            type="button"
            title="Subtítulo / letra maior"
            onClick={() => wrapSelection('[tam=maior]', '[/tam]', 'Subtítulo')}
            className={`${toolBtn} font-bold`}
          >
            A++
          </button>

          <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

          <div className="flex items-center gap-1 px-1" role="group" aria-label="Cor do texto">
            {TEXT_COLORS.map((c) => (
              <button
                key={c.key}
                type="button"
                title={`Cor: ${c.label}`}
                onClick={() => wrapSelection(`[cor=${c.key}]`, '[/cor]', 'texto colorido')}
                className="flex size-6 items-center justify-center rounded hover:bg-card"
              >
                <span className={`size-3.5 rounded-full ${c.dot} ring-1 ring-black/15`} />
              </button>
            ))}
          </div>
        </div>

        <textarea
          ref={textareaRef}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full resize-y bg-card p-3 text-sm outline-none"
        />
      </div>

      {showPreview && (
        <div className="rounded-md border border-dashed border-primary/40 bg-muted/30 p-4 text-sm">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Pré-visualização no site
          </p>
          {value.trim() ? (
            <FormattedText text={value} />
          ) : (
            <p className="text-xs italic text-muted-foreground">Digite algo acima para visualizar.</p>
          )}
        </div>
      )}
    </div>
  )
}

function InteractivePinEditor({
  principalUrl,
  principalAumento,
  imagens,
  estruturasText,
  marcacoes,
  onChange,
}: {
  principalUrl: string
  principalAumento: string
  imagens: AdminImageItem[]
  estruturasText: string
  marcacoes: LaminaMarcacao[]
  onChange: (next: LaminaMarcacao[]) => void
}) {
  const availableImages = useMemo(() => {
    const list: { url: string; label: string }[] = []
    if (principalUrl.trim()) {
      list.push({
        url: principalUrl.trim(),
        label: `Principal (${principalAumento || '4x'})`,
      })
    }
    imagens.forEach((img, idx) => {
      if (img.url.trim()) {
        list.push({
          url: img.url.trim(),
          label: `${img.legenda || `Extra ${idx + 1}`}${img.aumento ? ` (${img.aumento})` : ''}`,
        })
      }
    })
    return list
  }, [principalUrl, principalAumento, imagens])

  const estruturas = useMemo(() => parseEstruturasList(estruturasText), [estruturasText])
  const [selectedImageUrl, setSelectedImageUrl] = useState<string>(availableImages[0]?.url ?? '')
  const [estruturaInput, setEstruturaInput] = useState('')
  const [zoomInput, setZoomInput] = useState(2.5)
  const [warning, setWarning] = useState<string | null>(null)

  const activeImageUrl = availableImages.some((img) => img.url === selectedImageUrl)
    ? selectedImageUrl
    : (availableImages[0]?.url ?? '')

  const pinsOnActiveImage = marcacoes.filter((m) => m.imagem_url === activeImageUrl)

  const handleImageClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return
    const nome = estruturaInput.trim()
    if (!nome) {
      setWarning('Escolha uma estrutura abaixo ou digite o nome antes de clicar na foto.')
      return
    }
    setWarning(null)
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.max(0, Math.min(100, Math.round(((event.clientX - rect.left) / rect.width) * 1000) / 10))
    const y = Math.max(0, Math.min(100, Math.round(((event.clientY - rect.top) / rect.height) * 1000) / 10))

    const nextPin: LaminaMarcacao = {
      id: createPinId(),
      estrutura: nome,
      imagem_url: activeImageUrl,
      x,
      y,
      zoom: zoomInput,
    }
    onChange([...marcacoes, nextPin])
    setEstruturaInput('')
  }

  const removePin = (id: string) => {
    onChange(marcacoes.filter((m) => m.id !== id))
  }

  const updatePin = (id: string, patch: Partial<LaminaMarcacao>) => {
    onChange(marcacoes.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  }

  const getImageLabel = (url: string) => availableImages.find((img) => img.url === url)?.label ?? 'Imagem removida'

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-primary/30 bg-secondary/20 p-4 md:col-span-2">
      <div>
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-primary">
          <MapPin className="size-4" />
          Pinos Interativos — Clique na foto para marcar estruturas (opcional)
        </h3>
        <p className="text-xs text-muted-foreground">
          Marque qualquer estrutura em qualquer foto da lâmina. Quando o aluno clicar no nome da estrutura, o site abre a foto certa e dá zoom no ponto marcado.
        </p>
      </div>

      {availableImages.length === 0 ? (
        <p className="rounded-md border border-dashed border-border bg-card px-4 py-6 text-center text-xs text-muted-foreground">
          Envie pelo menos a Imagem Principal ou uma imagem complementar acima para começar a marcar pinos.
        </p>
      ) : (
        <>
          {/* Image selector tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Foto selecionada:</span>
            {availableImages.map((img) => {
              const count = marcacoes.filter((m) => m.imagem_url === img.url).length
              const isSelected = img.url === activeImageUrl
              return (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setSelectedImageUrl(img.url)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground hover:border-primary'
                  }`}
                >
                  {img.label}
                  {count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                        isSelected ? 'bg-white/20 text-primary-foreground' : 'bg-secondary text-primary'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Structure quick-select + custom input + zoom */}
          <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-3">
            {estruturas.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Clique numa estrutura da lista para selecionar:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {estruturas.map((est) => {
                    const alreadyPinned = marcacoes.some(
                      (m) => m.estrutura.trim().toLowerCase() === est.trim().toLowerCase(),
                    )
                    const isPicked = estruturaInput.trim().toLowerCase() === est.trim().toLowerCase()
                    return (
                      <button
                        key={est}
                        type="button"
                        onClick={() => {
                          setEstruturaInput(est)
                          setWarning(null)
                        }}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                          isPicked
                            ? 'border-primary bg-primary text-primary-foreground'
                            : alreadyPinned
                              ? 'border-primary/40 bg-secondary/60 text-primary'
                              : 'border-border bg-muted/40 text-foreground hover:border-primary'
                        }`}
                      >
                        {alreadyPinned && <MapPin className="size-3" />}
                        {est}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="grid gap-2 pt-1 sm:grid-cols-[1fr_180px]">
              <input
                type="text"
                value={estruturaInput}
                onChange={(e) => {
                  setEstruturaInput(e.target.value)
                  setWarning(null)
                }}
                placeholder="Nome da estrutura (ex: Camada de células de Purkinje)"
                className="h-9 rounded-md border border-input bg-card px-3 text-xs outline-none focus:border-primary"
              />
              <select
                value={zoomInput}
                onChange={(e) => setZoomInput(Number(e.target.value))}
                aria-label="Zoom ao clicar"
                className="h-9 rounded-md border border-input bg-card px-2.5 text-xs outline-none focus:border-primary"
              >
                {ZOOM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Zoom: {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {warning && <p className="text-xs font-medium text-destructive">{warning}</p>}
            {estruturaInput.trim() && (
              <p className="text-xs font-medium text-primary">
                Agora clique exatamente sobre &ldquo;{estruturaInput.trim()}&rdquo; na imagem abaixo para fixar o pino.
              </p>
            )}
          </div>

          {/* Clickable image canvas */}
          <div className="flex justify-center rounded-md border border-border bg-neutral-950/5 p-2">
            <div
              onClick={handleImageClick}
              className="relative inline-block max-w-full cursor-crosshair select-none overflow-hidden rounded"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImageUrl}
                alt="Clique para adicionar um pino"
                draggable={false}
                className="block max-h-[440px] w-auto max-w-full object-contain"
              />
              {pinsOnActiveImage.map((pin, idx) => (
                <div
                  key={pin.id}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%`, transform: 'translate(-50%, -50%)' }}
                  className="group absolute z-10"
                >
                  <button
                    type="button"
                    onClick={() => removePin(pin.id)}
                    title={`${pin.estrutura} (clique para remover)`}
                    className="flex size-6 items-center justify-center rounded-full border-2 border-white bg-primary text-[11px] font-bold text-primary-foreground shadow-md transition-transform hover:scale-110 hover:bg-destructive"
                  >
                    {idx + 1}
                  </button>
                  <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap rounded bg-card/95 px-2 py-0.5 text-[11px] font-semibold text-foreground shadow">
                    {pin.estrutura}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* List of all pins across all images */}
          {marcacoes.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Pinos cadastrados nesta lâmina ({marcacoes.length})
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {marcacoes.map((pin) => (
                  <div
                    key={pin.id}
                    className="flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedImageUrl(pin.imagem_url)}
                      title="Ver na foto"
                      className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <MapPin className="size-3.5" />
                    </button>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <input
                        type="text"
                        value={pin.estrutura}
                        onChange={(e) => updatePin(pin.id, { estrutura: e.target.value })}
                        className="h-7 rounded border border-input bg-card px-2 text-xs font-medium outline-none focus:border-primary"
                      />
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="truncate">{getImageLabel(pin.imagem_url)}</span>
                        <span>•</span>
                        <select
                          value={pin.zoom}
                          onChange={(e) => updatePin(pin.id, { zoom: Number(e.target.value) })}
                          className="rounded border border-input bg-card px-1 py-0.5 text-[11px] text-foreground"
                        >
                          {ZOOM_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.value}×
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePin(pin.id)}
                      aria-label={`Remover pino ${pin.estrutura}`}
                      className="rounded p-1 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function sanitizeFileName(name: string) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .toLowerCase()
}

export function AdminDashboard() {
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [signingIn, setSigningIn] = useState(false)

  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [laminas, setLaminas] = useState<AdminLamina[]>([])
  const [dataLoading, setDataLoading] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  // Filters
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'todos' | LaminaStatus>('todos')
  const [categoriaFilter, setCategoriaFilter] = useState<string>('todas')

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [form, setForm] = useState<Omit<AdminLamina, 'id'>>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [uploadingMain, setUploadingMain] = useState(false)
  const [uploadingMarked, setUploadingMarked] = useState(false)
  const [uploadingExtra, setUploadingExtra] = useState(false)

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured) return
    setDataLoading(true)
    try {
      const supabase = getSupabaseBrowserClient()
      const [{ data: cats, error: catErr }, { data: rows, error: lamErr }] = await Promise.all([
        supabase.from('categorias').select('id, nome, slug, ordem').order('ordem', { ascending: true }),
        supabase
          .from('laminas')
          .select(
            `
            *,
            laminas_imagens (id, lamina_id, url, legenda, aumento, com_marcacao, ordem),
            laminas_tags (tags (id, nome))
          `,
          )
          .order('numero_acervo', { ascending: true }),
      ])

      if (catErr) throw catErr
      if (lamErr) throw lamErr

      setCategorias(
        (cats ?? []).map((c) => ({
          id: String(c.id),
          nome: c.nome,
          slug: c.slug,
          ordem: Number(c.ordem ?? 0),
        })),
      )

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapped: AdminLamina[] = (rows ?? []).map((row: any) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const tagNames: string[] = (row.laminas_tags ?? [])
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((lt: any) => lt.tags?.nome)
          .filter(Boolean)

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const imagens: AdminImageItem[] = (row.laminas_imagens ?? [])
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((img: any) => ({
            id: String(img.id),
            url: img.url ?? '',
            legenda: img.legenda ?? '',
            aumento: img.aumento ?? '',
            com_marcacao: Boolean(img.com_marcacao),
            ordem: Number(img.ordem ?? 0),
          }))
          .sort((a: AdminImageItem, b: AdminImageItem) => a.ordem - b.ordem)

        return {
          id: String(row.id),
          titulo: row.titulo ?? '',
          numero_acervo: row.numero_acervo ?? '',
          categoria_id: row.categoria_id ? String(row.categoria_id) : '',
          orgao: row.orgao ?? '',
          tipo_material: row.tipo_material ?? '',
          coloracao: row.coloracao ?? '',
          aumento: row.aumento ?? '',
          plano_corte: row.plano_corte ?? '',
          descricao_didatica: row.descricao_didatica ?? '',
          estruturas_observaveis: row.estruturas_observaveis ?? '',
          achados_principais: row.achados_principais ?? '',
          imagem_principal_url: row.imagem_principal_url ?? '',
          marcacoes: parseMarcacoesClient(row.marcacoes),
          status: row.status === 'publicado' ? 'publicado' : 'rascunho',
          tagsText: tagNames.join(', '),
          imagens,
        }
      })

      setLaminas(mapped)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao carregar dados do Supabase.'
      setFeedback({ type: 'error', message: msg })
    } finally {
      setDataLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false)
      return
    }
    const supabase = getSupabaseBrowserClient()
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => {
      sub.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (session) {
      loadData()
    }
  }, [session, loadData])

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()
    setAuthError(null)
    setSigningIn(true)
    try {
      const supabase = getSupabaseBrowserClient()
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) {
        setAuthError('E-mail ou senha inválidos. Verifique suas credenciais.')
      }
    } catch {
      setAuthError('Não foi possível conectar ao serviço de autenticação.')
    } finally {
      setSigningIn(false)
    }
  }

  const handleLogout = async () => {
    const supabase = getSupabaseBrowserClient()
    await supabase.auth.signOut()
    setSession(null)
    setIsFormOpen(false)
    setEditingId(null)
  }

  const uploadToStorage = async (file: File, prefix: string): Promise<string> => {
    const supabase = getSupabaseBrowserClient()
    const cleanName = sanitizeFileName(file.name)
    const path = `${prefix}/${Date.now()}-${cleanName}`
    const { error } = await supabase.storage.from('laminas').upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    })
    if (error) throw error
    const { data } = supabase.storage.from('laminas').getPublicUrl(path)
    return data.publicUrl
  }

  const handleMainImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploadingMain(true)
    setFeedback(null)
    try {
      const prefix = sanitizeFileName(form.numero_acervo || form.titulo || 'principal')
      const url = await uploadToStorage(file, prefix)
      setForm((prev) => ({ ...prev, imagem_principal_url: url }))
      setFeedback({ type: 'success', message: 'Imagem principal enviada com sucesso!' })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao enviar imagem.'
      setFeedback({ type: 'error', message: `Falha no upload: ${msg}` })
    } finally {
      setUploadingMain(false)
      event.target.value = ''
    }
  }

  const handleMarkedImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploadingMarked(true)
    setFeedback(null)
    try {
      const prefix = sanitizeFileName(form.numero_acervo || form.titulo || 'marcada')
      const url = await uploadToStorage(file, `${prefix}/setas`)
      setForm((prev) => {
        const existingIdx = prev.imagens.findIndex((img) => img.com_marcacao)
        const nextItem: AdminImageItem = {
          url,
          legenda: 'Imagem com setas/marcações',
          aumento: prev.aumento || '4x',
          com_marcacao: true,
          ordem: 1,
        }
        if (existingIdx !== -1) {
          const next = [...prev.imagens]
          next[existingIdx] = { ...next[existingIdx], url }
          return { ...prev, imagens: next }
        }
        return { ...prev, imagens: [nextItem, ...prev.imagens] }
      })
      setFeedback({ type: 'success', message: 'Imagem com setas/marcações enviada com sucesso!' })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao enviar imagem com setas.'
      setFeedback({ type: 'error', message: `Falha no upload: ${msg}` })
    } finally {
      setUploadingMarked(false)
      event.target.value = ''
    }
  }

  const handleExtraImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    if (files.length === 0) return
    setUploadingExtra(true)
    setFeedback(null)
    try {
      const prefix = sanitizeFileName(form.numero_acervo || form.titulo || 'complementar')
      const uploaded: AdminImageItem[] = []
      for (let i = 0; i < files.length; i++) {
        const url = await uploadToStorage(files[i], `${prefix}/extra`)
        uploaded.push({
          url,
          legenda: files[i].name.replace(/\.[^.]+$/, ''),
          aumento: '40x',
          com_marcacao: false,
          ordem: form.imagens.length + i + 1,
        })
      }
      setForm((prev) => ({ ...prev, imagens: [...prev.imagens, ...uploaded] }))
      setFeedback({ type: 'success', message: `${uploaded.length} imagem(ns) complementar(es) enviada(s)!` })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao enviar imagem complementar.'
      setFeedback({ type: 'error', message: `Falha no upload: ${msg}` })
    } finally {
      setUploadingExtra(false)
      event.target.value = ''
    }
  }

  const openNewForm = () => {
    setEditingId(null)
    setForm({ ...EMPTY_FORM, categoria_id: categorias[0]?.id ?? '' })
    setFeedback(null)
    setIsFormOpen(true)
  }

  const openEditForm = (lamina: AdminLamina) => {
    setEditingId(lamina.id)
    setForm({
      titulo: lamina.titulo,
      numero_acervo: lamina.numero_acervo,
      categoria_id: lamina.categoria_id,
      orgao: lamina.orgao,
      tipo_material: lamina.tipo_material,
      coloracao: lamina.coloracao,
      aumento: lamina.aumento,
      plano_corte: lamina.plano_corte,
      descricao_didatica: lamina.descricao_didatica,
      estruturas_observaveis: lamina.estruturas_observaveis,
      achados_principais: lamina.achados_principais,
      imagem_principal_url: lamina.imagem_principal_url,
      marcacoes: lamina.marcacoes.map((m) => ({ ...m })),
      status: lamina.status,
      tagsText: lamina.tagsText,
      imagens: lamina.imagens.map((img) => ({ ...img })),
    })
    setFeedback(null)
    setIsFormOpen(true)
  }

  const handleSave = async (targetStatus: LaminaStatus) => {
    if (!form.titulo.trim()) {
      setFeedback({ type: 'error', message: 'Informe pelo menos o título da lâmina.' })
      return
    }
    setSaving(true)
    setFeedback(null)
    try {
      const supabase = getSupabaseBrowserClient()
      const validUrls = new Set(
        [form.imagem_principal_url.trim(), ...form.imagens.map((i) => i.url.trim())].filter(Boolean),
      )
      const cleanedMarcacoes = form.marcacoes.filter((m) => m.estrutura.trim() && validUrls.has(m.imagem_url))

      const payload = {
        titulo: form.titulo.trim(),
        numero_acervo: form.numero_acervo.trim() || null,
        categoria_id: form.categoria_id || null,
        orgao: form.orgao.trim() || null,
        tipo_material: form.tipo_material.trim() || null,
        coloracao: form.coloracao.trim() || null,
        aumento: form.aumento.trim() || null,
        plano_corte: form.plano_corte.trim() || null,
        descricao_didatica: form.descricao_didatica.trim() || null,
        estruturas_observaveis: form.estruturas_observaveis.trim() || null,
        achados_principais: form.achados_principais.trim() || null,
        imagem_principal_url: form.imagem_principal_url.trim() || null,
        marcacoes: cleanedMarcacoes,
        status: targetStatus,
        updated_at: new Date().toISOString(),
      }

      let laminaId = editingId
      if (editingId) {
        const { error } = await supabase.from('laminas').update(payload).eq('id', editingId)
        if (error) throw error
      } else {
        const { data, error } = await supabase.from('laminas').insert(payload).select('id').single()
        if (error) throw error
        laminaId = String(data.id)
      }

      if (!laminaId) throw new Error('ID da lâmina não retornado.')

      // Sync complementary & marked images
      const { error: delImgErr } = await supabase.from('laminas_imagens').delete().eq('lamina_id', laminaId)
      if (delImgErr) throw delImgErr

      const validImages = form.imagens.filter((img) => img.url.trim())
      if (validImages.length > 0) {
        const { error: insImgErr } = await supabase.from('laminas_imagens').insert(
          validImages.map((img, idx) => ({
            lamina_id: laminaId,
            url: img.url.trim(),
            legenda: img.legenda.trim() || `Imagem complementar ${idx + 1}`,
            aumento: img.aumento.trim() || null,
            com_marcacao: Boolean(img.com_marcacao),
            ordem: idx + 1,
          })),
        )
        if (insImgErr) throw insImgErr
      }

      // Sync tags
      const { error: delTagErr } = await supabase.from('laminas_tags').delete().eq('lamina_id', laminaId)
      if (delTagErr) throw delTagErr

      const tagNames = [
        ...new Set(
          form.tagsText
            .split(',')
            .map((t) => t.replace(/^#/, '').trim())
            .filter(Boolean),
        ),
      ]

      if (tagNames.length > 0) {
        const { error: upsertErr } = await supabase
          .from('tags')
          .upsert(
            tagNames.map((nome) => ({ nome })),
            { onConflict: 'nome' },
          )
        if (upsertErr) throw upsertErr

        const { data: tagRows, error: fetchTagErr } = await supabase
          .from('tags')
          .select('id, nome')
          .in('nome', tagNames)
        if (fetchTagErr) throw fetchTagErr

        if (tagRows && tagRows.length > 0) {
          const { error: linkErr } = await supabase.from('laminas_tags').insert(
            tagRows.map((t) => ({
              lamina_id: laminaId,
              tag_id: t.id,
            })),
          )
          if (linkErr) throw linkErr
        }
      }

      await loadData()
      setIsFormOpen(false)
      setEditingId(null)
      setFeedback({
        type: 'success',
        message:
          targetStatus === 'publicado'
            ? 'Lâmina salva e publicada no portal público!'
            : 'Lâmina salva como rascunho!',
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao salvar lâmina.'
      setFeedback({ type: 'error', message: msg })
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (lamina: AdminLamina) => {
    const nextStatus: LaminaStatus = lamina.status === 'publicado' ? 'rascunho' : 'publicado'
    try {
      const supabase = getSupabaseBrowserClient()
      const { error } = await supabase
        .from('laminas')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', lamina.id)
      if (error) throw error
      setLaminas((prev) => prev.map((l) => (l.id === lamina.id ? { ...l, status: nextStatus } : l)))
      setFeedback({
        type: 'success',
        message:
          nextStatus === 'publicado'
            ? `“${lamina.titulo}” agora está publicada no portal público.`
            : `“${lamina.titulo}” foi movida para rascunho.`,
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao atualizar status.'
      setFeedback({ type: 'error', message: msg })
    }
  }

  const handleDelete = async (lamina: AdminLamina) => {
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir a lâmina "${lamina.titulo}" (${lamina.numero_acervo || 'sem número'})? Esta ação não pode ser desfeita.`,
    )
    if (!confirmed) return
    try {
      const supabase = getSupabaseBrowserClient()
      const { error } = await supabase.from('laminas').delete().eq('id', lamina.id)
      if (error) throw error
      setLaminas((prev) => prev.filter((l) => l.id !== lamina.id))
      setFeedback({ type: 'success', message: `Lâmina “${lamina.titulo}” excluída.` })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao excluir lâmina.'
      setFeedback({ type: 'error', message: msg })
    }
  }

  const categoriaMap = useMemo(() => {
    const m = new Map<string, string>()
    for (const c of categorias) m.set(c.id, c.nome)
    return m
  }, [categorias])

  const filteredLaminas = useMemo(() => {
    const q = search.trim().toLowerCase()
    return laminas.filter((l) => {
      if (statusFilter !== 'todos' && l.status !== statusFilter) return false
      if (categoriaFilter !== 'todas' && l.categoria_id !== categoriaFilter) return false
      if (!q) return true
      return [l.titulo, l.orgao, l.numero_acervo, l.coloracao, categoriaMap.get(l.categoria_id) ?? ''].some((field) =>
        field.toLowerCase().includes(q),
      )
    })
  }, [laminas, search, statusFilter, categoriaFilter, categoriaMap])

  const totalPublicadas = laminas.filter((l) => l.status === 'publicado').length
  const totalRascunhos = laminas.filter((l) => l.status === 'rascunho').length

  const markedImageIndex = form.imagens.findIndex((img) => img.com_marcacao)
  const markedImage = markedImageIndex !== -1 ? form.imagens[markedImageIndex] : null

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-lg border border-border bg-card p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
          <Lock className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold">Conecte o Supabase na Vercel</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Para ativar o login administrativo e o gerenciamento das lâminas, adicione as variáveis{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> e{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
          </code>{' '}
          nas configurações do projeto na Vercel e faça um novo deploy.
        </p>
        <Link href="/" className="font-semibold text-primary hover:underline">
          Voltar ao portal público
        </Link>
      </div>
    )
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="mr-2 size-5 animate-spin" /> Verificando sessão...
      </div>
    )
  }

  if (!session) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-6 rounded-lg border border-border bg-card p-8 shadow-sm">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            <Lock className="size-5" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-bold">Acesso Administrativo</h1>
          <p className="text-sm text-muted-foreground">
            Entre com o e-mail e a senha cadastrados no Supabase para gerenciar o acervo da FMJ.
          </p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-email" className="text-sm font-semibold">
              E-mail
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="atlashistologia.fmj@gmail.com"
              className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-password" className="text-sm font-semibold">
              Senha
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
            />
          </div>

          {authError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{authError}</p>
          )}

          <button
            type="submit"
            disabled={signingIn}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {signingIn && <Loader2 className="size-4 animate-spin" />}
            Entrar no painel
          </button>
        </form>

        <Link href="/" className="text-center text-sm font-medium text-primary hover:underline">
          ← Voltar ao portal público
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-screen-xl flex-col gap-6">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-card px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Painel Administrativo — Atlas FMJ</h1>
          <p className="text-sm text-muted-foreground">Conectado como {session.user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium hover:border-primary hover:text-primary"
          >
            <ExternalLink className="size-4" />
            Ver site público
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
          >
            <LogOut className="size-4" />
            Sair
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-md border px-4 py-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'border-primary/30 bg-secondary text-secondary-foreground'
              : 'border-destructive/30 bg-destructive/10 text-destructive'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {isFormOpen ? (
        <section className="flex flex-col gap-6 rounded-lg border border-border bg-card p-6">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false)
                  setEditingId(null)
                }}
                className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary"
              >
                <ArrowLeft className="size-4" />
                Voltar
              </button>
              <h2 className="text-xl font-bold">{editingId ? 'Editar Lâmina' : 'Nova Lâmina'}</h2>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-sm font-semibold">Título da lâmina *</label>
              <input
                type="text"
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                placeholder="Ex: Duodeno (Corte Transversal)"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Número no acervo FMJ</label>
              <input
                type="text"
                value={form.numero_acervo}
                onChange={(e) => setForm({ ...form, numero_acervo: e.target.value })}
                placeholder="Ex: 34, 1a, FMJ-042"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Sistema / Tecido</label>
              <select
                value={form.categoria_id}
                onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
                className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              >
                <option value="">Selecione um sistema...</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Órgão (para agrupamento)</label>
              <input
                type="text"
                value={form.orgao}
                onChange={(e) => setForm({ ...form, orgao: e.target.value })}
                placeholder="Ex: Duodeno, Rim, Fígado"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Coloração</label>
              <input
                type="text"
                value={form.coloracao}
                onChange={(e) => setForm({ ...form, coloracao: e.target.value })}
                placeholder="Ex: H.E., Mallory, PAS, Verhoeff"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Aumento óptico</label>
              <input
                type="text"
                value={form.aumento}
                onChange={(e) => setForm({ ...form, aumento: e.target.value })}
                placeholder="Ex: 4x, 10x, 40x"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Plano de corte</label>
              <input
                type="text"
                value={form.plano_corte}
                onChange={(e) => setForm({ ...form, plano_corte: e.target.value })}
                placeholder="Ex: Transversal, Longitudinal"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Tipo de material</label>
              <input
                type="text"
                value={form.tipo_material}
                onChange={(e) => setForm({ ...form, tipo_material: e.target.value })}
                placeholder="Ex: Corte histológico humano"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Tags (separadas por vírgula)</label>
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                placeholder="Ex: Digestório, Duodeno, Mucosa, HE, Epitélio"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <RichTextField
              label="Descrição Didática"
              value={form.descricao_didatica}
              onChange={(descricao_didatica) => setForm({ ...form, descricao_didatica })}
              placeholder="Descreva a organização geral do tecido e o que o estudante deve observar..."
              rows={6}
            />

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-sm font-semibold">Estruturas Observáveis (uma por linha)</label>
              <textarea
                rows={5}
                value={form.estruturas_observaveis}
                onChange={(e) => setForm({ ...form, estruturas_observaveis: e.target.value })}
                placeholder="Vilosidades intestinais (uma por linha)"
                className="rounded-md border border-input bg-card p-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <RichTextField
              label="Achados Principais"
              value={form.achados_principais}
              onChange={(achados_principais) => setForm({ ...form, achados_principais })}
              placeholder="Destaque a característica mais marcante para identificar esta lâmina na prova prática..."
              rows={5}
            />

            {/* Main Image Upload */}
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-4 md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">Imagem Principal da Lâmina (sem setas)</h3>
                  <p className="text-xs text-muted-foreground">
                    Envie a foto limpa da lâmina (JPG, PNG ou WebP). Ela será exibida primeiro no visualizador.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
                  {uploadingMain ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                  {uploadingMain ? 'Enviando...' : 'Escolher imagem'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMainImageUpload}
                    disabled={uploadingMain}
                    className="hidden"
                  />
                </label>
              </div>

              {form.imagem_principal_url && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative aspect-[4/3] w-48 overflow-hidden rounded-md border border-border bg-card">
                    <Image
                      src={form.imagem_principal_url}
                      alt="Prévia da imagem principal"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <input
                      type="url"
                      value={form.imagem_principal_url}
                      onChange={(e) => setForm({ ...form, imagem_principal_url: e.target.value })}
                      className="h-9 rounded-md border border-input bg-card px-2.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, imagem_principal_url: '' })}
                      className="w-fit text-xs font-medium text-destructive hover:underline"
                    >
                      Remover imagem principal
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Marked Image Upload (with arrows) */}
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-4 md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold">
                    <Tag className="size-4 text-primary" />
                    Imagem com Setas / Marcações (opcional)
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Ao enviar esta foto, o botão &ldquo;Exibir Setas/Marcações&rdquo; no visualizador é ativado automaticamente.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-primary bg-card px-3 py-2 text-sm font-semibold text-primary hover:bg-secondary">
                  {uploadingMarked ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                  {uploadingMarked
                    ? 'Enviando...'
                    : markedImage
                      ? 'Trocar imagem com setas'
                      : 'Enviar imagem com setas'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMarkedImageUpload}
                    disabled={uploadingMarked}
                    className="hidden"
                  />
                </label>
              </div>

              {markedImage && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative aspect-[4/3] w-48 overflow-hidden rounded-md border border-border bg-card">
                    <Image
                      src={markedImage.url}
                      alt="Prévia da imagem com setas"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <input
                      type="text"
                      value={markedImage.legenda}
                      onChange={(e) => {
                        const next = [...form.imagens]
                        next[markedImageIndex] = { ...next[markedImageIndex], legenda: e.target.value }
                        setForm({ ...form, imagens: next })
                      }}
                      placeholder="Legenda (ex: Imagem com setas/marcações)"
                      className="h-9 rounded-md border border-input bg-card px-2.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, imagens: form.imagens.filter((_, i) => i !== markedImageIndex) })
                      }
                      className="w-fit text-xs font-medium text-destructive hover:underline"
                    >
                      Remover imagem com setas
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Complementary Images */}
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-4 md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">Outras Imagens Complementares (10x, 40x, 100x)</h3>
                  <p className="text-xs text-muted-foreground">
                    Adicione fotos em outros aumentos ou cortes extras da mesma lâmina.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-primary bg-card px-3 py-2 text-sm font-semibold text-primary hover:bg-secondary">
                  {uploadingExtra ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                  {uploadingExtra ? 'Enviando...' : 'Adicionar fotos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleExtraImageUpload}
                    disabled={uploadingExtra}
                    className="hidden"
                  />
                </label>
              </div>

              {form.imagens.some((_, i) => i !== markedImageIndex) && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {form.imagens.map((img, idx) => {
                    if (idx === markedImageIndex) return null
                    return (
                      <div key={`${img.url}-${idx}`} className="flex gap-3 rounded-md border border-border bg-card p-3">
                        <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded bg-muted">
                          <Image src={img.url} alt="" fill className="object-cover" />
                        </div>
                        <div className="flex flex-1 flex-col gap-2">
                          <input
                            type="text"
                            value={img.legenda}
                            onChange={(e) => {
                              const next = [...form.imagens]
                              next[idx] = { ...next[idx], legenda: e.target.value }
                              setForm({ ...form, imagens: next })
                            }}
                            placeholder="Legenda (ex: Detalhe 40x)"
                            className="h-8 rounded border border-input px-2 text-xs"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={img.aumento}
                              onChange={(e) => {
                                const next = [...form.imagens]
                                next[idx] = { ...next[idx], aumento: e.target.value }
                                setForm({ ...form, imagens: next })
                              }}
                              placeholder="Aumento (40x)"
                              className="h-8 w-24 rounded border border-input px-2 text-xs"
                            />
                            <label className="flex items-center gap-1.5 text-xs">
                              <input
                                type="checkbox"
                                checked={img.com_marcacao}
                                onChange={(e) => {
                                  const next = [...form.imagens]
                                  next[idx] = { ...next[idx], com_marcacao: e.target.checked }
                                  setForm({ ...form, imagens: next })
                                }}
                                className="accent-primary"
                              />
                              Com setas
                            </label>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setForm({ ...form, imagens: form.imagens.filter((_, i) => i !== idx) })
                            }
                            className="w-fit text-xs text-destructive hover:underline"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Interactive Pin Editor */}
            <InteractivePinEditor
              principalUrl={form.imagem_principal_url}
              principalAumento={form.aumento}
              imagens={form.imagens}
              estruturasText={form.estruturas_observaveis}
              marcacoes={form.marcacoes}
              onChange={(marcacoes) => setForm({ ...form, marcacoes })}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('rascunho')}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm font-semibold hover:border-primary disabled:opacity-60"
            >
              <FileEdit className="size-4" />
              Salvar como Rascunho
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('publicado')}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
              Salvar e Publicar
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Total no acervo</p>
              <p className="mt-1 text-3xl font-bold tabular-nums">{laminas.length}</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">Publicadas no portal</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-primary">{totalPublicadas}</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Em rascunho</p>
              <p className="mt-1 text-3xl font-bold tabular-nums">{totalRascunhos}</p>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="relative min-w-56 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por título, órgão ou nº..."
                  className="h-10 w-full rounded-md border border-input bg-card pl-9 pr-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'todos' | LaminaStatus)}
                className="h-10 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              >
                <option value="todos">Todos os status</option>
                <option value="publicado">Publicadas</option>
                <option value="rascunho">Rascunhos</option>
              </select>

              <select
                value={categoriaFilter}
                onChange={(e) => setCategoriaFilter(e.target.value)}
                className="h-10 max-w-60 rounded-md border border-input bg-card px-3 text-sm outline-none focus:border-primary"
              >
                <option value="todas">Todos os sistemas</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <Plus className="size-4" />
              Nova Lâmina
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            {dataLoading ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="mr-2 size-5 animate-spin" /> Carregando lâminas...
              </div>
            ) : filteredLaminas.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                Nenhuma lâmina encontrada com os filtros atuais.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Nº</th>
                    <th className="px-4 py-3">Lâmina</th>
                    <th className="hidden px-4 py-3 md:table-cell">Sistema</th>
                    <th className="hidden px-4 py-3 sm:table-cell">Status</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredLaminas.map((lamina) => (
                    <tr key={lamina.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-mono text-xs font-semibold">{lamina.numero_acervo || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded border border-border bg-muted">
                            {lamina.imagem_principal_url ? (
                              <Image src={lamina.imagem_principal_url} alt="" fill className="object-cover" />
                            ) : (
                              <span className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
                                Sem foto
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{lamina.titulo}</p>
                            <p className="text-xs text-muted-foreground">
                              {[lamina.orgao, lamina.coloracao].filter(Boolean).join(' • ')}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                        {categoriaMap.get(lamina.categoria_id) ?? '—'}
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            lamina.status === 'publicado'
                              ? 'bg-secondary text-secondary-foreground'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {lamina.status === 'publicado' ? 'Publicado' : 'Rascunho'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(lamina)}
                            className="rounded border border-border px-2.5 py-1 text-xs font-medium hover:border-primary hover:text-primary"
                          >
                            {lamina.status === 'publicado' ? 'Ocultar' : 'Publicar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditForm(lamina)}
                            className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium hover:border-primary hover:text-primary"
                          >
                            <Pencil className="size-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(lamina)}
                            aria-label={`Excluir ${lamina.titulo}`}
                            className="inline-flex items-center rounded border border-border p-1.5 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  )
}
