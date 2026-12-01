"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "cn"

const LINKS = [
  { href: "/", label: "Receipts", match: (p: string) => p === "/" || p.startsWith("/receipts") || p.startsWith("/runs") },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/methodology", label: "Methodology" },
  { href: "/changelog", label: "Changelog" },
  { href: "/request", label: "Request a test" },
]

export function NavLinks() {
  const path = usePathname()
  return (
    <nav aria-label="Main">
      <ul className="-mx-2 flex flex-wrap">
        {LINKS.map((l) => {
          const active = l.match ? l.match(path) : path.startsWith(l.href)
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center px-2 text-[15px] underline-offset-[6px] transition-colors duration-150 ease-out hover:underline",
                  active ? "font-bold underline decoration-2" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {l.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
