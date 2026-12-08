import type { Metadata } from 'next'
import { AdminDashboard } from '@/components/admin-dashboard'
import { SiteHeader } from '@/components/site-header'

export const metadata: Metadata = {
  title: 'Acesso Administrativo',
  robots: { index: false },
}

export default function AdminPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-8 lg:px-8">
        <AdminDashboard />
      </main>
    </div>
  )
}
