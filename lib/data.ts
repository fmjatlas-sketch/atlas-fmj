import { categorias as seedCategorias, laminas as seedLaminas, laminasImagens as seedImagens, laminasTags as seedLaminasTags, tags as seedTags } from './seed'
import { createSupabaseServerClient, isSupabaseConfigured } from './supabase'
import type { Categoria, Lamina, LaminaComRelacoes, LaminaImagem, LaminaMarcacao, Tag } from './types'

const FALLBACK_CATEGORIA: Categoria = {
  id: 'sem-categoria',
  nome: 'Sem categoria',
  slug: 'sem-categoria',
  ordem: 999,
}

export function parseEstruturas(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof value === 'string') {
    return value
      .split(/\r?\n|;/)
      .map((line) => line.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean)
  }
  return []
}

export function parseMarcacoes(value: unknown): LaminaMarcacao[] {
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapSupabaseLamina(row: any): LaminaComRelacoes {
  const categoria: Categoria = row.categoria ?? FALLBACK_CATEGORIA

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tags: Tag[] = (row.laminas_tags ?? [])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((lt: any) => lt.tags ?? lt.tag)
    .filter(Boolean)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const imagens: LaminaImagem[] = (row.laminas_imagens ?? [])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((img: any) => ({
      id: String(img.id),
      lamina_id: String(img.lamina_id),
      url: img.url ?? '',
      legenda: img.legenda ?? '',
      aumento: img.aumento ?? '',
      com_marcacao: Boolean(img.com_marcacao),
      ordem: Number(img.ordem ?? 0),
    }))
    .sort((a: LaminaImagem, b: LaminaImagem) => a.ordem - b.ordem)

  return {
    id: String(row.id),
    titulo: row.titulo ?? '',
    numero_acervo: row.numero_acervo ?? '',
    categoria_id: row.categoria_id ? String(row.categoria_id) : null,
    orgao: row.orgao || 'Geral',
    tipo_material: row.tipo_material ?? '',
    coloracao: row.coloracao ?? '',
    aumento: row.aumento ?? '',
    plano_corte: row.plano_corte ?? '',
    descricao_didatica: row.descricao_didatica ?? '',
    estruturas_observaveis: parseEstruturas(row.estruturas_observaveis),
    achados_principais: row.achados_principais ?? '',
    imagem_principal_url: row.imagem_principal_url ?? '',
    marcacoes: parseMarcacoes(row.marcacoes),
    status: row.status === 'publicado' ? 'publicado' : 'rascunho',
    categoria,
    tags,
    imagens,
  }
}

const LAMINA_SELECT = `
  *,
  categoria:categorias (id, nome, slug, ordem),
  laminas_imagens (id, lamina_id, url, legenda, aumento, com_marcacao, ordem),
  laminas_tags (tags (id, nome))
`

// --- Seed fallback helpers (used only if Supabase env vars are not set) ---
function seedWithRelations(lamina: Lamina): LaminaComRelacoes {
  const categoria = seedCategorias.find((c) => c.id === lamina.categoria_id) ?? FALLBACK_CATEGORIA
  const tagIds = seedLaminasTags.filter((lt) => lt.lamina_id === lamina.id).map((lt) => lt.tag_id)
  return {
    ...lamina,
    marcacoes: parseMarcacoes((lamina as { marcacoes?: unknown }).marcacoes),
    categoria,
    tags: seedTags.filter((t) => tagIds.includes(t.id)),
    imagens: seedImagens.filter((i) => i.lamina_id === lamina.id).sort((a, b) => a.ordem - b.ordem),
  }
}

const seedPublicadas = () => seedLaminas.filter((l) => l.status === 'publicado')

// --- Public Data Functions ---

export async function getCategorias(): Promise<(Categoria & { total: number })[]> {
  const supabase = createSupabaseServerClient()
  if (isSupabaseConfigured && supabase) {
    const [{ data: cats, error: catErr }, { data: pubLaminas }] = await Promise.all([
      supabase.from('categorias').select('id, nome, slug, ordem').order('ordem', { ascending: true }),
      supabase.from('laminas').select('categoria_id').eq('status', 'publicado'),
    ])
    if (catErr || !cats) return []
    const counts = new Map<string, number>()
    for (const l of pubLaminas ?? []) {
      if (l.categoria_id) {
        counts.set(l.categoria_id, (counts.get(l.categoria_id) ?? 0) + 1)
      }
    }
    return cats.map((c) => ({
      id: String(c.id),
      nome: c.nome,
      slug: c.slug,
      ordem: Number(c.ordem ?? 0),
      total: counts.get(c.id) ?? 0,
    }))
  }

  const pub = seedPublicadas()
  return [...seedCategorias]
    .sort((a, b) => a.ordem - b.ordem)
    .map((c) => ({ ...c, total: pub.filter((l) => l.categoria_id === c.id).length }))
}

export async function getCategoriaBySlug(slug: string): Promise<Categoria | null> {
  const supabase = createSupabaseServerClient()
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('categorias')
      .select('id, nome, slug, ordem')
      .eq('slug', slug)
      .maybeSingle()
    if (error || !data) return null
    return { id: String(data.id), nome: data.nome, slug: data.slug, ordem: Number(data.ordem ?? 0) }
  }
  return seedCategorias.find((c) => c.slug === slug) ?? null
}

export async function getLaminasPublicadasByCategoria(categoriaId: string): Promise<LaminaComRelacoes[]> {
  const supabase = createSupabaseServerClient()
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('laminas')
      .select(LAMINA_SELECT)
      .eq('status', 'publicado')
      .eq('categoria_id', categoriaId)
      .order('numero_acervo', { ascending: true })
    if (error || !data) return []
    return data.map(mapSupabaseLamina)
  }

  return seedPublicadas()
    .filter((l) => l.categoria_id === categoriaId)
    .map(seedWithRelations)
}

export async function getLaminasPublicadas(): Promise<LaminaComRelacoes[]> {
  const supabase = createSupabaseServerClient()
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('laminas')
      .select(LAMINA_SELECT)
      .eq('status', 'publicado')
      .order('updated_at', { ascending: false })
    if (error || !data) return []
    return data.map(mapSupabaseLamina)
  }

  return seedPublicadas().map(seedWithRelations)
}

export async function getLaminaPublicada(id: string): Promise<LaminaComRelacoes | null> {
  const supabase = createSupabaseServerClient()
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('laminas')
      .select(LAMINA_SELECT)
      .eq('id', id)
      .eq('status', 'publicado')
      .maybeSingle()
    if (error || !data) return null
    return mapSupabaseLamina(data)
  }

  const lamina = seedPublicadas().find((l) => l.id === id)
  return lamina ? seedWithRelations(lamina) : null
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

export async function searchLaminas(query: string): Promise<LaminaComRelacoes[]> {
  const q = normalize(query.trim().replace(/^#/, ''))
  if (!q) return []
  const all = await getLaminasPublicadas()
  return all.filter((l) =>
    [
      l.titulo,
      l.orgao,
      l.numero_acervo,
      l.coloracao,
      l.categoria.nome,
      ...l.tags.map((t: Tag) => t.nome),
    ].some((field) => normalize(field || '').includes(q)),
  )
}

export function groupByOrgao(items: LaminaComRelacoes[]) {
  const groups = new Map<string, LaminaComRelacoes[]>()
  for (const item of items) {
    const key = item.orgao || 'Geral'
    groups.set(key, [...(groups.get(key) ?? []), item])
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
}
