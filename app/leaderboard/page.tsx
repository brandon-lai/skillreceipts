import type { Metadata } from "next"
import Link from "next/link"
import { receiptHref } from "@/components/receipt-view"
import { SetupSwitch } from "@/components/setup-switch"
import { LineItem } from "@/components/line-item"
import { Stamp } from "@/components/stamp"
import { engine } from "@/lib/data"
import { signed, verdictBasis } from "@/lib/format"
import { CATEGORIES, SETUPS, SKILLS, setupById } from "@/lib/registry"

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Skills compared within each category, sorted by the effect we can be sure of, not by stars.",
}

export default async function Page({ searchParams }: PageProps<"/leaderboard">) {
  const sp = await searchParams
  const setup = setupById(typeof sp.setup === "string" ? sp.setup : "a") ?? SETUPS[0]
  const eng = engine()

  return (
    <div className="mx-auto max-w-[1100px] px-4 pt-8 sm:px-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-condensed text-[clamp(2.5rem,1.6rem+3.6vw,3.5rem)] leading-[1.02] font-extrabold tracking-[-0.03em]">
            Leaderboard
          </h1>
          <p className="mt-2 max-w-[60ch] text-[17px]">
            Skills only compete inside their category, on the claim they share. Rows are sorted by the low end of the
            interval, the effect we can be sure of, never by stars. Skills aren’t ranked across categories, and models
            aren’t ranked at all.
          </p>
        </div>
        <div className="md:w-[22rem]">
          <SetupSwitch current={setup.id} href={(s) => (s === "a" ? "/leaderboard" : `/leaderboard?setup=${s}`)} />
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-12">
        {CATEGORIES.map((cat) => {
          const rows = SKILLS.filter((s) => s.category === cat.id)
            .map((s) => {
              const results = eng.skill(s.slug, setup.id)
              const primary = results.find((r) => r.claim.primary) ?? results[0]
              const cost = eng.costPanel(s.slug, setup.id)
              const base = cost.arms.find((a) => a.arm === "baseline")!.costMicroUsd
              const sk = cost.arms.find((a) => a.arm === "skill")!.costMicroUsd
              return { s, results, primary, costDelta: ((sk - base) / base) * 100 }
            })
            .sort((a, b) => (b.primary.vsBaseline?.lo ?? -Infinity) - (a.primary.vsBaseline?.lo ?? -Infinity))
          return (
            <section key={cat.id} aria-labelledby={`cat-${cat.id}`}>
              <h2 id={`cat-${cat.id}`} className="font-condensed text-[28px] leading-tight font-extrabold tracking-[-0.02em]">
                {cat.name}
              </h2>
              <p className="mt-1 text-[15px] text-muted-foreground">{cat.question}</p>
              <ol className="mt-4 flex flex-col rounded-receipt bg-receipt px-4 py-1 shadow-float sm:hidden">
                {rows.map(({ s, results, primary, costDelta }, i) => {
                  const basis = verdictBasis(primary)
                  return (
                    <li key={s.slug} className="border-b border-rule py-4 last:border-b-0">
                      <div className="flex items-start justify-between gap-3">
                        <p>
                          {rows.length > 1 && <span className="figure mr-2 text-[13px]">{i + 1}</span>}
                          <Link href={receiptHref(s.slug, setup.id)} className="font-bold underline underline-offset-4">
                            {s.name}
                          </Link>
                          <span className="block text-[14px] text-muted-foreground">{primary.claim.claimedLabel}</span>
                        </p>
                        <Stamp verdict={primary.verdict} seed={`${primary.claim.id}${setup.id}b`} size="sm" />
                      </div>
                      <dl className="mt-2">
                        <LineItem label={basis.label} note={basis.why} value={basis.est ?? "no data"} sub={basis.ci ?? undefined} />
                        <LineItem label="Cost vs. no skill" value={`${signed(costDelta, 0)}%`} />
                        <LineItem label="Claims holding" value={`${results.filter((r) => r.verdict === "holds").length} of ${results.length}`} />
                      </dl>
                    </li>
                  )
                })}
              </ol>
              <div className="mt-4 hidden overflow-x-auto overscroll-x-contain rounded-receipt bg-receipt px-4 py-1 shadow-float sm:block sm:px-6">
                <table className="w-full min-w-[44rem] text-left text-[14px]">
                  <caption className="sr-only">
                    {cat.name} skills on setup {setup.id.toUpperCase()}, sorted by the low end of the primary claim’s interval vs. no skill
                  </caption>
                  <thead>
                    <tr className="border-b-2 border-ink">
                      {rows.length > 1 && <th scope="col" className="w-10 py-2 pr-3 font-bold">Rank</th>}
                      <th scope="col" className="py-2 pr-3 font-bold">Skill and claim</th>
                      <th scope="col" className="py-2 pr-3 text-right font-bold">Verdict rests on</th>
                      <th scope="col" className="py-2 pr-3 font-bold">Verdict</th>
                      <th scope="col" className="py-2 pr-3 text-right font-bold">Cost vs. no skill</th>
                      <th scope="col" className="py-2 text-right font-bold">Claims holding</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(({ s, results, primary, costDelta }, i) => {
                      const basis = verdictBasis(primary)
                      return (
                        <tr key={s.slug} className="border-b border-rule align-top last:border-b-0">
                          {rows.length > 1 && <td className="figure py-3 pr-3">{i + 1}</td>}
                          <th scope="row" className="py-3 pr-3 font-normal">
                            <Link href={receiptHref(s.slug, setup.id)} className="font-bold underline-offset-4 hover:underline">
                              {s.name}
                            </Link>
                            <span className="block text-muted-foreground">{primary.claim.claimedLabel}</span>
                          </th>
                          <td className="figure py-3 pr-3 text-right whitespace-nowrap">
                            <span className="block font-sans text-[12px] text-muted-foreground">{basis.label}</span>
                            {basis.est ?? "no data"}
                            {basis.ci && <span className="block text-[12px] text-muted-foreground">{basis.ci}</span>}
                          </td>
                          <td className="py-3 pr-3">
                            <Stamp verdict={primary.verdict} seed={`${primary.claim.id}${setup.id}b`} size="sm" />
                            <span className="mt-1.5 block max-w-[13rem] text-[12px] text-muted-foreground">{basis.why}</span>
                          </td>
                          <td className="figure py-3 pr-3 text-right">{signed(costDelta, 0)}%</td>
                          <td className="figure py-3 text-right">
                            {results.filter((r) => r.verdict === "holds").length} of {results.length}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
