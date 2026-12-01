// The stats engine: reads runs, applies the pre-registered verdict rules. No verdict
// on the site is written by hand; each one is the output of claimResult() below.

import {
  CLAIMS,
  POSITIVE_CONTROL,
  POSITIVE_CONTROL_TASKS,
  SETUPS,
  SKILLS,
  TASKS,
  claimsFor,
  type Arm,
  type Claim,
  type FamilyId,
  type GuardSpec,
  type MetricSpec,
  type Setup,
  type Verdict,
} from "@/lib/registry"
import { metricValue, type RunRecord } from "@/lib/types"
import { holmAlphas, mde, pairedTest, passK, tQuantile } from "./math"

export interface Effect {
  /** Oriented so positive is better, in % (relative) or percentage points. */
  est: number
  lo: number
  hi: number
  se: number
  df: number
  tasks: number
  p: number
  alpha: number
  comparatorMean: number
  skillMean: number
}

export interface GuardResult {
  guard: GuardSpec
  effect: Effect | null
  failed: boolean
}

export interface ClaimResult {
  claim: Claim
  setup: Setup["id"]
  verdict: Verdict
  reason: string
  vsBaseline: Effect | null
  vsPlacebo: Effect | null
  placeboVsBaseline: Effect | null
  sixLineVsBaseline: Effect | null
  activatedOnly: Effect | null
  guards: GuardResult[]
  /** Minimum detectable effect vs baseline at 80% power, and the size it had to reach. */
  mde: number | null
  target: number
  powered: boolean
  passK: { baseline: number; placebo: number; skill: number } | null
}

type Index = Map<string, Map<string, RunRecord[]>>

const key = (setup: string, skill: string | null, arm: Arm) => `${setup}|${skill ?? "-"}|${arm}`

export function buildIndex(runs: RunRecord[]): Index {
  const idx: Index = new Map()
  for (const r of runs) {
    const k = key(r.setup, r.arm === "baseline" || r.arm === "positive_control" ? null : r.skill, r.arm)
    let byTask = idx.get(k)
    if (!byTask) idx.set(k, (byTask = new Map()))
    const list = byTask.get(r.task)
    if (list) list.push(r)
    else byTask.set(r.task, [r])
  }
  return idx
}

function valuesByTask(
  idx: Index,
  setup: string,
  skill: string | null,
  arm: Arm,
  metric: MetricSpec,
  families: FamilyId[],
  filter?: (r: RunRecord) => boolean,
): Map<string, number[]> {
  const out = new Map<string, number[]>()
  const byTask = idx.get(key(setup, skill, arm))
  if (!byTask) return out
  for (const [task, runs] of byTask) {
    if (!families.includes(runs[0].family)) continue
    const xs: number[] = []
    for (const r of runs) {
      if (filter && !filter(r)) continue
      const v = metricValue(r, metric.key)
      if (v !== undefined && Number.isFinite(v)) xs.push(v)
    }
    if (xs.length) out.set(task, xs)
  }
  return out
}

/**
 * Paired per-task effect of `a` over `b`, oriented so positive is better.
 * Relative metrics are the paired mean difference over the comparator's mean, in %.
 */
export function orientedEffect(
  a: Map<string, number[]>,
  b: Map<string, number[]>,
  metric: Pick<MetricSpec, "compare" | "better">,
  alpha = 0.05,
): Effect | null {
  const t = pairedTest(a, b)
  if (!t) return null
  const sign = metric.better === "lower" ? -1 : 1
  let scale = 100
  if (metric.compare === "relative") {
    if (t.comparatorMean === 0) return null
    scale = 100 / Math.abs(t.comparatorMean)
  }
  const est = sign * t.diff * scale
  const se = t.se * scale
  const q = tQuantile(1 - alpha / 2, t.df)
  return {
    est,
    lo: est - q * se,
    hi: est + q * se,
    se,
    df: t.df,
    tasks: t.tasks,
    p: t.p,
    alpha,
    comparatorMean: t.comparatorMean,
    skillMean: t.skillMean,
  }
}

/** The PRD's verdict rules, given the two comparisons and the guard results. */
export function decide(input: {
  vsBaseline: Effect | null
  vsPlacebo: Effect | null
  claimed: number | null
  target: number
  mde: number | null
  guardsFailed: boolean
}): { verdict: Verdict; reason: string; powered: boolean } {
  const { vsBaseline: b, vsPlacebo: p, claimed, target, guardsFailed } = input
  const powered = input.mde !== null && input.mde <= target
  if (guardsFailed) return { verdict: "harmful", reason: "A guard metric failed.", powered }
  if (!b || !p) return { verdict: "inconclusive", reason: "Too few paired tasks to compare.", powered: false }
  const beatsBoth = b.lo > 0 && p.lo > 0
  if (beatsBoth) {
    if (claimed === null) return { verdict: "holds", reason: "Beats no skill and the placebo; the claim names no size.", powered }
    if (b.hi >= claimed) return { verdict: "holds", reason: "Beats no skill and the placebo, and the interval reaches the claimed size.", powered }
    return { verdict: "partial", reason: "Beats no skill and the placebo, but the whole interval sits below the claimed size.", powered }
  }
  if (!powered) return { verdict: "inconclusive", reason: "Not enough power to tell.", powered }
  if (b.lo > 0)
    return {
      verdict: "not_supported",
      reason: "Beats no skill but not the placebo: the gain came from extra context, not the skill’s content.",
      powered,
    }
  if (b.hi <= 0) return { verdict: "not_supported", reason: "Enough power, and the interval favours no skill.", powered }
  return { verdict: "not_supported", reason: "Enough power, and the interval includes zero.", powered }
}

/**
 * prd5 is the PRD's harmful rule: "success drops more than 5 points, with the interval's
 * low end below −5". Read literally, any noisy estimate under −5 satisfies it (its low end
 * is always lower still), so a skill with no effect at all gets stamped harmful about one
 * time in six. We add that the drop must be real: the interval excludes zero.
 */
export function guardFails(g: Pick<GuardSpec, "rule" | "limit">, e: Pick<Effect, "est" | "lo" | "hi"> | null): boolean {
  if (!e) return false
  // Means of percentages carry float noise: a drop of exactly 5 can come out as −5.000000000000003,
  // which is not "more than 5". Compare past a tolerance far below any reported precision.
  const past = (x: number, edge: number) => x < edge - EPS
  if (g.rule === "prd5") return past(e.est, -g.limit) && past(e.lo, -g.limit) && past(e.hi, 0)
  // Oriented, so for cost a doubling (+100% raw) is −100 here. "Certainly doubled" includes
  // exactly doubled, so the whole interval at the limit fails too.
  return e.hi <= -g.limit + EPS
}

const EPS = 1e-9

export interface Engine {
  runs: RunRecord[]
  claim(claimId: string, setup: Setup["id"]): ClaimResult
  skill(slug: string, setup: Setup["id"]): ClaimResult[]
  costPanel(slug: string, setup: Setup["id"]): CostPanel
  activation(slug: string, setup: Setup["id"]): Activation
  positiveControl(setup: Setup["id"]): Effect | null
  runsFor(slug: string, setup: Setup["id"]): RunRecord[]
}

export interface ArmCost {
  arm: Arm
  runs: number
  costMicroUsd: number
  input: number
  cacheWrite: number
  cacheRead: number
  output: number
  wallMs: number
}
export interface CostPanel {
  families: FamilyId[]
  arms: ArmCost[]
}
export interface Activation {
  precision: number | null
  recall: number | null
  /** Share of skill-arm runs outside F11 where the skill loaded. */
  rate: number | null
  f11Runs: number
}

export function createEngine(runs: RunRecord[]): Engine {
  const idx = buildIndex(runs)
  const cache = new Map<string, ClaimResult[]>()

  const effect = (setup: string, skill: string | null, arm: Arm, vsSkill: string | null, vsArm: Arm, metric: MetricSpec, families: FamilyId[], alpha = 0.05, filter?: (r: RunRecord) => boolean) =>
    orientedEffect(
      valuesByTask(idx, setup, skill, arm, metric, families, filter),
      valuesByTask(idx, setup, vsSkill, vsArm, metric, families),
      metric,
      alpha,
    )

  function computeSkill(slug: string, setup: Setup["id"]): ClaimResult[] {
    const claims = claimsFor(slug)
    const raw = claims.map((c) => effect(setup, slug, "skill", null, "baseline", c.metric, c.metric.families))
    const alphas = holmAlphas(raw.map((e) => e?.p ?? 1))
    return claims.map((c, i) => {
      const alpha = alphas[i]
      const fam = c.metric.families
      const vsBaseline = effect(setup, slug, "skill", null, "baseline", c.metric, fam, alpha)
      const vsPlacebo = effect(setup, slug, "skill", slug, "placebo", c.metric, fam, alpha)
      const placeboVsBaseline = effect(setup, slug, "placebo", null, "baseline", c.metric, fam, alpha)
      const skillDef = SKILLS.find((s) => s.slug === slug)!
      const sixLineVsBaseline = skillDef.extraArms?.includes("six_line_prompt")
        ? effect(setup, slug, "six_line_prompt", null, "baseline", c.metric, fam, alpha)
        : null
      const activatedOnly = effect(setup, slug, "skill", null, "baseline", c.metric, fam, alpha, (r) => r.activated === true)
      const guards = c.guards.map((g) => {
        const e = effect(setup, slug, "skill", null, "baseline", g.metric, g.metric.families)
        return { guard: g, effect: e, failed: guardFails(g, e) }
      })
      const target = c.claimed ?? c.minEffect
      const m = vsBaseline ? mde(vsBaseline.se, vsBaseline.df, alpha) : null
      const d = decide({ vsBaseline, vsPlacebo, claimed: c.claimed, target, mde: m, guardsFailed: guards.some((g) => g.failed) })
      let pk: ClaimResult["passK"] = null
      if (c.metric.key === "success") {
        const succ: MetricSpec = { ...c.metric }
        pk = {
          baseline: passK(valuesByTask(idx, setup, null, "baseline", succ, fam), 5),
          placebo: passK(valuesByTask(idx, setup, slug, "placebo", succ, fam), 5),
          skill: passK(valuesByTask(idx, setup, slug, "skill", succ, fam), 5),
        }
      }
      return {
        claim: c,
        setup,
        verdict: d.verdict,
        reason: d.reason,
        vsBaseline,
        vsPlacebo,
        placeboVsBaseline,
        sixLineVsBaseline,
        activatedOnly,
        guards,
        mde: m,
        target,
        powered: d.powered,
        passK: pk,
      }
    })
  }

  function skill(slug: string, setup: Setup["id"]) {
    const k = `${slug}|${setup}`
    let r = cache.get(k)
    if (!r) cache.set(k, (r = computeSkill(slug, setup)))
    return r
  }

  function claim(claimId: string, setup: Setup["id"]) {
    const c = CLAIMS.find((x) => x.id === claimId)
    if (!c) throw new Error(`Unknown claim ${claimId}`)
    return skill(c.skill, setup).find((r) => r.claim.id === claimId)!
  }

  function runsFor(slug: string, setup: Setup["id"]) {
    const s = SKILLS.find((x) => x.slug === slug)!
    return runs.filter(
      (r) => r.setup === setup && (r.skill === slug || (r.arm === "baseline" && s.families.includes(r.family) && !r.task.startsWith("PC"))),
    )
  }

  function costPanel(slug: string, setup: Setup["id"]): CostPanel {
    const s = SKILLS.find((x) => x.slug === slug)!
    const families: FamilyId[] = s.families.filter((f) => f !== "F11")
    const arms: Arm[] = ["baseline", "placebo", "skill", ...(s.extraArms ?? [])]
    return {
      families,
      arms: arms.map((arm) => {
        const byTask = idx.get(key(setup, arm === "baseline" ? null : slug, arm))
        const rs: RunRecord[] = []
        for (const list of byTask?.values() ?? []) if (families.includes(list[0].family) && !list[0].task.startsWith("PC")) rs.push(...list)
        const avg = (f: (r: RunRecord) => number) => (rs.length ? rs.reduce((a, r) => a + f(r), 0) / rs.length : 0)
        return {
          arm,
          runs: rs.length,
          costMicroUsd: avg((r) => r.costMicroUsd),
          input: avg((r) => r.tokens.input),
          cacheWrite: avg((r) => r.tokens.cacheWrite),
          cacheRead: avg((r) => r.tokens.cacheRead),
          output: avg((r) => r.tokens.output),
          wallMs: avg((r) => r.wallMs),
        }
      }),
    }
  }

  function activation(slug: string, setup: Setup["id"]): Activation {
    const byTask = idx.get(key(setup, slug, "skill"))
    let tp = 0
    let fp = 0
    let fn = 0
    let n11 = 0
    let on = 0
    let n = 0
    for (const list of byTask?.values() ?? []) {
      for (const r of list) {
        if (r.family === "F11") {
          n11++
          const should = TASKS.find((t) => t.id === r.task)?.shouldActivate
          if (r.activated && should) tp++
          else if (r.activated && !should) fp++
          else if (!r.activated && should) fn++
        } else {
          n++
          if (r.activated) on++
        }
      }
    }
    return {
      precision: tp + fp ? tp / (tp + fp) : null,
      recall: tp + fn ? tp / (tp + fn) : null,
      rate: n ? on / n : null,
      f11Runs: n11,
    }
  }

  function positiveControl(setup: Setup["id"]) {
    const metric: MetricSpec = { key: "success", label: "Success", compare: "points", better: "higher", families: ["F1"] }
    const only = (m: Map<string, number[]>) => new Map([...m].filter(([t]) => POSITIVE_CONTROL_TASKS.some((p) => p.id === t)))
    return orientedEffect(
      only(valuesByTask(idx, setup, null, "positive_control", metric, ["F1"])),
      only(valuesByTask(idx, setup, null, "baseline", metric, ["F1"])),
      metric,
    )
  }

  return { runs, claim, skill, costPanel, activation, positiveControl, runsFor }
}

export const HARNESS_CHECK_MIN = POSITIVE_CONTROL.minEffect
export const SETUP_IDS = SETUPS.map((s) => s.id)

/** The positive control must clearly help, or no verdict publishes: estimate at least the minimum, interval above zero. */
export const harnessPasses = (e: Effect | null) => Boolean(e && e.est >= HARNESS_CHECK_MIN && e.lo > 0)
