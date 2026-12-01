import type { Arm, FamilyId, MetricKey } from "@/lib/registry"

export interface TokenCounts {
  input: number
  cacheWrite: number
  cacheRead: number
  output: number
}

/** One agent run: the unit every published number traces back to. */
export interface RunRecord {
  id: string
  season: string
  setup: "a" | "b"
  /** The skill under test for skill/placebo/extra arms; null for baseline and positive control. */
  skill: string | null
  arm: Arm
  task: string
  family: FamilyId
  hidden: boolean
  repeat: number
  /** Whether the skill loaded during the run (null when no skill is installed). */
  activated: boolean | null
  tokens: TokenCounts
  /** Computed from tokens × the setup's pinned list prices. Never accepted from a runner. */
  costMicroUsd: number
  wallMs: number
  turns: number
  toolCalls: number
  linesAdded: number
  linesRemoved: number
  filesTouched: number
  newDeps: number
  newSymbols: number
  /** Verifier outputs. success is 0/1, or a share for partial-credit families. */
  metrics: Partial<Record<MetricKey, number>>
  versions: { harness: string; model: string; image: string; skillCommit: string | null }
  artifacts: { transcript: string | null; diff: string | null; testLog: string | null }
  simulated: boolean
}

export function metricValue(run: RunRecord, key: MetricKey): number | undefined {
  switch (key) {
    case "outputTokens":
      return run.tokens.output
    case "costMicroUsd":
      return run.costMicroUsd
    case "wallMs":
      return run.wallMs
    case "linesAdded":
      return run.linesAdded
    case "newDeps":
      return run.newDeps
    default:
      return run.metrics[key]
  }
}
