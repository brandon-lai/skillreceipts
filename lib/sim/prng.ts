// Seeded randomness for the simulated dataset. Same seed, same receipts, every build.

export function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  // murmur3 finaliser, so seeds from near-identical strings don't start correlated
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return h >>> 0
}

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Rng = ReturnType<typeof rngFor>

export function rngFor(key: string) {
  const u = mulberry32(hashString(key))
  const normal = () => {
    let x = 0
    while (x === 0) x = u()
    return Math.sqrt(-2 * Math.log(x)) * Math.cos(2 * Math.PI * u())
  }
  return {
    uniform: u,
    normal,
    bernoulli: (p: number) => (u() < Math.min(1, Math.max(0, p)) ? 1 : 0),
    poisson: (lambda: number) => {
      const l = Math.exp(-Math.max(0, lambda))
      let k = 0
      let p = 1
      do {
        k++
        p *= u()
      } while (p > l)
      return k - 1
    },
    lognormal: (median: number, sigma: number) => median * Math.exp(sigma * normal()),
  }
}
