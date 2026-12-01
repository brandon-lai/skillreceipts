import { describe, expect, it } from "vitest"
import { CLAIMS, SETUPS } from "@/lib/registry"
import { simulatedRuns } from "@/lib/sim/generate"
import { createEngine } from "@/lib/stats/engine"

describe("simulated dataset", () => {
  const runs = simulatedRuns()

  it("is deterministic", () => {
    const g = globalThis as unknown as { __skillReceiptsRuns?: unknown }
    const before = JSON.stringify(runs.slice(0, 50))
    delete g.__skillReceiptsRuns
    expect(JSON.stringify(simulatedRuns().slice(0, 50))).toBe(before)
  })

  it("marks every run simulated and stores cost as integer micro-dollars", () => {
    for (const r of runs) {
      expect(r.simulated).toBe(true)
      expect(Number.isInteger(r.costMicroUsd)).toBe(true)
    }
  })

  it("computes cost from tokens at the setup's list prices", () => {
    const r = runs[0]
    const p = SETUPS.find((s) => s.id === r.setup)!.prices
    const expected = Math.round((r.tokens.input * p.input + r.tokens.cacheWrite * p.cacheWrite + r.tokens.cacheRead * p.cacheRead + r.tokens.output * p.output) / 1000)
    expect(r.costMicroUsd).toBe(expected)
  })

  it("runs 5 repeats per task per arm", () => {
    const counts = new Map<string, number>()
    for (const r of runs) {
      const k = `${r.setup}|${r.skill}|${r.arm}|${r.task}`
      counts.set(k, (counts.get(k) ?? 0) + 1)
    }
    expect(new Set(counts.values())).toEqual(new Set([5]))
  })

  it("gives every claim a verdict on every setup", () => {
    const e = createEngine(runs)
    for (const c of CLAIMS) for (const s of SETUPS) expect(e.claim(c.id, s.id).verdict).toBeTruthy()
  })
})
