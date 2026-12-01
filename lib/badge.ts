import { HEX } from "@/lib/design"
import { CLAIMS, SETUPS, type Verdict } from "@/lib/registry"
import type { Engine } from "@/lib/stats/engine"
import { VERDICT_LABEL } from "@/lib/verdict"

const COLOR: Record<Verdict, string> = {
  holds: HEX.holds,
  partial: HEX.partial,
  not_supported: HEX.notSupported,
  inconclusive: HEX.inconclusive,
  harmful: HEX.harmful,
}

/** The verified badge text, in the PRD's form: "claim holds on 2 of 3 setups". */
export function badgeFor(eng: Engine, slug: string, simulated: boolean) {
  const primary = CLAIMS.find((c) => c.skill === slug && c.primary) ?? CLAIMS.find((c) => c.skill === slug)!
  const verdicts = SETUPS.map((s) => eng.claim(primary.id, s.id).verdict)
  const rank: Verdict[] = ["harmful", "holds", "partial", "not_supported", "inconclusive"]
  const top = rank.find((v) => verdicts.includes(v))!
  const n = verdicts.filter((v) => v === top).length
  const msg = `${simulated ? "simulated: " : ""}claim ${VERDICT_LABEL[top].toLowerCase()} on ${n} of ${SETUPS.length} setups`
  return { label: "Skill Receipts", message: msg, color: COLOR[top] }
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/** A flat shields-style badge; width estimated at 6.5px per character of 11px Verdana. */
export function badgeSvg({ label, message, color }: { label: string; message: string; color: string }) {
  const w = (s: string) => Math.round(s.length * 6.5 + 12)
  const lw = w(label)
  const mw = w(message)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${lw + mw}" height="20" role="img" aria-label="${esc(`${label}: ${message}`)}">
<title>${esc(`${label}: ${message}`)}</title>
<rect width="${lw}" height="20" fill="${HEX.ink}"/>
<rect x="${lw}" width="${mw}" height="20" fill="${color}"/>
<g fill="${HEX.receipt}" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11">
<text x="${lw / 2}" y="14" text-anchor="middle">${esc(label)}</text>
<text x="${lw + mw / 2}" y="14" text-anchor="middle">${esc(message)}</text>
</g>
</svg>`
}
