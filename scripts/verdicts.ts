import { engine } from "@/lib/data"
import { SKILLS } from "@/lib/registry"
const t0 = Date.now()
const e = engine()
console.log("runs", e.runs.length, "ms", Date.now() - t0)
for (const s of SKILLS) for (const setup of ["a", "b"] as const) for (const r of e.skill(s.slug, setup)) {
  const f = (x?: { est: number; lo: number; hi: number; tasks: number } | null) => x ? `${x.est.toFixed(1)} [${x.lo.toFixed(1)}, ${x.hi.toFixed(1)}] n=${x.tasks}` : "—"
  console.log(setup, r.claim.id.padEnd(28), r.verdict.padEnd(14), "B:", f(r.vsBaseline), " P:", f(r.vsPlacebo), "mde", r.mde?.toFixed(1), "tgt", r.target, r.guards.map(g => (g.failed ? "FAIL " : "ok ") + f(g.effect)).join(" | "))
}
for (const setup of ["a","b"] as const) { const pc = e.positiveControl(setup); console.log("PC", setup, pc?.est.toFixed(1), pc?.lo.toFixed(1)); console.log("act caveman", e.activation("caveman", setup)) }
console.log("ms total", Date.now() - t0)
