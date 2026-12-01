import type { Metadata } from "next"
import Link from "next/link"
import { SKILLS } from "@/lib/registry"
import { LAUNCHED, REPO_URL } from "@/lib/site"

export const metadata: Metadata = {
  title: "Changelog",
  description: "Every change to tasks, claim cards, verdict rules and published verdicts, dated.",
}

const ENTRIES = [
  {
    date: LAUNCHED,
    title: "Site opens with simulated Season 1 data",
    body: [
      `Receipts, the leaderboard and the methodology are live for ${SKILLS.length} skills on 2 setups. Every number comes from a seeded simulation of the pre-registered design; no agent has run yet.`,
      "Claim cards, task families and verdict rules are drafted but not yet pre-registered. Authors can dispute claim wording until the pre-registration commit is made.",
    ],
  },
]

export default function Page() {
  return (
    <div className="mx-auto max-w-[760px] px-4 pt-8 sm:px-6">
      <h1 className="font-condensed text-[clamp(2.5rem,1.6rem+3.6vw,3.5rem)] leading-[1.02] font-extrabold tracking-[-0.03em]">
        Changelog
      </h1>
      <p className="mt-3 text-[18px] leading-[1.5]">
        Every change to tasks, claim cards, rules or a published verdict gets a dated entry here, and a matching commit in the{" "}
        <a href={REPO_URL} className="underline">repository</a>. Verdicts are never edited by hand.
      </p>
      <ol className="mt-10 flex flex-col">
        {ENTRIES.map((e) => (
          <li key={e.date + e.title} className="grid gap-2 border-t-8 border-ink pt-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <time dateTime={e.date} className="figure text-[14px] leading-[1.9]">{e.date}</time>
            <div>
              <h2 className="font-condensed text-[22px] leading-tight font-extrabold">{e.title}</h2>
              {e.body.map((p) => (
                <p key={p} className="mt-2 text-[16px]">{p}</p>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-10 text-[15px] text-muted-foreground">
        Next entry: the <Link href="/methodology#preregistration" className="underline hover:text-foreground">pre-registration commit</Link>, before Season 1 runs.
      </p>
    </div>
  )
}
