'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  AlignJustify,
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
  'tecido-muscular': AlignJustify,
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
}

export function SidebarNav({ categorias, activeSlug }: Props) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const currentSlug = activeSlug ?? pathname.match(/^\/sistema\/([^/]+)/)?.[1]

  return (
    <nav aria-label="Sistemas e tecidos" className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="lista-sistemas"
        className="flex items-center justify-between rounded-md border border-border bg-card px-4 py-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground lg:hidden"
      >
        Sistemas e Tecidos
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      <p className="hidden px-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground lg:block">
        Sistemas e Tecidos
      </p>
      <ul id="lista-sistemas" className={cn('flex-col gap-0.5', open ? 'flex' : 'hidden lg:flex')}>
        {categorias.map((categoria) => {
          const Icon = icons[categoria.slug] ?? Layers
          const active = categoria.slug === currentSlug
          return (
            <li key={categoria.id}>
              <Link
                href={`/sistema/${categoria.slug}`}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-[15px] transition-colors',
                  active
                    ? 'bg-primary font-semibold text-primary-foreground'
                    : 'text-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                <Icon className={cn('size-4 shrink-0', active ? 'text-primary-foreground' : 'text-primary')} aria-hidden="true" />
                <span className="flex-1">{categoria.nome}</span>
                {categoria.total > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-2 text-xs font-semibold tabular-nums',
                      active ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground',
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
    </nav>
  )
}
