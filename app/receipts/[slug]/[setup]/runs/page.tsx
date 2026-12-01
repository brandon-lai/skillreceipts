import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { receiptHref } from "@/components/receipt-view"
import { engine } from "@/lib/data"
import { SETUPS, SKILLS, familyById, setupById, skillBySlug, taskById, type Arm } from "@/lib/registry"
import type { RunRecord } from "@/lib/types"

export const dynamicParams = false
export const generateStaticParams = () => SKILLS.flatMap((s) => SETUPS.map((x) => ({ slug: s.slug, setup: x.id })))

export async function generateMetadata({ params }: PageProps<"/receipts/[slug]/[setup]/runs">): Promise<Metadata> {
  const p = await params
  const s = skillBySlug(p.slug)
  return s ? { title: `${s.name} run records, setup ${p.setup.toUpperCase()}` } : {}
}

const ARMS: { arm: Arm; label: string }[] = [
  { arm: "baseline", label: "No skill" },
  { arm: "placebo", label: "Placebo" },
  { arm: "skill", label: "Skill" },
  { arm: "six_line_prompt", label: "Six-line prompt" },
]

const MARK = {
  pass: "size-2.5 rounded-full bg-ink",
  part: "size-2.5 rounded-full border-2 border-ink bg-[linear-gradient(90deg,var(--ink)_50%,transparent_50%)]",
  fail: "size-2.5 rounded-full border-2 border-ink",
  none: "h-0.5 w-2.5 bg-ink",
}

export function outcome(r: RunRecord): { mark: keyof typeof MARK; label: string } {
  const s = r.metrics.success
  if (s === undefined) return { mark: "none", label: "not graded on success" }
  if (s >= 1) return { mark: "pass", label: "passed" }
  if (s > 0) return { mark: "part", label: `${Math.round(s * 100)}% of tests passed` }
  return { mark: "fail", label: "failed" }
}

export default async function Page({ params }: PageProps<"/receipts/[slug]/[setup]/runs">) {
  const p = await params
  const skill = skillBySlug(p.slug)
  const setup = setupById(p.setup)
  if (!skill || !setup) notFound()
  const runs = engine().runsFor(skill.slug, setup.id)
  const arms = ARMS.filter((a) => a.arm !== "six_line_prompt" || skill.extraArms?.includes("six_line_prompt"))
  const byTask = new Map<string, Map<Arm, RunRecord[]>>()
  for (const r of runs) {
    let t = byTask.get(r.task)
    if (!t) byTask.set(r.task, (t = new Map()))
    const l = t.get(r.arm) ?? []
    l.push(r)
    t.set(r.arm, l)
  }
  const tasks = [...byTask.keys()].sort((a, b) => a.localeCompare(b, "en", { numeric: true }))

  return (
    <div className="mx-auto max-w-[1100px] px-4 pt-6 sm:px-6">
      <p className="text-[15px] text-muted-foreground">
        <Link href={receiptHref(skill.slug, setup.id)} className="underline hover:text-foreground">
          {skill.name} receipt
        </Link>{" "}
        / Run records
      </p>
      <h1 className="font-condensed mt-2 text-[clamp(2rem,1.4rem+2.4vw,2.5rem)] leading-[1.05] font-extrabold tracking-[-0.02em]">
        {skill.name} run records, setup {setup.id.toUpperCase()}
      </h1>
      <p className="mt-2 max-w-[64ch] text-[16px]">
        {runs.length.toLocaleString("en-US")} runs on {tasks.length} tasks, {setup.label}. Each cell lists the repeats: filled passed, half-filled
        passed some tests, hollow failed, a dash has no pass/fail grade. Open a repeat for its full record.
      </p>
      <div
        role="region"
        aria-label="Run records by task and arm, scrolls sideways on small screens"
        tabIndex={0}
        className="mt-6 overflow-x-auto overscroll-x-contain rounded-receipt bg-receipt px-4 py-2 shadow-float sm:px-6">
        <table className="w-full min-w-[40rem] text-left text-[14px]">
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-2 pr-3 font-bold">Task</th>
              {arms.map((a) => (
                <th key={a.arm} scope="col" className="py-2 pr-3 font-bold">
                  {a.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tasks.map((id) => {
              const task = taskById(id)!
              return (
                <tr key={id} className="border-b border-rule align-top">
                  <th scope="row" className="py-2 pr-3 font-normal">
                    <span className="figure block text-[12px]">{id}</span>
                    <span className="block max-w-[22rem] text-[13px] text-muted-foreground">
                      {task.hidden ? `${familyById(task.family).name}, hidden task` : task.title}
                    </span>
                  </th>
                  {arms.map((a) => (
                    <td key={a.arm} className="py-2 pr-3">
                      <ul className="flex flex-wrap gap-1">
                        {(byTask.get(id)!.get(a.arm) ?? []).map((r) => (
                          <li key={r.id}>
                            <Link
                              href={`/runs/${r.id}`}
                              aria-label={`${r.task}, ${a.label}, repeat ${r.repeat}, ${outcome(r).label}`}
                              className="figure flex size-7 items-center justify-center rounded-sm text-[12px] transition-colors duration-150 ease-out hover:bg-hover-row"
                            >
                              <span aria-hidden="true" className={MARK[outcome(r).mark]} />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
