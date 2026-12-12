export type Categoria = {
  id: string
  nome: string
  slug: string
  ordem: number
}

export type LaminaStatus = 'rascunho' | 'publicado'

export type LaminaMarcacao = {
  id: string
  estrutura: string
  imagem_url: string
  x: number
  y: number
  zoom: number
}

export type Lamina = {
  id: string
  titulo: string
  numero_acervo: string
  categoria_id: string | null
  orgao: string
  tipo_material: string
  coloracao: string
  aumento: string
  plano_corte: string
  descricao_didatica: string
  estruturas_observaveis: string[]
  achados_principais: string
  imagem_principal_url: string
  marcacoes: LaminaMarcacao[]
  status: LaminaStatus
}

export type LaminaImagem = {
  id: string
  lamina_id: string
  url: string
  legenda: string
  aumento: string
  com_marcacao: boolean
  ordem: number
}

export type Tag = {
  id: string
  nome: string
}

export type LaminaTag = {
  lamina_id: string
  tag_id: string
}

export type LaminaComRelacoes = Lamina & {
  categoria: Categoria
  tags: Tag[]
  imagens: LaminaImagem[]
}
