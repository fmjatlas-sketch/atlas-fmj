import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="mt-10 flex flex-col items-center gap-2 border-t border-border pt-6 text-center text-sm leading-relaxed text-muted-foreground">
      <p>Faculdade de Medicina de Jundiaí • Projeto de Iniciação Científica (PIBITI-FMJ-CNPq) • 2026/2027</p>
      <Link
        href="/admin"
        className="text-xs text-muted-foreground/70 transition-colors hover:text-primary hover:underline"
      >
        Acesso Administrativo
      </Link>
    </footer>
  )
}
