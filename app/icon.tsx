import { ImageResponse } from "next/og"
import { HEX } from "@/lib/design"

export const size = { width: 32, height: 32 }
export const contentType = "image/png"

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: HEX.receipt, borderRadius: 4 }}>
        <div style={{ width: 24, height: 24, border: `3px solid ${HEX.holds}`, borderRadius: 3, transform: "rotate(-8deg)", display: "flex", alignItems: "center", justifyContent: "center", }}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
            <path d="M2.5 8.5 L6.5 12 L13.5 4" fill="none" stroke={HEX.holds} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    ),
    size,
  )
}
