'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  Activity,
  Bone,
  Brain,
  ChevronDown,
  Disc,
  Droplets,
  Eye,
  FlaskConical,
  HeartPulse,
  Hexagon,
  Layers,
  type LucideIcon,
  Mars,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  Utensils,
  Venus,
  Waypoints,
  Wind,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Categoria } from '@/lib/types'

const icons: Record<string, LucideIcon> = {
  'tecido-epitelial-e-glandular': Layers,
  'tecido-conjuntivo': Waypoints,
  'tecido-osseo': Bone,
  'tecido-cartilaginoso': Disc,
  'tecido-muscular': Activity,
  'tecido-nervoso': Brain,
  'sistema-digestorio': Utensils,
  'sistema-respiratorio': Wind,
  'glandulas-anexas': FlaskConical,
  'glandulas-anexas-ao-tubo-digestorio': FlaskConical,
  'sistema-endocrino': Hexagon,
  'sistema-imune': Shield,
  'sistema-urinario': Droplets,
  'orgaos-do-sentido': Eye,
  'orgaos-dos-sentidos': Eye,
  'sistema-reprodutor-masculino': Mars,
  'sistema-reprodutor-feminino': Venus,
  'sistema-cardiovascular': HeartPulse,
}

type Props = {
  categorias: (Categoria & { total: number })[]
  activeSlug?: string
  collapsed?: boolean
  onToggleCollapse?: () => void
}

export function SidebarNav({
  categorias,
  activeSlug,
  collapsed = false,
  onToggleCollapse,
}: Props) {
  const pathname = usePathname()
  const [openMobile, setOpenMobile] = useState(false)
  const currentSlug = activeSlug ?? pathname.match(/^\/sistema\/([^/]+)/)?.[1]

  return (
    <nav aria-label="Sistemas e tecidos" className="flex flex-col gap-2">
      {/* Botão mobile */}
      <button
        type="button"
        onClick={() => setOpenMobile((v) => !v)}
        aria-expanded={openMobile}
        aria-controls="lista-sistemas"
        className="flex items-center justify-between rounded-md border border-border bg-card px-4 py-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground lg:hidden"
      >
        Sistemas e Tecidos
        <ChevronDown
          className={cn('size-4 transition-transform', openMobile && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {/* Cabeçalho + botão de minimizar no desktop */}
      <div className="hidden items-center justify-between px-2 lg:flex">
        {!collapsed && (
          <p className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Sistemas e Tecidos
          </p>
        )}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expandir menu de sistemas e tecidos' : 'Minimizar menu de sistemas e tecidos'}
            title={collapsed ? 'Expandir menu' : 'Minimizar menu'}
            className={cn(
              'inline-flex items-center justify-center rounded-md border border-border bg-card p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
              collapsed && 'mx-auto',
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="size-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Lista de categorias (escondida quando minimizado no desktop) */}
      {!collapsed && (
        <ul
          id="lista-sistemas"
          className={cn('flex-col gap-0.5', openMobile ? 'flex' : 'hidden lg:flex')}
        >
          {categorias.map((categoria) => {
            const Icon = icons[categoria.slug] ?? Layers
            const active = categoria.slug === currentSlug
            return (
              <li key={categoria.id}>
                <Link
                  href={`/sistema/${categoria.slug}`}
                  onClick={() => setOpenMobile(false)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-[15px] transition-colors',
                    active
                      ? 'bg-primary font-semibold text-primary-foreground'
                      : 'text-foreground hover:bg-accent hover:text-accent-foreground',
                  )}
                >
                  <Icon
                    className={cn(
                      'size-4 shrink-0',
                      active ? 'text-primary-foreground' : 'text-primary',
                    )}
                    aria-hidden="true"
                  />
                  <span className="flex-1">{categoria.nome}</span>
                  {categoria.total > 0 && (
                    <span
                      className={cn(
                        'rounded-full px-2 text-xs font-semibold tabular-nums',
                        active
                          ? 'bg-primary-foreground/20 text-primary-foreground'
                          : 'bg-muted text-muted-foreground',
                      )}
                    >
                      {categoria.total}
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </nav>
  )
}
