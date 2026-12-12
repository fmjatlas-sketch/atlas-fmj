import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/breadcrumb'

export const metadata: Metadata = { title: 'Sobre o Projeto' }

export default function SobrePage() {
  return (
    <div className="flex flex-col gap-6">
      <Breadcrumb items={[{ label: 'Início', href: '/' }, { label: 'Sobre o Projeto' }]} />
      <article className="flex max-w-3xl flex-col gap-4 rounded-lg border border-border bg-card px-6 py-8 leading-relaxed">
        <h1 className="text-2xl font-bold md:text-3xl">Sobre o Projeto</h1>
        <p>
          O Atlas Histológico Digital é um banco público e gratuito de lâminas histológicas da Faculdade de Medicina de
          Jundiaí (FMJ), criado para apoiar o ensino e a pesquisa em Histologia. Cada lâmina do acervo físico é
          digitalizada em alta resolução no Laboratório de Histologia (na unidade 1 da FMJ) e acompanhada de conteúdo didático: descrição, estruturas
          observáveis, achados principais e ficha técnica.
        </p>
        <p>
          O visualizador permite aproximar e arrastar a imagem, alternar entre aumentos de referência (4x, 10x, 40x e
          100x) e consultar imagens complementares com setas e marcações das principais estruturas.
        </p>
        <h2 className="pt-2 text-xl font-bold text-primary">Equipe</h2>
        <ul className="flex flex-col gap-1">
          <li>
            <strong>Profa. Dra. Suzana Guimarães Moraes</strong> — Orientadora
          </li>
          <li>
            <strong>Gabriela Rosa Santos</strong> — Autora principal (PIBITI-FMJ-CNPq)
          </li>
        </ul>
        <h3 className="pt-2 text-lg font-semibold text-foreground">Colaboradores</h3>
        <ul className="grid gap-1 sm:grid-cols-2">
          <li>Gabriela Koizumi</li>
          <li>Isabella Giulia Ramazini Tosco</li>
          <li>Luiza Goldenberg Müller</li>
          <li>Matheus Castanho Dias Gomes</li>
          <li>Taís Valli Fernandes</li>
          <li>Vitória Santos Lôbo</li>
        </ul>
        <p className="pt-2 text-sm text-muted-foreground">
          Projeto de Iniciação Científica PIBITI-FMJ-CNPq • 2026/2027
        </p>
      </article>
    </div>
  )
}
