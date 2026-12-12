import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SidebarNav } from '@/components/sidebar-nav'
import { getCategorias } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const categorias = await getCategorias()

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-screen-2xl flex-1 flex-col lg:flex-row">
        <aside className="border-border px-4 pt-4 lg:sticky lg:top-0 lg:h-dvh lg:w-72 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:bg-card lg:py-6">
          <SidebarNav categorias={categorias} />
          <p className="mt-6 hidden border-t border-border pt-4 text-center text-xs text-muted-foreground lg:block">
            FMJ • Laboratório 1 • Unidade 1
          </p>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col px-4 py-6 lg:px-8">
          <main className="flex-1">{children}</main>
          <footer className="mt-10 flex flex-col items-center gap-2 border-t border-border pt-6 text-center text-sm leading-relaxed text-muted-foreground">
            <p>Faculdade de Medicina de Jundiaí • Projeto de Iniciação Científica (PIBITI-FMJ-CNPq) • 2026/2027</p>
            <Link
              href="/admin"
              className="text-xs text-muted-foreground/70 transition-colors hover:text-primary hover:underline"
            >
              Acesso Administrativo
            </Link>
          </footer>
        </div>
      </div>
    </div>
  )
}
