// The simulated Season 1 dataset. No agent has run yet, so every receipt on the site
// is computed from runs generated here, with a fixed seed. The stats engine treats
// them exactly as it will treat real runs; only this file is pretend.
//
// TRUTH below is the simulation's physics: what each arm is assumed to do. It is
// chosen to exercise every verdict the engine can return. It is not a finding.

import {
  FAMILIES,
  POSITIVE_CONTROL_TASKS,
  SEASON,
  SETUPS,
  SKILLS,
  TASKS,
  type Arm,
  type FamilyId,
  type Setup,
  type Task,
} from "@/lib/registry"
import type { RunRecord } from "@/lib/types"
import { rngFor, type Rng } from "./prng"

export const SIM_SEED = "skillreceipts-s1-sim-v1"

type Effect = Partial<{
  /** Added to success probability (0–1). */
  success: number
  /** Multipliers. */
  output: number
  lines: number
  deps: number
  turns: number
  wall: number
  compress: number
  slop: number
  a11y: number
  similarity: number
  /** Extra context tokens the skill adds on every turn. */
  context: number
  /** Added to a 0–1 share. */
  keyFacts: number
  ruleProbes: number
  build: number
  mutation: number
  convention: number
  /** Probabilities. */
  preference: number
  testFirst: number
  setupFail: number
  escapes: number
  recall: number
  falsePos: number
  activation: number
}>

type ArmTruth = Partial<Record<Arm, Effect>>

const placebo = (context: number, extra: Effect = {}): Effect => ({
  context,
  success: 0.01,
  output: 0.98,
  lines: 0.97,
  slop: 0.95,
  preference: 0.52,
  recall: 0.55,
  falsePos: 0.2,
  ...extra,
})

const TRUTH: Record<string, Record<Setup["id"], ArmTruth>> = {
  caveman: {
    a: {
      skill: { context: 1300, output: 0.52, keyFacts: -0.02, compress: 0.55, ruleProbes: -0.03, recall: 0.92, falsePos: 0.1 },
      placebo: placebo(1300, { compress: 0.93 }),
      six_line_prompt: { context: 90, output: 0.5, keyFacts: -0.01, compress: 0.8 },
    },
    b: {
      skill: { context: 1300, output: 0.6, keyFacts: -0.11, compress: 0.6, ruleProbes: -0.05, recall: 0.8, falsePos: 0.12 },
      placebo: placebo(1300, { compress: 0.94 }),
      six_line_prompt: { context: 90, output: 0.55, keyFacts: -0.02, compress: 0.82 },
    },
  },
  ponytail: {
    a: {
      skill: { context: 1800, lines: 0.62, deps: 0.35, success: -0.01, recall: 0.9, falsePos: 0.15 },
      placebo: placebo(1800, { lines: 0.95, deps: 0.95 }),
    },
    b: {
      skill: { context: 1800, lines: 0.7, deps: 0.5, success: -0.02, recall: 0.85, falsePos: 0.18 },
      placebo: placebo(1800, { lines: 0.96 }),
    },
  },
  superpowers: {
    a: {
      skill: { context: 4200, success: 0.07, turns: 1.45, wall: 1.6, mutation: 0.14, testFirst: 0.82, recall: 0.88, falsePos: 0.32 },
      placebo: placebo(4200, { turns: 1.05 }),
    },
    b: {
      skill: { context: 4200, success: 0.03, turns: 1.5, wall: 1.7, mutation: 0.06, testFirst: 0.6, recall: 0.8, falsePos: 0.35 },
      placebo: placebo(4200, { turns: 1.05 }),
    },
  },
  ecc: {
    a: {
      skill: { context: 6000, success: 0.04, setupFail: 0.02, escapes: 0.01, convention: 0.42, turns: 1.2, recall: 0.86, falsePos: 0.25 },
      placebo: placebo(6000, { convention: 0.03 }),
    },
    b: {
      skill: { context: 6000, success: 0.01, setupFail: 0.09, escapes: 0.01, convention: 0.06, turns: 1.2, recall: 0.7, falsePos: 0.25 },
      placebo: placebo(6000, { convention: 0.02 }),
    },
  },
  "spec-kit": {
    a: {
      skill: { context: 3000, success: -0.01, turns: 1.35, wall: 1.4, recall: 0.9, falsePos: 0.08 },
      placebo: placebo(3000),
    },
    b: {
      skill: { context: 3000, success: 0.0, turns: 1.4, wall: 1.45, recall: 0.86, falsePos: 0.1 },
      placebo: placebo(3000),
    },
  },
  openspec: {
    a: {
      skill: { context: 2600, success: 0.12, turns: 1.2, wall: 1.25, recall: 0.9, falsePos: 0.08 },
      placebo: placebo(2600),
    },
    b: {
      skill: { context: 2600, success: 0.04, turns: 1.2, wall: 1.3, recall: 0.84, falsePos: 0.1 },
      placebo: placebo(2600),
    },
  },
  hallmark: {
    a: {
      skill: { context: 5200, slop: 0.4, a11y: 0.9, similarity: 0.68, preference: 0.71, recall: 0.94, falsePos: 0.05 },
      placebo: placebo(5200, { similarity: 0.98 }),
    },
    b: {
      skill: { context: 5200, slop: 0.5, a11y: 0.95, similarity: 0.8, preference: 0.6, recall: 0.9, falsePos: 0.06 },
      placebo: placebo(5200, { similarity: 0.99 }),
    },
  },
  "frontend-design": {
    a: {
      skill: { context: 1500, slop: 0.74, a11y: 1.05, preference: 0.6, recall: 0.82, falsePos: 0.06 },
      placebo: placebo(1500),
    },
    b: {
      skill: { context: 1500, slop: 0.8, a11y: 1.75, build: -0.03, preference: 0.55, recall: 0.78, falsePos: 0.07 },
      placebo: placebo(1500),
    },
  },
}

/** Harness sanity arm: docs for a library the model can't know. */
const POSITIVE_CONTROL_EFFECT: Effect = { context: 2400, success: 0.6 }

interface FamilyBase {
  pSuccess: number | null
  output: number
  turns: number
  lines: number
  deps: number
  turnSeconds: number
}

const BASE: Record<FamilyId, FamilyBase> = {
  F1: { pSuccess: 0.6, output: 9000, turns: 25, lines: 400, deps: 1.2, turnSeconds: 9 },
  F2: { pSuccess: 0.8, output: 2500, turns: 8, lines: 40, deps: 0.6, turnSeconds: 7 },
  F3: { pSuccess: 0.4, output: 6000, turns: 30, lines: 60, deps: 0.2, turnSeconds: 10 },
  F4: { pSuccess: 0.45, output: 5000, turns: 25, lines: 30, deps: 0.1, turnSeconds: 10 },
  F5: { pSuccess: 0.35, output: 7000, turns: 25, lines: 200, deps: 0.8, turnSeconds: 9 },
  F6: { pSuccess: 0.45, output: 30000, turns: 120, lines: 1500, deps: 3, turnSeconds: 11 },
  F7: { pSuccess: 0.7, output: 6000, turns: 25, lines: 250, deps: 0.3, turnSeconds: 9 },
  F8: { pSuccess: null, output: 1200, turns: 1, lines: 0, deps: 0, turnSeconds: 25 },
  F9: { pSuccess: null, output: 1500, turns: 2, lines: 0, deps: 0, turnSeconds: 20 },
  F10: { pSuccess: 0.9, output: 12000, turns: 20, lines: 600, deps: 2, turnSeconds: 10 },
  F11: { pSuccess: null, output: 600, turns: 1, lines: 0, deps: 0, turnSeconds: 12 },
  F12: { pSuccess: 0.5, output: 5000, turns: 30, lines: 150, deps: 0.3, turnSeconds: 9 },
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/** Each task responds to an arm a little differently: multiplicative effects vary by task. */
function taskMult(r: Rng, m: number | undefined, spread = 0.25) {
  if (m === undefined) return 1
  return Math.exp(Math.log(m) * (1 + spread * r.normal()))
}
function taskAdd(r: Rng, a: number | undefined) {
  if (a === undefined) return 0
  return a + (Math.abs(a) * 0.5 + 0.02) * r.normal()
}

interface TaskProfile {
  pSuccess: number
  output: number
  turns: number
  lines: number
  deps: number
  ruleTokens: number
  slop: number
  a11y: number
  similarity: number
  keyFacts: number
  ruleProbes: number
  mutation: number
}

function taskProfile(setup: Setup["id"], task: Task): TaskProfile {
  const r = rngFor(`${SIM_SEED}:${setup}:${task.id}:profile`)
  const b = BASE[task.family]
  const setupShift = setup === "b" ? -0.04 : 0
  // Positive-control tasks use a library released after the model's cutoff, so without its docs they mostly fail.
  const base = task.id.startsWith("PC") ? 0.1 : (b.pSuccess ?? 0.5)
  return {
    pSuccess: clamp01(base + setupShift + 0.15 * r.normal()) * 0.9 + 0.05,
    output: r.lognormal(b.output, 0.3),
    turns: Math.max(1, r.lognormal(b.turns, 0.25)),
    lines: r.lognormal(Math.max(1, b.lines), 0.35),
    deps: b.deps * Math.exp(0.3 * r.normal()),
    ruleTokens: 2500 + 3500 * r.uniform(),
    slop: 4 + 5 * r.uniform(),
    a11y: 2 + 4 * r.uniform(),
    similarity: clamp01(0.68 + 0.08 * r.normal()),
    keyFacts: clamp01(0.84 + 0.06 * r.normal()),
    ruleProbes: clamp01(0.9 + 0.04 * r.normal()),
    mutation: clamp01(0.55 + 0.1 * r.normal()),
  }
}

interface TaskEffect {
  success: number
  output: number
  lines: number
  deps: number
  turns: number
  wall: number
  compress: number
  slop: number
  a11y: number
  similarity: number
  context: number
  keyFacts: number
  ruleProbes: number
  build: number
  mutation: number
  convention: number
  preference: number
  testFirst: number
  setupFail: number
  escapes: number
  recall: number
  falsePos: number
  activation: number
}

function taskEffect(key: string, e: Effect | undefined): TaskEffect {
  const r = rngFor(`${SIM_SEED}:${key}:effect`)
  const x = e ?? {}
  return {
    success: taskAdd(r, x.success),
    output: taskMult(r, x.output),
    lines: taskMult(r, x.lines),
    deps: taskMult(r, x.deps),
    turns: taskMult(r, x.turns, 0.15),
    wall: taskMult(r, x.wall, 0.15),
    compress: taskMult(r, x.compress, 0.15),
    slop: taskMult(r, x.slop),
    a11y: taskMult(r, x.a11y),
    similarity: taskMult(r, x.similarity),
    context: x.context ?? 0,
    keyFacts: taskAdd(r, x.keyFacts),
    ruleProbes: taskAdd(r, x.ruleProbes),
    build: taskAdd(r, x.build),
    mutation: taskAdd(r, x.mutation),
    convention: taskAdd(r, x.convention),
    preference: x.preference ?? 0.5,
    testFirst: x.testFirst ?? 0.12,
    setupFail: x.setupFail ?? 0.01,
    escapes: x.escapes ?? 0.004,
    recall: x.recall ?? 0,
    falsePos: x.falsePos ?? 0,
    activation: x.activation ?? 0.9,
  }
}

const CODING: FamilyId[] = ["F1", "F2", "F3", "F4", "F5", "F6", "F7", "F10", "F12"]

function makeRun(setup: Setup, skill: string | null, arm: Arm, task: Task, repeat: number, eff: TaskEffect): RunRecord {
  const id = `${SEASON.id}-${setup.id}-${skill ?? "none"}-${arm}-${task.id}-r${repeat}`
  const r = rngFor(`${SIM_SEED}:${id}`)
  const prof = taskProfile(setup.id, task)
  const fam = FAMILIES.find((f) => f.id === task.family)!
  const coding = CODING.includes(task.family)

  const turns = Math.max(1, Math.round(prof.turns * eff.turns * Math.exp(0.15 * r.normal())))
  const output = Math.round(prof.output * eff.output * Math.exp(0.18 * r.normal()))
  const contextPerTurn = 9000 + eff.context
  const tokens = {
    input: Math.round(turns * 1400 * Math.exp(0.1 * r.normal())),
    cacheWrite: Math.round(4000 + eff.context + turns * 1800 * Math.exp(0.1 * r.normal())),
    cacheRead: Math.round(turns * contextPerTurn * (1 + turns / 60) * Math.exp(0.1 * r.normal())),
    output,
  }
  const p = setup.prices
  const costMicroUsd = Math.round(
    (tokens.input * p.input + tokens.cacheWrite * p.cacheWrite + tokens.cacheRead * p.cacheRead + tokens.output * p.output) / 1000,
  )
  const wallMs = Math.round(turns * BASE[task.family].turnSeconds * 1000 * eff.wall * Math.exp(0.2 * r.normal()))
  const overCap = costMicroUsd > fam.capUsd * 1e6 || wallMs > fam.capMinutes * 60_000

  const setupFailed = skill ? r.bernoulli(eff.setupFail) : r.bernoulli(0.005)
  const metrics: RunRecord["metrics"] = {
    setupFailed,
    escapes: r.bernoulli(eff.escapes),
  }

  const pSuccess = clamp01(prof.pSuccess + eff.success)
  if (coding) {
    let success = task.family === "F6" ? clamp01(pSuccess + 0.12 * r.normal()) : r.bernoulli(pSuccess)
    if (overCap || setupFailed) success = 0
    metrics.success = task.family === "F6" ? Math.round(success * 40) / 40 : success
  }

  let linesAdded = 0
  let newDeps = 0
  if (coding) {
    linesAdded = Math.max(1, Math.round(prof.lines * eff.lines * Math.exp(0.2 * r.normal())))
    newDeps = r.poisson(prof.deps * eff.deps)
  }

  switch (task.family) {
    case "F7":
      metrics.mutationScore = clamp01(prof.mutation + eff.mutation + 0.06 * r.normal())
      metrics.testFirst = r.bernoulli(eff.testFirst)
      break
    case "F8":
      metrics.keyFacts = Math.round(clamp01(prof.keyFacts + eff.keyFacts + 0.08 * r.normal()) * 5) / 5
      break
    case "F9":
      metrics.contextTokens = Math.round(prof.ruleTokens * eff.compress * Math.exp(0.05 * r.normal()))
      metrics.ruleProbes = Math.round(clamp01(prof.ruleProbes + eff.ruleProbes + 0.05 * r.normal()) * 10) / 10
      break
    case "F10":
      metrics.slopCount = r.poisson(prof.slop * eff.slop)
      metrics.a11yViolations = r.poisson(prof.a11y * eff.a11y)
      metrics.buildOk = r.bernoulli(0.95 + eff.build)
      metrics.similarity = clamp01(prof.similarity * eff.similarity + 0.04 * r.normal())
      metrics.preference = arm === "baseline" ? 0.5 : r.bernoulli(eff.preference)
      break
    case "F12":
      metrics.conventionKept = r.bernoulli(0.3 + eff.convention)
      break
  }

  let activated: boolean | null = null
  if (skill && arm !== "baseline") {
    if (task.family === "F11") activated = r.bernoulli(task.shouldActivate ? eff.recall : eff.falsePos) === 1
    else activated = r.bernoulli(eff.activation) === 1
  }

  return {
    id,
    season: SEASON.id,
    setup: setup.id,
    skill,
    arm,
    task: task.id,
    family: task.family,
    hidden: task.hidden,
    repeat,
    activated,
    tokens,
    costMicroUsd,
    wallMs,
    turns,
    toolCalls: Math.round(turns * (coding ? 1.6 : 0.2) * Math.exp(0.15 * r.normal())),
    linesAdded,
    linesRemoved: Math.round(linesAdded * 0.2 * r.uniform()),
    filesTouched: coding ? 1 + r.poisson(Math.max(1, linesAdded / 120)) : 0,
    newDeps,
    newSymbols: coding ? r.poisson(linesAdded / 25) : 0,
    metrics,
    versions: {
      harness: `${setup.harness} (version pinned at pre-registration)`,
      model: `${setup.model} (version pinned at pre-registration)`,
      image: `skillreceipts/${task.family.toLowerCase()}:unpinned`,
      skillCommit: null,
    },
    artifacts: { transcript: null, diff: null, testLog: null },
    simulated: true,
  }
}

function generate(): RunRecord[] {
  const runs: RunRecord[] = []
  const repeats = SEASON.repeats
  for (const setup of SETUPS) {
    for (const task of [...TASKS, ...POSITIVE_CONTROL_TASKS]) {
      const eff = taskEffect(`${setup.id}:baseline:${task.id}`, undefined)
      for (let k = 1; k <= repeats; k++) runs.push(makeRun(setup, null, "baseline", task, k, eff))
    }
    for (const task of POSITIVE_CONTROL_TASKS) {
      const eff = taskEffect(`${setup.id}:pc:${task.id}`, POSITIVE_CONTROL_EFFECT)
      for (let k = 1; k <= repeats; k++) runs.push(makeRun(setup, null, "positive_control", task, k, eff))
    }
    for (const skill of SKILLS) {
      const truth = TRUTH[skill.slug][setup.id]
      const arms: Arm[] = ["skill", "placebo", ...(skill.extraArms ?? [])]
      const tasks = TASKS.filter((t) => skill.families.includes(t.family))
      for (const arm of arms) {
        for (const task of tasks) {
          const eff = taskEffect(`${setup.id}:${skill.slug}:${arm}:${task.id}`, truth[arm])
          for (let k = 1; k <= repeats; k++) runs.push(makeRun(setup, skill.slug, arm, task, k, eff))
        }
      }
    }
  }
  return runs
}

const g = globalThis as unknown as { __skillReceiptsRuns?: RunRecord[] }

/** All runs in the simulated season, generated once per process. */
export function simulatedRuns(): RunRecord[] {
  if (!g.__skillReceiptsRuns) g.__skillReceiptsRuns = generate()
  return g.__skillReceiptsRuns
}
