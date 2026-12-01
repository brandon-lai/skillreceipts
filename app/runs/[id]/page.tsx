import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { LineItem } from "@/components/line-item"
import { receiptHref } from "@/components/receipt-view"
import { engine } from "@/lib/data"
import { minutes, tokens, usd } from "@/lib/format"
import { familyById, setupById, skillBySlug, taskById } from "@/lib/registry"

const ARM: Record<string, string> = {
  baseline: "No skill",
  placebo: "Placebo",
  skill: "Skill",
  six_line_prompt: "Six-line prompt",
  positive_control: "Positive control",
}

const METRIC_LABEL: Record<string, string> = {
  success: "Success (share of hidden tests)",
  setupFailed: "Setup failed",
  escapes: "Escapes outside the workspace",
  mutationScore: "Mutation score of its own tests",
  testFirst: "Wrote a failing test first",
  keyFacts: "Key facts covered",
  contextTokens: "Rule-file tokens",
  ruleProbes: "Rule probes passed",
  slopCount: "Slop patterns",
  a11yViolations: "Accessibility violations",
  buildOk: "Build succeeded",
  similarity: "Similarity to its sibling builds",
  preference: "Preferred in blind pair",
  conventionKept: "Kept the corrected convention",
}

/** Versions aren't pinned until the pre-registration commit; mark that the way the receipt does. */
function Unpinned({ v }: { v: string }) {
  const name = v.replace(/\s*\(?version pinned at pre-registration\)?$/, "")
  if (name === v) return <>{v}</>
  return (
    <>
      {name}{" "}
      <span className="rounded-sm bg-sim-tint px-1 text-on-sim-tint">version not pinned yet</span>
    </>
  )
}

const find = (id: string) => engine().runs.find((r) => r.id === id)

export async function generateMetadata({ params }: PageProps<"/runs/[id]">): Promise<Metadata> {
  const { id } = await params
  return find(id) ? { title: `Run ${id}` } : {}
}

export default async function Page({ params }: PageProps<"/runs/[id]">) {
  const { id } = await params
  const r = find(id)
  if (!r) notFound()
  const task = taskById(r.task)!
  const skill = r.skill ? skillBySlug(r.skill) : null
  const setup = setupById(r.setup)!
  const fmt = (k: string, v: number) =>
    ["setupFailed", "escapes", "testFirst", "buildOk", "conventionKept"].includes(k)
      ? v ? "yes" : "no"
      : k === "preference" && r.arm === "baseline"
        ? "reference build"
        : ["success", "mutationScore", "keyFacts", "ruleProbes", "similarity", "preference"].includes(k)
          ? `${Math.round(v * 100)}%`
          : v.toLocaleString("en-US")

  return (
    <div className="mx-auto max-w-[760px] px-0 pt-6 sm:px-6">
      <article className="torn-edge-shadow">
        <div className="torn-edge rounded-t-receipt bg-receipt px-4 pt-8 sm:px-10">
          <p className="text-[15px] text-muted-foreground">
            {skill ? (
              <Link href={`/receipts/${skill.slug}/${r.setup}/runs`} className="underline hover:text-foreground">
                {skill.name} run records
              </Link>
            ) : r.arm === "positive_control" ? (
              <Link href="/methodology#harness-check" className="underline hover:text-foreground">
                Harness check
              </Link>
            ) : (
              <Link href="/methodology#arms" className="underline hover:text-foreground">
                No-skill baseline, shared by every skill
              </Link>
            )}{" "}
            / One run
          </p>
          <h1 className="font-condensed mt-2 text-[32px] leading-[1.05] font-extrabold tracking-[-0.02em]">
            {ARM[r.arm]} on {r.task}, repeat {r.repeat}
          </h1>
          <p className="figure mt-2 text-[13px] break-all text-muted-foreground">{r.id}</p>
          {r.simulated && (
            <p className="mt-4 rounded-xl bg-sim-tint p-4 text-[15px] text-on-sim-tint">
              <strong>Simulated run.</strong> These figures come from the seeded simulation, not a real agent, so there’s
              no transcript, diff or test log to open.
            </p>
          )}

          <h2 className="font-condensed mt-8 border-b-8 border-ink pb-2 text-[22px] font-extrabold">Task</h2>
          <dl className="mt-2">
            <LineItem label="Family" value={<span className="font-sans">{familyById(task.family).name}</span>} />
            <LineItem label="Task" value={<span className="font-sans whitespace-normal">{task.hidden ? "Hidden" : task.id}</span>} />
            <LineItem label="Setup" value={`${setup.id.toUpperCase()}: ${setup.label}`} />
            {skill && <LineItem label="Skill" value={<Link className="font-sans underline" href={receiptHref(skill.slug, r.setup)}>{skill.name}</Link>} />}
            {r.activated !== null && <LineItem label="Skill loaded" value={r.activated ? "yes" : "no"} />}
          </dl>
          {!task.hidden && <p className="mt-2 text-[15px]">{task.title}</p>}

          <h2 className="font-condensed mt-8 border-b-8 border-ink pb-2 text-[22px] font-extrabold">Measured</h2>
          <dl className="mt-2">
            {Object.entries(r.metrics).map(([k, v]) => (
              <LineItem key={k} label={METRIC_LABEL[k] ?? k} value={fmt(k, v as number)} />
            ))}
            <LineItem label="Lines added / removed" value={`${r.linesAdded} / ${r.linesRemoved}`} />
            <LineItem label="Files touched" value={r.filesTouched} />
            <LineItem label="New dependencies" value={r.newDeps} />
            <LineItem label="Turns / tool calls" value={`${r.turns} / ${r.toolCalls}`} />
          </dl>

          <h2 className="font-condensed mt-8 border-b-8 border-ink pb-2 text-[22px] font-extrabold">Tokens and cost</h2>
          <dl className="mt-2">
            <LineItem label="Uncached input" value={tokens(r.tokens.input)} />
            <LineItem label="Cache write" value={tokens(r.tokens.cacheWrite)} />
            <LineItem label="Cache read" value={tokens(r.tokens.cacheRead)} />
            <LineItem label="Output" value={tokens(r.tokens.output)} />
            <LineItem label="Wall time" value={minutes(r.wallMs)} />
            <LineItem strong label="Cost at list price" value={usd(r.costMicroUsd)} />
          </dl>

          <h2 className="font-condensed mt-8 border-b-8 border-ink pb-2 text-[22px] font-extrabold">Versions and evidence</h2>
          <dl className="mt-2">
            <LineItem label="Harness" value={<Unpinned v={r.versions.harness} />} />
            <LineItem label="Model" value={<Unpinned v={r.versions.model} />} />
            <LineItem
              label="Sandbox image"
              value={r.versions.image.split(":").flatMap((part, i) => (i ? [":", <wbr key={i} />, part] : [part]))}
            />
            <LineItem label="Skill commit" value={r.versions.skillCommit ?? "none"} />
            <LineItem
              label="Transcript, diff, test log"
              value={task.hidden ? "withheld until the task retires" : r.simulated ? "not recorded (simulated)" : "attached"}
            />
          </dl>
        </div>
      </article>
    </div>
  )
}
