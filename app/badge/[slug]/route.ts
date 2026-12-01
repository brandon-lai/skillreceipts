import { badgeFor, badgeSvg } from "@/lib/badge"
import { DATA_IS_SIMULATED, engine } from "@/lib/data"
import { SKILLS } from "@/lib/registry"

export const dynamicParams = false
export const generateStaticParams = () => SKILLS.map((s) => ({ slug: s.slug }))

export async function GET(_req: Request, ctx: RouteContext<"/badge/[slug]">) {
  const { slug } = await ctx.params
  const svg = badgeSvg(badgeFor(engine(), slug, DATA_IS_SIMULATED))
  return new Response(svg, {
    headers: { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  })
}
