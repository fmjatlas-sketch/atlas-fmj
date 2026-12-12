'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Lock, Menu, Search, X } from 'lucide-react'

const navLinks = [
  { href: '/', label: 'Início' },
  { href: '/sobre', label: 'Sobre o Projeto' },
  { href: '/galeria', label: 'Galeria' },
  { href: '/simulado', label: 'Simulado' },
]

export function SiteHeader({ defaultQuery = '' }: { defaultQuery?: string }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="border-b-4 border-primary bg-card">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:gap-8 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-4" aria-label="Atlas Histológico Digital — página inicial">
            <Image
              src="/images/fmj-logo.jpg"
              alt="Faculdade de Medicina de Jundiaí"
              width={1800}
              height={720}
              priority
              className="h-12 w-auto md:h-14"
            />
            <span className="hidden h-12 w-px bg-border sm:block" aria-hidden="true" />
            <span className="hidden flex-col sm:flex">
              <span className="font-heading text-lg font-bold uppercase leading-tight tracking-tight text-foreground md:text-xl">
                Atlas Histológico Digital — FMJ
              </span>
              <span className="text-sm text-muted-foreground">Banco de Lâminas Histológicas</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
            >
              <Lock className="size-4" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Admin</span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="inline-flex items-center justify-center rounded-md border border-input bg-card p-2 text-foreground transition-colors hover:bg-muted"
            >
              {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <form action="/busca" role="search" className="relative flex-1 lg:max-w-xl">
          <label htmlFor="busca-global" className="sr-only">
            Buscar lâminas
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="busca-global"
            name="q"
            type="search"
            defaultValue={defaultQuery}
            placeholder="Buscar lâmina, órgão, Nº do acervo ou tag…"
            className="h-11 w-full rounded-md border border-input bg-card pl-10 pr-4 text-base outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30"
          />
        </form>

        {menuOpen && (
          <nav aria-label="Menu mobile" className="flex flex-col gap-1 border-t border-border pt-3 lg:hidden">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-muted hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <nav aria-label="Principal" className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap font-medium text-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-primary px-4 py-2.5 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Acesso Administrativo
            <Lock className="size-4" aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  )
}
