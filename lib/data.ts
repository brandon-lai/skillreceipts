import { simulatedRuns } from "@/lib/sim/generate"
import { createEngine, type Engine } from "@/lib/stats/engine"

const g = globalThis as unknown as { __skillReceiptsEngine?: Engine }

/**
 * The results store. Season 1 has not run, so the only store is the simulated one;
 * every page that reads results says so. Real runs replace simulatedRuns() here.
 */
export function engine(): Engine {
  if (!g.__skillReceiptsEngine) g.__skillReceiptsEngine = createEngine(simulatedRuns())
  return g.__skillReceiptsEngine
}

export const DATA_IS_SIMULATED = true
