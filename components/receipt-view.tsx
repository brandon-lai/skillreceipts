import Link from "next/link"
import { BadgeCopy } from "@/components/badge-copy"
import { ForestPlot } from "@/components/forest-plot"
import { LineItem } from "@/components/line-item"
import { SetupSwitch } from "@/components/setup-switch"
import { Stamp } from "@/components/stamp"
import { DATA_IS_SIMULATED, engine } from "@/lib/data"
import { effectText, guardText, minutes, pct, signed, tokens, unit, usd } from "@/lib/format"
import { SEASON, SETUPS, categoryById, familyById, type Setup, type Skill } from "@/lib/registry"
import { SITE_URL } from "@/lib/site"
import type { ClaimResult } from "@/lib/stats/engine"
import { VERDICT_LABEL } from "@/lib/verdict"

const ARM_LABEL: Record<string, string> = {
  baseline: "No skill",
  placebo: "Placebo",
  skill: "Skill",
  six_line_prompt: "Six-line prompt",
}

export function receiptHref(slug: string, setup: string) {
  return setup === "a" ? `/receipts/${slug}` : `/receipts/${slug}/${setup}`
}

function ClaimItem({ r, index, total }: { r: ClaimResult; index: number; total: number }) {
  const c = r.claim
  const m = c.metric
  const e = r.vsBaseline
  const t = e ? effectText(e, m) : null
  const p = r.vsPlacebo ? effectText(r.vsPlacebo, m) : null
  return (
    <section aria-labelledby={`claim-${c.id}`} className="relative border-t-[3px] border-ink py-7 first:border-t-0 first:pt-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <p className="figure text-[12px] text-muted-foreground">
            Claim {index + 1} of {total}
            {c.primary ? ", primary" : ""}
          </p>
          <h2 id={`claim-${c.id}`} className="font-condensed mt-1 text-[24px] leading-[1.1] font-extrabold tracking-[-0.01em]">
            {c.claimedLabel}
          </h2>
          <blockquote className="mt-2 text-[15px]">
            “{c.quote}”{" "}
            <cite className="text-muted-foreground not-italic">
              <a href={c.source.url} className="underline hover:text-foreground">
                {c.source.label}
              </a>
              {c.quoteKind === "prd-summary" ? ", as summarised in the claim card" : ""}
            </cite>
          </blockquote>
        </div>
        <Stamp verdict={r.verdict} seed={`${c.id}${r.setup}`} simulated={DATA_IS_SIMULATED} press={index + 1} className="self-start sm:mt-6" />
      </div>
      <p className="mt-3 text-[15px]">
        <span className="font-bold">{VERDICT_LABEL[r.verdict]}.</span> {r.reason}
      </p>

      <dl className="mt-4">
        <LineItem label="Claimed" value={c.claimed === null ? "direction only" : `${signed(m.better === "lower" ? -c.claimed : c.claimed, 0)}${unit(m)}`} />
        <LineItem strong label={`${m.label}, vs. no skill`} value={t ? t.est : "no data"} sub={t ? `95% CI ${t.ci}` : undefined} />
        <LineItem label="vs. the placebo" value={p ? p.est : "no placebo run"} sub={p ? `95% CI ${p.ci}` : undefined} />
        {r.sixLineVsBaseline && (
          <LineItem label="Six-line prompt, vs. no skill" value={effectText(r.sixLineVsBaseline, m).est} sub={`95% CI ${effectText(r.sixLineVsBaseline, m).ci}`} />
        )}
        {r.activatedOnly && (
          <LineItem label="Only runs where the skill loaded" value={effectText(r.activatedOnly, m).est} sub={`95% CI ${effectText(r.activatedOnly, m).ci}`} />
        )}
        {r.passK && <LineItem label="Pass^5 (all five repeats pass): no skill, placebo, skill" value={`${pct(r.passK.baseline)}, ${pct(r.passK.placebo)}, ${pct(r.passK.skill)}`} />}
        {r.guards.map((g) => (
          <LineItem
            key={g.guard.label}
            label={
              <>
                {g.failed ? (
                  <span className="mr-1 rounded-sm bg-harmful px-1 font-bold text-primary-foreground">
                    Guard failed<span className="sr-only">: </span>
                  </span>
                ) : (
                  <span className="font-bold">Guard passed: </span>
                )}
                {g.guard.label}
              </>
            }
            note={
              g.guard.rule === "prd5"
                ? `Fails only if it drops more than ${g.guard.limit}${unit(g.guard.metric)} and the whole interval sits below 0.`
                : `Fails only if the whole interval is at or ${g.guard.metric.better === "lower" ? `above +${g.guard.limit}` : `below −${g.guard.limit}`}${unit(g.guard.metric)}.`
            }
            value={g.effect ? guardText(g.effect, g.guard.metric, g.guard.limit).est : "no data"}
            sub={g.effect ? `95% CI ${guardText(g.effect, g.guard.metric, g.guard.limit).ci}` : undefined}
          />
        ))}
        <LineItem
          label="Smallest effect this test can see (MDE)"
          value={r.mde === null ? "n/a" : `${r.mde.toFixed(1)}${unit(m)}`}
          sub={e ? `${e.tasks} tasks × ${SEASON.repeats} repeats` : undefined}
        />
      </dl>

      <ForestPlot
        metric={m}
        claimed={c.claimed}
        rows={[
          { label: "Placebo", effect: r.placeboVsBaseline, kind: "placebo" },
          ...(r.sixLineVsBaseline ? [{ label: "Six-line prompt", effect: r.sixLineVsBaseline, kind: "alt" as const }] : []),
          { label: "Skill", effect: r.vsBaseline, kind: "skill" },
        ]}
      />
      {c.note && <p className="mt-4 text-[14px] text-muted-foreground">{c.note}</p>}
    </section>
  )
}

export function ReceiptView({ skill, setup }: { skill: Skill; setup: Setup }) {
  const eng = engine()
  const results = eng.skill(skill.slug, setup.id)
  const cost = eng.costPanel(skill.slug, setup.id)
  const act = eng.activation(skill.slug, setup.id)
  const runs = eng.runsFor(skill.slug, setup.id)
  const held = results.filter((r) => r.verdict === "holds").length
  const base = cost.arms.find((a) => a.arm === "baseline")!
  const other = SETUPS.filter((s) => s.id !== setup.id)

  return (
    <div className="mx-auto grid max-w-[1100px] gap-8 px-0 pt-6 sm:px-6 lg:grid-cols-[minmax(0,760px)_280px] lg:items-start lg:justify-between">
      <div className="px-4 sm:px-0 lg:hidden">
        <SetupSwitch current={setup.id} href={(s) => receiptHref(skill.slug, s)} />
      </div>
      <article className="torn-edge-shadow min-w-0">
        <div className="torn-edge rounded-t-receipt bg-receipt px-4 pt-8 sm:px-10 sm:pt-10">
          <header>
            <p className="text-[15px] text-muted-foreground">
              <Link href="/" className="underline hover:text-foreground">
                Receipts
              </Link>{" "}
              / {categoryById(skill.category).name}
            </p>
            <h1 className="font-condensed mt-2 text-[clamp(2.5rem,1.6rem+3.6vw,3.5rem)] leading-[1.02] font-extrabold tracking-[-0.03em]">
              {skill.name}
            </h1>
            <p className="mt-2 max-w-[56ch] text-[17px]">{skill.promise}</p>
            <ul aria-label="Verdict per claim" className="mt-6 flex flex-wrap gap-x-6 gap-y-4">
              {results.map((r, i) => (
                <li key={r.claim.id} className="flex max-w-[15rem] flex-col gap-2">
                  <a href={`#claim-${r.claim.id}`} className="group flex flex-col gap-2">
                    <Stamp verdict={r.verdict} seed={`${r.claim.id}${setup.id}h`} size="sm" press={i} className="self-start" />
                    <span className="text-[13px] leading-snug group-hover:underline">{r.claim.claimedLabel}</span>
                  </a>
                </li>
              ))}
            </ul>
            <dl className="mt-6">
              <LineItem label="Setup" value={`${setup.id.toUpperCase()}: ${setup.harness} + ${setup.model}`} />
              <LineItem label="Season" value={`${SEASON.name}, ${SEASON.status}`} />
              <LineItem
                label="Skill commit tested"
                value={<span className="rounded-sm bg-sim-tint px-1 text-on-sim-tint">not pinned yet</span>}
              />
              <LineItem label="Runs on this receipt" value={runs.length.toLocaleString("en-US")} />
            </dl>
          </header>

          <div className="mt-6 border-t-8 border-ink pt-7">
            {results.map((r, i) => (
              <ClaimItem key={r.claim.id} r={r} index={i} total={results.length} />
            ))}
          </div>

          <section aria-labelledby="cost" className="border-t-[3px] border-ink py-7">
            <h2 id="cost" className="font-condensed text-[24px] leading-tight font-extrabold">
              Cost per task
            </h2>
            <p className="mt-1 text-[15px] text-muted-foreground">
              Mean per run on {cost.families.map((f) => familyById(f).name.toLowerCase()).join(", ")}, all token types at
              list price. {setup.pricesNote}
            </p>
            <div className="mt-4 sm:hidden">
              {cost.arms.map((a) => (
                <dl key={a.arm} className="border-b border-rule py-2">
                  <LineItem
                    strong
                    label={ARM_LABEL[a.arm]}
                    value={usd(a.costMicroUsd)}
                    sub={a.arm !== "baseline" ? `${signed(((a.costMicroUsd - base.costMicroUsd) / base.costMicroUsd) * 100, 0)}% vs. no skill` : "per task"}
                  />
                  <LineItem label="Input" value={tokens(a.input)} />
                  <LineItem label="Cache write" value={tokens(a.cacheWrite)} />
                  <LineItem label="Cache read" value={tokens(a.cacheRead)} />
                  <LineItem label="Output" value={tokens(a.output)} />
                  <LineItem label="Wall time" value={minutes(a.wallMs)} />
                </dl>
              ))}
            </div>
            <div className="mt-4 hidden overflow-x-auto overscroll-x-contain sm:block">
              <table className="w-full min-w-[34rem] text-left text-[14px]">
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-2 pr-3 font-bold">Arm</th>
                    <th scope="col" className="py-2 pr-3 text-right font-bold">Cost</th>
                    <th scope="col" className="py-2 pr-3 text-right font-bold">Input</th>
                    <th scope="col" className="py-2 pr-3 text-right font-bold">Cache write</th>
                    <th scope="col" className="py-2 pr-3 text-right font-bold">Cache read</th>
                    <th scope="col" className="py-2 pr-3 text-right font-bold">Output</th>
                    <th scope="col" className="py-2 text-right font-bold">Wall time</th>
                  </tr>
                </thead>
                <tbody className="figure">
                  {cost.arms.map((a) => (
                    <tr key={a.arm} className="border-b border-rule">
                      <th scope="row" className="py-2 pr-3 font-sans font-normal">
                        {ARM_LABEL[a.arm]}
                      </th>
                      <td className="py-2 pr-3 text-right">
                        {usd(a.costMicroUsd)}
                        {a.arm !== "baseline" && (
                          <span className="block text-[12px] text-muted-foreground">
                            {signed(((a.costMicroUsd - base.costMicroUsd) / base.costMicroUsd) * 100, 0)}%
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3 text-right">{tokens(a.input)}</td>
                      <td className="py-2 pr-3 text-right">{tokens(a.cacheWrite)}</td>
                      <td className="py-2 pr-3 text-right">{tokens(a.cacheRead)}</td>
                      <td className="py-2 pr-3 text-right">{tokens(a.output)}</td>
                      <td className="py-2 text-right">{minutes(a.wallMs)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="activation" className="border-t-[3px] border-ink py-7">
            <h2 id="activation" className="font-condensed text-[24px] leading-tight font-extrabold">
              Did it load?
            </h2>
            <p className="mt-1 text-[15px] text-muted-foreground">
              A skill that doesn’t load can’t help. Activation is logged from the harness on every run.
            </p>
            <dl className="mt-3">
              <LineItem label="Loaded on its own tasks" value={pct(act.rate)} />
              <LineItem label="Trigger prompts: loaded when it should (recall)" value={pct(act.recall)} />
              <LineItem label="Trigger prompts: right when it loaded (precision)" value={pct(act.precision)} sub={`${act.f11Runs} prompt runs`} />
            </dl>
          </section>

          <section aria-labelledby="split" className="border-t-[3px] border-ink py-7">
            <h2 id="split" className="font-condensed text-[24px] leading-tight font-extrabold">
              Model split
            </h2>
            <p className="mt-1 text-[15px] text-muted-foreground">The same claims on each harness and model setup.</p>
            <div className="mt-4 overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[19rem] text-left text-[14px]">
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-2 pr-3 font-bold">Claim</th>
                    {SETUPS.map((s) => (
                      <th key={s.id} scope="col" className="py-2 pr-3 font-bold">
                        <Link href={receiptHref(skill.slug, s.id)} className="underline">
                          Setup {s.id.toUpperCase()}
                        </Link>
                        <span className="block text-[12px] font-normal text-muted-foreground">{s.label}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.claim.id} className="border-b border-rule">
                      <th scope="row" className="py-3 pr-3 align-top font-normal">
                        {r.claim.claimedLabel}
                      </th>
                      {SETUPS.map((s) => {
                        const v = eng.claim(r.claim.id, s.id)
                        const tx = v.vsBaseline ? effectText(v.vsBaseline, r.claim.metric) : null
                        return (
                          <td key={s.id} className="py-3 pr-3 align-top">
                            <Stamp verdict={v.verdict} seed={`${r.claim.id}${s.id}t`} size="sm" />
                            {tx && <span className="figure mt-1.5 block text-[12px] text-muted-foreground">{tx.est}</span>}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="evidence" className="border-t-[3px] border-ink py-7">
            <h2 id="evidence" className="font-condensed text-[24px] leading-tight font-extrabold">
              Evidence
            </h2>
            <p className="mt-1 text-[15px] text-muted-foreground">
              Every run has a record with its tokens, cost, time and versions. Transcripts, diffs and test logs attach to
              each run once real runs exist; simulated runs have none. Hidden-task artifacts stay private until those
              tasks retire.
            </p>
            <ul className="mt-3 flex flex-col">
              <li>
                <Link href={`/receipts/${skill.slug}/${setup.id}/runs`} className="inline-flex min-h-11 items-center font-bold underline">
                  All {runs.length.toLocaleString("en-US")} run records for setup {setup.id.toUpperCase()}
                </Link>
              </li>
              <li>
                <a href={`/data/${skill.slug}-${setup.id}.jsonl`} className="inline-flex min-h-11 items-center underline" download>
                  Download the dataset (JSONL, one run per line)
                </a>
              </li>
            </ul>
          </section>

          <section aria-labelledby="reply" className="border-t-[3px] border-ink py-7">
            <h2 id="reply" className="font-condensed text-[24px] leading-tight font-extrabold">
              Author response
            </h2>
            <p className="mt-2 rounded-xl bg-well p-4 text-[15px]">
              No response yet. Authors see results privately 7 days before publication, and their reply is linked here in full.
            </p>
          </section>

          <dl className="border-t-8 border-ink pt-4">
            <LineItem strong label="Claims that hold" value={`${held} of ${results.length}`} />
          </dl>
          <p className="figure mt-2 text-center text-[12px] text-muted-foreground">
            {SEASON.name}, setup {setup.id.toUpperCase()}.{DATA_IS_SIMULATED ? " Simulated data, not a finding." : ""}
          </p>
        </div>
      </article>

      <aside aria-label="Receipt tools" className="flex flex-col gap-5 px-4 sm:px-0 lg:sticky lg:top-6">
        <div className="hidden lg:block">
          <SetupSwitch current={setup.id} href={(s) => receiptHref(skill.slug, s)} />
        </div>
        <BadgeCopy slug={skill.slug} name={skill.name} origin={SITE_URL} />
        <dl className="text-[14px]">
          <LineItem label="Category" value={<span className="font-sans">{categoryById(skill.category).name}</span>} />
          <LineItem label="Families" value={skill.families.join(" ")} />
        </dl>
        <ul className="flex flex-col text-[15px]">
          {skill.repo && (
            <li>
              <a href={skill.repo} className="inline-flex min-h-11 items-center underline">
                {skill.name} on GitHub
              </a>
            </li>
          )}
          {other.map((s) => (
            <li key={s.id}>
              <Link href={receiptHref(skill.slug, s.id)} className="inline-flex min-h-11 items-center underline">
                Same receipt on setup {s.id.toUpperCase()}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/methodology#verdicts" className="inline-flex min-h-11 items-center underline">
              How verdicts are decided
            </Link>
          </li>
        </ul>
      </aside>
    </div>
  )
}
