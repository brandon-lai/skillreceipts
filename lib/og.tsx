import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { HEX } from "@/lib/design"
import type { Verdict } from "@/lib/registry"
import { VERDICT_LABEL } from "@/lib/verdict"

export const OG_SIZE = { width: 1200, height: 630 }

/** Static Archivo instances (OFL), because Satori can't use the variable woff2 the site loads. */
export async function ogFonts() {
  const load = (f: string) => readFile(join(process.cwd(), "lib/og-fonts", f))
  const [regular, bold, condensed] = await Promise.all([
    load("Archivo-Regular.ttf"),
    load("Archivo-Bold.ttf"),
    load("ArchivoCondensed-ExtraBold.ttf"),
  ])
  return [
    { name: "Archivo", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Archivo", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Archivo Condensed", data: condensed, weight: 800 as const, style: "normal" as const },
  ]
}

const STAMP: Record<Verdict, { color: string; bg: string; fg: string }> = {
  holds: { color: HEX.holds, bg: "transparent", fg: HEX.holds },
  partial: { color: HEX.partial, bg: "transparent", fg: HEX.partial },
  not_supported: { color: HEX.notSupported, bg: "transparent", fg: HEX.notSupported },
  inconclusive: { color: HEX.inconclusive, bg: "transparent", fg: HEX.inconclusive },
  harmful: { color: HEX.harmful, bg: HEX.harmful, fg: HEX.receipt },
}

export function OgStamp({ verdict, rotate = -6, scale = 1 }: { verdict: Verdict; rotate?: number; scale?: number }) {
  const s = STAMP[verdict]
  const label = VERDICT_LABEL[verdict].toUpperCase()
  return (
    <div
      style={{
        display: "flex",
        flexShrink: 0,
        padding: `${10 * scale}px ${22 * scale}px`,
        border: `${6 * scale}px solid ${s.color}`,
        borderRadius: 8 * scale,
        background: s.bg,
        color: s.fg,
        fontFamily: "Archivo Condensed",
        fontSize: 44 * scale,
        fontWeight: 800,
        whiteSpace: "nowrap",
        transform: `rotate(${rotate}deg)`,
      }}
    >
      {label}
    </div>
  )
}

/** A receipt on the counter: the shared frame for every share image. */
export function OgReceipt({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: HEX.counter, padding: "40px 80px 0", fontFamily: "Archivo" }}>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          background: HEX.receipt,
          padding: "44px 56px",
          color: HEX.ink,
          boxShadow: "0 10px 30px rgba(24,28,33,.14)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: HEX.muted }}>
          <span style={{ fontFamily: "Archivo Condensed", fontWeight: 800, fontSize: 30, color: HEX.ink }}>Skill Receipts</span>
          <span style={{ background: HEX.simTint, color: HEX.onSimTint, padding: "2px 12px", borderRadius: 4 }}>Simulated data</span>
        </div>
        <div style={{ height: 6, background: HEX.ink, marginTop: 22 }} />
        {children}
      </div>
    </div>
  )
}
