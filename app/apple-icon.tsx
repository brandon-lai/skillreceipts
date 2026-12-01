import { ImageResponse } from "next/og"
import { HEX } from "@/lib/design"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: HEX.counter }}>
        <div style={{ width: 120, height: 140, background: HEX.receipt, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: "0 6px 16px rgba(24,28,33,.18)" }}>
          <div style={{ width: 72, height: 6, background: HEX.rule }} />
          <div style={{ width: 72, height: 6, background: HEX.rule }} />
          <div style={{ marginTop: 6, padding: "4px 10px", border: `5px solid ${HEX.holds}`, borderRadius: 6, transform: "rotate(-8deg)", color: HEX.holds, fontSize: 26, fontWeight: 900, letterSpacing: 2 }}>
            HOLDS
          </div>
        </div>
      </div>
    ),
    size,
  )
}
