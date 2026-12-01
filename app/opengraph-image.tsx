import { ImageResponse } from "next/og"
import { HEX } from "@/lib/design"
import { OG_SIZE, OgReceipt, OgStamp, ogFonts } from "@/lib/og"

export const alt = "Skill Receipts: agent skills tested against their own claims, with a verdict stamp for each claim"
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image() {
  return new ImageResponse(
    (
      <OgReceipt>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 40 }}>
          <div style={{ fontSize: 76, fontFamily: "Archivo Condensed", fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, maxWidth: 900 }}>
            Do agent skills do what they claim?
          </div>
          <div style={{ fontSize: 30, color: HEX.muted, marginTop: 18 }}>
            Each claim from the README, tested against no skill and a placebo.
          </div>
        </div>
        <div style={{ display: "flex", gap: 24, marginTop: 46, alignItems: "center" }}>
          <OgStamp verdict="holds" rotate={-5} scale={0.8} />
          <OgStamp verdict="partial" rotate={-2} scale={0.8} />
          <OgStamp verdict="not_supported" rotate={-6} scale={0.8} />
          <OgStamp verdict="harmful" rotate={-3} scale={0.8} />
        </div>
      </OgReceipt>
    ),
    { ...OG_SIZE, fonts: await ogFonts() },
  )
}
