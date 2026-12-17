import { SiteHeader } from '@/components/site-header'
import { SiteShell } from '@/components/site-shell'
import { getCategorias } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const categorias = await getCategorias()

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <SiteShell categorias={categorias}>{children}</SiteShell>
    </div>
  )
}
