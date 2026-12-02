import type { Metadata } from "next"
import Link from "next/link"
import { LineItem } from "@/components/line-item"
import { receiptHref } from "@/components/receipt-view"
import { Stamp } from "@/components/stamp"
import { engine } from "@/lib/data"
import { effectText, signed, unit } from "@/lib/format"
import { CLAIMS, FAMILIES, PLACEBO, POSITIVE_CONTROL, SEASON, SETUPS, SKILLS } from "@/lib/registry"
import { SIM_SEED } from "@/lib/sim/generate"
import { REPO_URL } from "@/lib/site"
import { harnessPasses } from "@/lib/stats/engine"
import { VERDICT_LABEL, VERDICT_ORDER, VERDICT_RULE } from "@/lib/verdict"

export const metadata: Metadata = {
  title: "Methodology",
  description: "Claim cards, task families, verdict rules, statistics and the pre-registration for Season 1.",
}

const PRINCIPLES: [string, string][] = [
  ["Claim first", "Each skill gets a claim card: the claim quoted from its README, the metric that tests it, and the threshold for each verdict. Authors can dispute the wording before the run, not after."],
  ["Pre-registered", "Claim cards, task lists and verdict rules are committed to the repo before each season runs, which blocks quiet goal-post moving."],
  ["Paired arms", "Same task, container image, harness version and model. Only the skill changes."],
  ["Repeats", "Each task runs 5 times per arm. Results report average success and pass^k, the chance all k runs succeed."],
  ["Deterministic checks first", "Hidden tests, diffs, token logs and static analysis decide most verdicts. Model judges are used only for design and explanation quality."],
  ["Debiased judges", "Judges are blind to the arm, see pairs in both orders, and come from model families other than the one under test."],
  ["Hidden tasks", "About 30% of tasks stay private and rotate each season, so authors can’t tune to the suite."],
  ["Natural use", "Skills trigger the way their README describes. Every run records whether the skill loaded, and results report all runs plus the loaded-only split."],
  ["Full cost", "Every token type at list price: uncached input, cache writes, cache reads and output."],
  ["Fixed limits", "Each run has a wall-clock cap and a dollar cap per task family. Hitting a cap counts as a failure."],
  ["Right of reply", "Authors see results privately 7 days before publication, and their response is linked on the receipt page."],
]

const H2 = "font-condensed scroll-mt-6 border-b-8 border-ink pb-2 text-[31px] leading-tight font-extrabold tracking-[-0.02em]"

export default function Page() {
  const eng = engine()
  const sections = [
    ["principles", "Principles"],
    ["arms", "The arms"],
    ["verdicts", "Verdict rules"],
    ["statistics", "Statistics"],
    ["harness-check", "Harness check"],
    ["families", "Task families"],
    ["claims", "Claim cards"],
    ["preregistration", "Pre-registration"],
    ["simulation", "How the data is simulated"],
  ]
  return (
    <div className="mx-auto grid max-w-[1100px] gap-10 px-4 pt-8 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
      <nav aria-label="On this page" className="lg:sticky lg:top-6 lg:self-start">
        <h2 className="text-[15px] font-bold">On this page</h2>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
          {sections.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="inline-flex min-h-10 items-center text-[15px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="max-w-[760px] min-w-0">
        <h1 className="font-condensed text-[clamp(2.5rem,1.6rem+3.6vw,3.5rem)] leading-[1.02] font-extrabold tracking-[-0.03em]">
          Methodology
        </h1>
        <p className="mt-3 text-[18px] leading-[1.5]">
          Every run is a paired experiment where the skill is the only variable. The verdict rules are published before the
          run, and a placebo arm separates a skill’s content from the cost of adding any text to the context.
        </p>

        <section id="principles" aria-labelledby="principles-h" className="mt-12">
          <h2 id="principles-h" className={H2}>Principles</h2>
          <ol className="mt-4 flex flex-col">
            {PRINCIPLES.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2rem_1fr] border-b border-rule py-3 text-[16px]">
                <span className="figure text-[14px] leading-[1.7] text-muted-foreground">{i + 1}</span>
                <p>
                  <strong>{t}.</strong> {d}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section id="arms" aria-labelledby="arms-h" className="mt-12">
          <h2 id="arms-h" className={H2}>The arms</h2>
          <dl className="mt-4 flex flex-col gap-3 text-[16px]">
            <div><dt className="inline font-bold">No skill. </dt><dd className="inline">The baseline: nothing installed.</dd></div>
            <div><dt className="inline font-bold">Skill. </dt><dd className="inline">Installed the way its README says, pinned to a commit. If the install fails, the run fails, because users hit the same problem.</dd></div>
            <div><dt className="inline font-bold">{PLACEBO.name}. </dt><dd className="inline">{PLACEBO.promise}</dd></div>
            <div><dt className="inline font-bold">{POSITIVE_CONTROL.name}. </dt><dd className="inline">{POSITIVE_CONTROL.promise}</dd></div>
            <div><dt className="inline font-bold">Six-line prompt. </dt><dd className="inline">Caveman only: a short hand-written prompt asking for terse output, because a reviewer found it beat the full skill on structured output.</dd></div>
          </dl>
        </section>

        <section id="verdicts" aria-labelledby="verdicts-h" className="mt-12">
          <h2 id="verdicts-h" className={H2}>Verdict rules</h2>
          <p className="mt-4 text-[16px]">
            Each claim compares the skill to no skill and to the placebo, task by task, with 95% intervals. Harmful is
            checked first and overrides everything else.
          </p>
          <ul className="mt-4 flex flex-col">
            {[...VERDICT_ORDER].reverse().map((v) => (
              <li key={v} className="grid grid-cols-[9.5rem_1fr] items-start gap-4 border-b border-rule py-4 text-[16px]">
                <Stamp verdict={v} seed={`rule-${v}`} size="sm" className="justify-self-start" />
                <p>{VERDICT_RULE[v]}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-col gap-3 text-[16px]">
            <p>
              <strong>Enough power</strong> means the smallest effect the test can detect (its MDE, at 80% power) is no
              bigger than the claimed size, or the card’s minimum effect when the claim names no size.
            </p>
            <p>
              <strong>Our reading of the harmful rule.</strong> The PRD says a guard fails when “success drops more than 5
              points, with the interval’s low end below −5”. Read literally, any noisy estimate under −5 meets it, so a
              skill with no effect at all would be stamped harmful about one time in six. We also require the interval to
              exclude zero. Cost and wall-time guards fail only when the whole interval is at or past doubling (+100%).
            </p>
          </div>
        </section>

        <section id="statistics" aria-labelledby="statistics-h" className="mt-12">
          <h2 id="statistics-h" className={H2}>Statistics</h2>
          <div className="mt-4 flex flex-col gap-3 text-[16px]">
            <p>
              Runs are clustered by task, so each comparison averages the 5 repeats within a task and tests the paired
              per-task difference between arms with a t interval, following Anthropic’s <em>Adding Error Bars to Evals</em>.
              Relative effects are the mean per-task difference divided by the comparison arm’s mean.
            </p>
            <p>
              Each skill makes several claims, so intervals are adjusted for multiple comparisons within a skill and setup
              with the Holm method. Guards are checked at the unadjusted 95% level, which makes them stricter.
            </p>
            <p>
              For a success rate near 50%, two unpaired arms can reliably detect a difference of about
              <span className="figure"> 2.8·√(0.5/n)</span>: roughly 11 points at 300 runs per arm. Pairing by task shrinks
              it. Families that can’t reach a useful MDE report inconclusive, not a verdict.
            </p>
          </div>
        </section>

        <section id="harness-check" aria-labelledby="harness-h" className="mt-12">
          <h2 id="harness-h" className={H2}>Harness check</h2>
          <p className="mt-4 text-[16px]">
            Before any verdict publishes, the positive control must beat no skill by at least {POSITIVE_CONTROL.minEffect}{" "}
            points on its {POSITIVE_CONTROL.tasks} tasks, with an interval above zero. If it doesn’t, the harness is broken
            and the season stops.
          </p>
          <dl className="mt-3">
            {SETUPS.map((s) => {
              const e = eng.positiveControl(s.id)
              return (
                <LineItem
                  key={s.id}
                  label={`Setup ${s.id.toUpperCase()}, ${s.label}`}
                  value={e ? `${effectText(e, { better: "higher", compare: "points" }).est} ${harnessPasses(e) ? "passes" : "fails"}` : "no data"}
                  sub={e ? `95% CI ${effectText(e, { better: "higher", compare: "points" }).ci}` : undefined}
                />
              )
            })}
          </dl>
        </section>

        <section id="families" aria-labelledby="families-h" className="mt-12">
          <h2 id="families-h" className={H2}>Task families</h2>
          <p className="mt-4 text-[16px]">Tasks exist only to test skill claims. Hidden tasks rotate each season.</p>
          <div className="mt-4 overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[40rem] text-left text-[14px]">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th scope="col" className="py-2 pr-3 font-bold">Family</th>
                  <th scope="col" className="py-2 pr-3 text-right font-bold">Public / hidden</th>
                  <th scope="col" className="py-2 pr-3 font-bold">Verifier</th>
                  <th scope="col" className="py-2 pr-3 font-bold">Tests</th>
                  <th scope="col" className="py-2 text-right font-bold">Caps</th>
                </tr>
              </thead>
              <tbody>
                {FAMILIES.map((f) => (
                  <tr key={f.id} className="border-b border-rule align-top">
                    <th scope="row" className="py-2 pr-3 font-normal">
                      <span className="figure mr-2 text-[12px]">{f.id}</span>
                      {f.name}
                    </th>
                    <td className="figure py-2 pr-3 text-right">{f.public} / {f.hidden}</td>
                    <td className="py-2 pr-3">{f.verifier}</td>
                    <td className="py-2 pr-3">{f.tests}</td>
                    <td className="figure py-2 text-right whitespace-nowrap">{f.capMinutes} min, ${f.capUsd}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="claims" aria-labelledby="claims-h" className="mt-12">
          <h2 id="claims-h" className={H2}>Claim cards</h2>
          <p className="mt-4 text-[16px]">
            One card per claim, {CLAIMS.length} in all. Authors can dispute the wording before the season runs.
          </p>
          {SKILLS.map((s) => (
            <div key={s.slug} className="mt-8">
              <h3 className="font-condensed text-[22px] font-extrabold">
                <Link href={receiptHref(s.slug, "a")} className="underline-offset-4 hover:underline">{s.name}</Link>
              </h3>
              {CLAIMS.filter((c) => c.skill === s.slug).map((c) => (
                <div key={c.id} className="mt-3 rounded-xl bg-well p-4 text-[15px]">
                  <p>
                    “{c.quote}” <a href={c.source.url} className="text-muted-foreground underline hover:text-foreground">{c.source.label}</a>
                  </p>
                  <dl className="mt-2">
                    <LineItem label="Metric" value={<span className="font-sans whitespace-normal">{c.metric.label}</span>} />
                    <LineItem label="Families" value={c.metric.families.join(" ")} />
                    <LineItem label="Claimed size" value={c.claimed === null ? "direction only" : `${signed(c.metric.better === "lower" ? -c.claimed : c.claimed, 0)}${unit(c.metric)}`} />
                    <LineItem label="Minimum effect that counts" value={`${c.minEffect}${unit(c.metric)}`} />
                    {c.guards.map((g) => (
                      <LineItem key={g.label} label="Guard" value={<span className="font-sans whitespace-normal">{g.label}</span>} />
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          ))}
        </section>

        <section id="preregistration" aria-labelledby="prereg-h" className="mt-12">
          <h2 id="prereg-h" className={H2}>Pre-registration</h2>
          <dl className="mt-4">
            <LineItem label="Season" value={SEASON.name} />
            <LineItem label="Status" value={SEASON.status} />
            <LineItem
              label="Pre-registration commit"
              value={SEASON.preregCommit ?? <span className="rounded-sm bg-sim-tint px-1 text-on-sim-tint">not committed yet</span>}
            />
            <LineItem label="Badges expire" value={SEASON.badgeExpiresAt ?? "at the next season or major model"} />
          </dl>
          <p className="mt-3 text-[16px]">
            The claim cards, task lists and thresholds above live in <span className="figure text-[14px]">lib/registry</span> in
            the <a href={REPO_URL} className="underline">repository</a>. The commit that freezes them before Season 1 runs
            will be printed here, and any later change to them shows up in the{" "}
            <Link href="/changelog" className="underline">changelog</Link>.
          </p>
        </section>

        <section id="simulation" aria-labelledby="simulation-h" className="mt-12">
          <h2 id="simulation-h" className={H2}>How the data is simulated</h2>
          <div className="mt-4 flex flex-col gap-3 text-[16px]">
            <p>
              No agent has run yet. Every result on this site comes from {eng.runs.length.toLocaleString("en-US")} runs
              generated with the seed <span className="figure text-[14px]">{SIM_SEED}</span>, on the pre-registered design:
              the same tasks, arms, repeats, caps and list prices. The stats engine treats them exactly as it will treat
              real runs.
            </p>
            <p>
              The effects each arm is given were chosen so every verdict the engine can return shows up somewhere. They are
              not predictions, and no verdict here says anything about a real skill. When Season 1 runs, the real results
              store replaces the simulation and this notice goes away.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
