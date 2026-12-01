import Link from "next/link"
import { NavLinks } from "@/components/nav-links"
import { REPO_URL } from "@/lib/site"

export function SimNotice() {
  return (
    <div className="bg-sim-tint text-on-sim-tint">
      <p className="mx-auto max-w-[1100px] px-4 py-3 text-[15px] sm:px-6">
        <strong>Simulated data.</strong> Season 1 hasn’t run yet. Every result here comes from a seeded simulation of the
        pre-registered design, so the pages and the statistics can be checked before real runs exist.{" "}
        <Link href="/methodology#simulation" className="font-bold underline">
          How it’s simulated
        </Link>
      </p>
    </div>
  )
}

export function SiteHeader() {
  return (
    <header>
      <SimNotice />
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 pt-4 pb-2 sm:px-6">
        <Link href="/" className="font-condensed -ml-1 flex min-h-11 items-center px-1 text-[22px] font-extrabold tracking-[-0.01em]">
          Skill Receipts
        </Link>
        <NavLinks />
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t-8 border-ink">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4 px-4 py-8 text-[15px] md:flex-row md:justify-between sm:px-6">
        <p className="max-w-[52ch] text-muted-foreground">
          Skill Receipts tests skills against their own claims. It doesn’t rank models or harnesses, and every verdict
          comes from code, never a hand edit.
        </p>
        <ul className="flex shrink-0 flex-wrap content-start gap-x-5 gap-y-1">
          <li>
            <a className="inline-flex min-h-11 items-center underline" href={REPO_URL}>
              Source and data
            </a>
          </li>
          <li>
            <Link className="inline-flex min-h-11 items-center underline" href="/methodology">
              Methodology
            </Link>
          </li>
          <li>
            <Link className="inline-flex min-h-11 items-center underline" href="/changelog">
              Changelog
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  )
}
