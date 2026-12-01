import { ImageResponse } from "next/og"
import { engine } from "@/lib/data"
import { HEX } from "@/lib/design"
import { OG_SIZE, OgReceipt, OgStamp, ogFonts } from "@/lib/og"
import { SKILLS, skillBySlug } from "@/lib/registry"

export const alt = "A Skill Receipts receipt: the skill's claims with their verdict stamps on setup A, from simulated data"
export const size = OG_SIZE
export const contentType = "image/png"

export function generateStaticParams() {
  return SKILLS.map((s) => ({ slug: s.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const skill = skillBySlug(slug)
  const results = skill ? engine().skill(slug, "a") : []
  return new ImageResponse(
    (
      <OgReceipt>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 34 }}>
          <div style={{ fontSize: 80, fontFamily: "Archivo Condensed", fontWeight: 800, letterSpacing: -2 }}>{skill?.name ?? "Skill Receipts"}</div>
          <div style={{ fontSize: 28, color: HEX.muted, marginTop: 6 }}>Season 1, setup A: Claude Code with Claude</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 24 }}>
          {results.slice(0, 3).map((r, i) => (
            <div key={r.claim.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: `2px solid ${HEX.rule}`, padding: "12px 0" }}>
              <span style={{ fontSize: 32 }}>{r.claim.claimedLabel}</span>
              <OgStamp verdict={r.verdict} rotate={-3 - i} scale={0.62} />
            </div>
          ))}
        </div>
      </OgReceipt>
    ),
    { ...OG_SIZE, fonts: await ogFonts() },
  )
}
