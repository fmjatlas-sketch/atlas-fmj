import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Trilha de navegação">
      <ol className="flex flex-wrap items-center gap-2 text-[15px]">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            {index > 0 && <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />}
            {item.href ? (
              <Link href={item.href} className="font-medium text-primary hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-muted-foreground">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
