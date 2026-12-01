import { describe, expect, it } from "vitest"
import { holm, mde, pairedTest, passK, tQuantile } from "@/lib/stats/math"
import { decide, guardFails, orientedEffect } from "@/lib/stats/engine"

const m = (o: Record<string, number[]>) => new Map(Object.entries(o))

describe("math", () => {
  it("t quantile matches tables", () => {
    expect(tQuantile(0.975, 10)).toBeCloseTo(2.228, 3)
    expect(tQuantile(0.975, 1000)).toBeCloseTo(1.962, 2)
  })

  it("pairs by task, so a shared task effect cancels", () => {
    const skill = m({ a: [10, 10], b: [110, 110], c: [1010, 1010] })
    const base = m({ a: [12, 12], b: [112, 112], c: [1012, 1012] })
    const t = pairedTest(skill, base)!
    expect(t.diff).toBe(-2)
    expect(t.se).toBe(0)
    expect(t.tasks).toBe(3)
  })

  it("skips tasks only one arm ran", () => {
    expect(pairedTest(m({ a: [1], b: [1] }), m({ a: [0] }))).toBeNull()
  })

  it("Holm adjusts step-down and keeps input order", () => {
    expect(holm([0.01, 0.04, 0.03])).toEqual([0.03, 0.06, 0.06])
  })

  it("pass^k is all-k-succeed, averaged over tasks", () => {
    expect(passK(m({ a: [1, 1, 1, 1, 1], b: [1, 1, 1, 1, 0] }), 5)).toBe(0.5)
    expect(passK(m({ a: [1, 1, 1, 1, 0] }), 1)).toBeCloseTo(0.8)
  })

  it("MDE reproduces the PRD's 2.8·√(0.5/n) at n = 300", () => {
    const se = Math.sqrt(0.5 / 300)
    expect(mde(se, 10_000)).toBeCloseTo(2.8 * se, 2)
  })
})

describe("oriented effects", () => {
  it("relative, lower is better: 40% fewer tokens reads as +40", () => {
    const e = orientedEffect(m({ a: [60], b: [55], c: [65] }), m({ a: [100], b: [100], c: [100] }), { compare: "relative", better: "lower" })!
    expect(e.est).toBeCloseTo(40)
  })

  it("points, higher is better: success share to percentage points", () => {
    const e = orientedEffect(m({ a: [1, 1], b: [0, 1] }), m({ a: [1, 0], b: [0, 0] }), { compare: "points", better: "higher" })!
    expect(e.est).toBeCloseTo(50)
  })
})

const eff = (est: number, lo: number, hi: number) => ({ est, lo, hi, se: 1, df: 20, tasks: 21, p: 0.01, alpha: 0.05, comparatorMean: 1, skillMean: 1 })

describe("verdict rules (pre-registered)", () => {
  const base = { claimed: 50, target: 50, mde: 10, guardsFailed: false }
  it("holds when it beats both arms and the interval reaches the claim", () => {
    expect(decide({ ...base, vsBaseline: eff(45, 35, 55), vsPlacebo: eff(40, 30, 50) }).verdict).toBe("holds")
  })
  it("partial when the whole interval sits below the claim", () => {
    expect(decide({ ...base, vsBaseline: eff(30, 20, 40), vsPlacebo: eff(30, 20, 40) }).verdict).toBe("partial")
  })
  it("not supported when powered and the interval includes zero", () => {
    expect(decide({ ...base, vsBaseline: eff(2, -5, 9), vsPlacebo: eff(1, -6, 8) }).verdict).toBe("not_supported")
  })
  it("not supported when the placebo explains the gain", () => {
    const d = decide({ ...base, vsBaseline: eff(20, 10, 30), vsPlacebo: eff(1, -8, 10) })
    expect(d.verdict).toBe("not_supported")
    expect(d.reason).toMatch(/placebo/)
  })
  it("inconclusive without power", () => {
    expect(decide({ ...base, mde: 80, vsBaseline: eff(2, -40, 44), vsPlacebo: eff(1, -40, 42) }).verdict).toBe("inconclusive")
  })
  it("harmful beats everything when a guard fails", () => {
    expect(decide({ ...base, guardsFailed: true, vsBaseline: eff(60, 50, 70), vsPlacebo: eff(60, 50, 70) }).verdict).toBe("harmful")
  })
  it("a claim with no size holds once it beats both", () => {
    expect(decide({ ...base, claimed: null, target: 10, vsBaseline: eff(5, 1, 9), vsPlacebo: eff(5, 1, 9) }).verdict).toBe("holds")
  })
})

describe("guards", () => {
  const prd5 = { rule: "prd5" as const, limit: 5 }
  it("fails a real drop of more than 5 points", () => {
    expect(guardFails(prd5, { est: -8, lo: -12, hi: -4 })).toBe(true)
  })
  it("does not fail on noise around zero, even with an estimate under −5", () => {
    expect(guardFails(prd5, { est: -6, lo: -14, hi: 2 })).toBe(false)
  })
  it("a drop of exactly the limit, with float noise, is not more than the limit", () => {
    expect(guardFails(prd5, { est: -5.000000000000003, lo: -7.2, hi: -2.8 })).toBe(false)
  })
  it("cost or wall time that has certainly doubled fails the 'may not double' guard", () => {
    const guard = { rule: "whole" as const, limit: 100 }
    const metric = { compare: "relative" as const, better: "lower" as const }
    const base = m({ t1: [10, 10], t2: [20, 20], t3: [15, 15], t4: [12, 12] })
    const exactlyDouble = m({ t1: [20, 20], t2: [40, 40], t3: [30, 30], t4: [24, 24] })
    const moreThanDouble = m({ t1: [25, 27], t2: [35, 35], t3: [31, 31], t4: [28, 28] })
    const halfAgain = m({ t1: [15, 15], t2: [30, 31], t3: [22, 23], t4: [18, 18] })
    // Every task exactly doubles: the interval collapses onto +100%, which counts as doubled.
    const even = m({ t1: [10, 10], t2: [10, 10], t3: [10, 10] })
    const evenDouble = m({ t1: [20, 20], t2: [20, 20], t3: [20, 20] })
    expect(guardFails(guard, orientedEffect(evenDouble, even, metric))).toBe(true)
    expect(guardFails(guard, orientedEffect(moreThanDouble, base, metric))).toBe(true)
    expect(guardFails(guard, orientedEffect(halfAgain, base, metric))).toBe(false)
    // Cost halving is good, and must never trip the guard.
    expect(guardFails(guard, orientedEffect(base, exactlyDouble, metric))).toBe(false)
  })
  it("whole: fails only when the entire interval is past the limit", () => {
    expect(guardFails({ rule: "whole", limit: 100 }, { est: -150, lo: -200, hi: -101 })).toBe(true)
    expect(guardFails({ rule: "whole", limit: 100 }, { est: -150, lo: -200, hi: -90 })).toBe(false)
  })
})
