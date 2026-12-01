import Link from "next/link"
import { LineItem } from "@/components/line-item"
import { receiptHref } from "@/components/receipt-view"
import { SetupSwitch } from "@/components/setup-switch"
import { Stamp } from "@/components/stamp"
import { buttonVariants } from "@/components/ui/button"
import { engine } from "@/lib/data"
import { effectText, verdictBasis } from "@/lib/format"
import { harnessPasses } from "@/lib/stats/engine"
import { CLAIMS, POSITIVE_CONTROL, SEASON, SETUPS, SKILLS, categoryById, setupById } from "@/lib/registry"

export default async function Home({ searchParams }: PageProps<"/">) {
  const sp = await searchParams
  const setup = setupById(typeof sp.setup === "string" ? sp.setup : "a") ?? SETUPS[0]
  const eng = engine()

  return (
    <div className="mx-auto max-w-[1100px] px-4 sm:px-6">
      <section className="grid gap-6 pt-10 pb-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end lg:gap-16">
        <div>
          <h1 className="font-condensed max-w-[16ch] text-[clamp(2.75rem,1.6rem+4.4vw,4.5rem)] leading-[0.98] font-extrabold tracking-[-0.03em]">
            Does the skill do what its README says?
          </h1>
          <p className="mt-5 max-w-[58ch] text-[18px] leading-[1.5]">
            Skill Receipts re-runs each popular agent skill’s own claim against no skill and a placebo of the same length,
            then prints what was measured next to the quote, with error bars, cost and a verdict stamped on top.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="#receipts" className={buttonVariants()}>
              Read the receipts
            </Link>
            <Link href="/methodology" className={buttonVariants({ variant: "outline" })}>
              How a claim is tested
            </Link>
          </div>
        </div>
        <dl className="rounded-xl bg-well p-4 text-[15px] shadow-[inset_0_0_0_1px_var(--rule)]">
          <LineItem label="Skills" value={SKILLS.length} />
          <LineItem label="Claims tested" value={CLAIMS.length} />
          <LineItem label="Harness and model setups" value={SETUPS.length} />
          <LineItem label="Repeats per task, per arm" value={SEASON.repeats} />
          <LineItem label={`${SEASON.name} status`} value={<span className="font-sans">{SEASON.status}</span>} />
        </dl>
      </section>

      <section id="receipts" aria-labelledby="receipts-h" className="scroll-mt-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="receipts-h" className="font-condensed text-[31px] leading-tight font-extrabold tracking-[-0.02em]">
              Receipts
            </h2>
            <p className="mt-1 text-[15px] text-muted-foreground">One per skill. Each stamp is one claim on {setup.label}.</p>
          </div>
          <div className="sm:w-[22rem]">
            <SetupSwitch current={setup.id} href={(s) => (s === "a" ? "/#receipts" : `/?setup=${s}#receipts`)} label="Setup for the list" />
          </div>
        </div>

        <div className="torn-edge-shadow mt-5 -mx-4 sm:mx-0">
          <ol className="torn-edge rounded-t-receipt bg-receipt px-4 pt-2 sm:px-8">
            {SKILLS.map((s) => {
              const results = eng.skill(s.slug, setup.id)
              const held = results.filter((r) => r.verdict === "holds").length
              const primary = results.find((r) => r.claim.primary) ?? results[0]
              const basis = verdictBasis(primary)
              return (
                <li key={s.slug} className="border-b border-rule py-5 last:border-b-0">
                  <div className="grid gap-x-8 gap-y-3 md:grid-cols-[minmax(0,1fr)_auto]">
                    <div className="min-w-0">
                      <h3 className="flex flex-wrap items-baseline gap-x-3">
                        <Link href={receiptHref(s.slug, setup.id)} className="font-condensed text-[24px] leading-tight font-extrabold underline-offset-4 hover:underline">
                          {s.name}
                        </Link>
                        <span className="text-[14px] font-normal text-muted-foreground">{categoryById(s.category).name}</span>
                      </h3>
                      <p className="mt-1 text-[15px]">{s.promise}</p>
                      <p className="mt-2 text-[14px] text-muted-foreground">
                        {primary.claim.claimedLabel}. {basis.label}:{" "}
                        {basis.est ? (
                          <>
                            <span className="figure text-foreground">{basis.est}</span> <span className="figure">({basis.ci})</span>
                          </>
                        ) : (
                          "no data"
                        )}
                        . <span className="text-foreground">{basis.why}</span>
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 md:items-end">
                      <ul aria-label={`${s.name} verdicts`} className="flex flex-wrap gap-2 md:justify-end">
                        {results.map((r) => (
                          <li key={r.claim.id} title={r.claim.claimedLabel}>
                            <span className="sr-only">{r.claim.claimedLabel}: </span>
                            <Stamp verdict={r.verdict} seed={`${r.claim.id}${setup.id}l`} size="sm" />
                          </li>
                        ))}
                      </ul>
                      <p className="figure text-[13px] text-muted-foreground">
                        {held} of {results.length} hold
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <section aria-labelledby="harness-h" className="mt-16 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <h2 id="harness-h" className="font-condensed text-[31px] leading-tight font-extrabold tracking-[-0.02em]">
            The test is tested first
          </h2>
          <p className="mt-2 max-w-[56ch] text-[16px]">
            {POSITIVE_CONTROL.promise} It has to beat no skill by at least {POSITIVE_CONTROL.minEffect} points before any
            verdict publishes.
          </p>
        </div>
        <dl className="self-end">
          {SETUPS.map((s) => {
            const e = eng.positiveControl(s.id)
            const ok = harnessPasses(e)
            return (
              <LineItem
                key={s.id}
                label={`Positive control, setup ${s.id.toUpperCase()}`}
                value={e ? `${effectText(e, { better: "higher", compare: "points" }).est} ${ok ? "passes" : "fails"}` : "no data"}
                sub={e ? `95% CI ${effectText(e, { better: "higher", compare: "points" }).ci}` : undefined}
              />
            )
          })}
        </dl>
      </section>
    </div>
  )
}
