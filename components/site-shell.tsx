'use client'

import { useState } from 'react'
import { SidebarNav } from '@/components/sidebar-nav'
import { cn } from '@/lib/utils'
import type { Categoria } from '@/lib/types'

type Props = {
  categorias: (Categoria & { total: number })[]
  children: React.ReactNode
}

export function SiteShell({ categorias, children }: Props) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-1 flex-col lg:flex-row">
      <aside
        className={cn(
          'border-border px-4 pt-4 transition-all duration-200 lg:sticky lg:top-0 lg:h-dvh lg:shrink-0 lg:overflow-y-auto lg:border-r lg:bg-card lg:py-6',
          collapsed ? 'lg:w-16 lg:px-2' : 'lg:w-72',
        )}
      >
        <SidebarNav
          categorias={categorias}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />
        {!collapsed && (
          <p className="mt-6 hidden border-t border-border pt-4 text-center text-xs text-muted-foreground lg:block">
            FMJ • Laboratório 1 • Unidade 1
          </p>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col px-4 py-6 lg:px-8">
        <main className="flex-1">{children}</main>
        <footer className="mt-10 border-t border-border pt-6 text-center text-sm leading-relaxed text-muted-foreground">
          Faculdade de Medicina de Jundiaí • Projeto de Iniciação Científica (PIBITI-FMJ-CNPq) • 2026/2027
        </footer>
      </div>
    </div>
  )
}
