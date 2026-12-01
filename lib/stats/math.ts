// Small, dependency-free statistics. Every function is pure and unit-tested.

export function mean(xs: number[]): number {
  if (xs.length === 0) return NaN
  let s = 0
  for (const x of xs) s += x
  return s / xs.length
}

/** Sample standard deviation (n − 1). */
export function sd(xs: number[]): number {
  if (xs.length < 2) return NaN
  const m = mean(xs)
  let s = 0
  for (const x of xs) s += (x - m) ** 2
  return Math.sqrt(s / (xs.length - 1))
}

function logGamma(x: number): number {
  // Lanczos approximation, g = 7.
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ]
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x)
  x -= 1
  let a = c[0]
  const t = x + 7.5
  for (let i = 1; i < 9; i++) a += c[i] / (x + i)
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a)
}

/** Regularised incomplete beta I_x(a, b), by Lentz's continued fraction. */
function incompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const front = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x))
  if (x > (a + 1) / (a + b + 2)) return 1 - incompleteBeta(1 - x, b, a)
  const tiny = 1e-30
  let f = 1
  let c = 1
  let d = 0
  for (let i = 0; i <= 300; i++) {
    const m = Math.floor(i / 2)
    let num: number
    if (i === 0) num = 1
    else if (i % 2 === 0) num = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m))
    else num = -((a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1))
    d = 1 + num * d
    if (Math.abs(d) < tiny) d = tiny
    d = 1 / d
    c = 1 + num / c
    if (Math.abs(c) < tiny) c = tiny
    const cd = c * d
    f *= cd
    if (Math.abs(1 - cd) < 1e-12) break
  }
  return (front * (f - 1)) / a
}

/** CDF of Student's t with df degrees of freedom. */
export function tCdf(t: number, df: number): number {
  const x = df / (df + t * t)
  const tail = 0.5 * incompleteBeta(x, df / 2, 0.5)
  return t >= 0 ? 1 - tail : tail
}

/** Quantile of Student's t, by bisection on the CDF. */
export function tQuantile(p: number, df: number): number {
  if (p <= 0 || p >= 1) throw new RangeError("p must be in (0, 1)")
  let lo = -1e3
  let hi = 1e3
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    if (tCdf(mid, df) < p) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/** Standard normal quantile (Acklam). */
export function zQuantile(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239]
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572]
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416]
  const pl = 0.02425
  if (p < pl) {
    const q = Math.sqrt(-2 * Math.log(p))
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  }
  if (p > 1 - pl) return -zQuantile(1 - p)
  const q = p - 0.5
  const r = q * q
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
}

export interface PairedTest {
  /** Mean of per-task differences (skill − comparator), in the metric's units. */
  diff: number
  se: number
  /** Number of tasks (clusters) both arms ran. */
  tasks: number
  df: number
  /** Two-sided p-value for diff = 0. */
  p: number
  /** Comparator's mean across the same tasks, used to express relative effects. */
  comparatorMean: number
  skillMean: number
}

/**
 * Paired per-task test. Runs are clustered by task, so each task contributes one
 * difference of arm means; the standard error comes from the spread of those
 * differences across tasks (Adding Error Bars to Evals, §clustered/paired).
 */
export function pairedTest(skill: Map<string, number[]>, comparator: Map<string, number[]>): PairedTest | null {
  const diffs: number[] = []
  const cm: number[] = []
  const sm: number[] = []
  for (const [task, xs] of skill) {
    const ys = comparator.get(task)
    if (!ys || ys.length === 0 || xs.length === 0) continue
    const a = mean(xs)
    const b = mean(ys)
    diffs.push(a - b)
    cm.push(b)
    sm.push(a)
  }
  if (diffs.length < 2) return null
  const diff = mean(diffs)
  const se = sd(diffs) / Math.sqrt(diffs.length)
  const df = diffs.length - 1
  const p = se === 0 ? (diff === 0 ? 1 : 0) : 2 * (1 - tCdf(Math.abs(diff / se), df))
  return { diff, se, tasks: diffs.length, df, p, comparatorMean: mean(cm), skillMean: mean(sm) }
}

/** Holm step-down adjusted p-values, returned in input order. */
export function holm(ps: number[]): number[] {
  const m = ps.length
  const order = ps.map((p, i) => ({ p, i })).sort((x, y) => x.p - y.p)
  const adj = new Array<number>(m)
  let running = 0
  order.forEach(({ p, i }, rank) => {
    running = Math.max(running, Math.min(1, (m - rank) * p))
    adj[i] = running
  })
  return adj
}

/** Per-claim alpha at its Holm rank: 0.05 / (m − rank). */
export function holmAlphas(ps: number[], alpha = 0.05): number[] {
  const m = ps.length
  const order = ps.map((p, i) => ({ p, i })).sort((x, y) => x.p - y.p)
  const out = new Array<number>(m)
  order.forEach(({ i }, rank) => (out[i] = alpha / (m - rank)))
  return out
}

function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return r
}

/**
 * pass^k from τ-bench: the chance that k runs of the same task all succeed,
 * estimated per task as C(c, k) / C(n, k) and averaged across tasks.
 */
export function passK(successesByTask: Map<string, number[]>, k: number): number {
  const per: number[] = []
  for (const xs of successesByTask.values()) {
    const n = xs.length
    if (n < k) continue
    const c = xs.filter((x) => x >= 1).length
    per.push(choose(c, k) / choose(n, k))
  }
  return mean(per)
}

/**
 * Minimum detectable effect at 80% power for a paired test with this standard error:
 * (t_{1−α/2} + z_{0.80}) × SE. The PRD's MDE ≈ 2.8 √(0.5/n) is this at α = .05, p = .5.
 */
export function mde(se: number, df: number, alpha = 0.05): number {
  return (tQuantile(1 - alpha / 2, df) + zQuantile(0.8)) * se
}
