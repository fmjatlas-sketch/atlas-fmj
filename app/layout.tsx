import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Barlow, Source_Sans_3 } from 'next/font/google'
import './globals.css'

const _barlow = Barlow({ subsets: ['latin'], weight: ['500', '600', '700'] })
const _sourceSans = Source_Sans_3({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'Atlas Histológico Digital — FMJ',
    template: '%s · Atlas Histológico Digital — FMJ',
  },
  description:
    'Banco de lâminas histológicas da Faculdade de Medicina de Jundiaí para ensino e pesquisa, com visualizador interativo e conteúdo didático.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#0b6b3a',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="bg-background">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
