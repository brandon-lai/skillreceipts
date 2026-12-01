import { engine } from "@/lib/data"
import { SETUPS, SKILLS } from "@/lib/registry"

export const dynamicParams = false
export const generateStaticParams = () => SKILLS.flatMap((s) => SETUPS.map((x) => ({ file: `${s.slug}-${x.id}.jsonl` })))

/** One run per line, the same record the run pages show. Hidden-task artifacts are never in it. */
export async function GET(_req: Request, ctx: RouteContext<"/data/[file]">) {
  const { file } = await ctx.params
  const m = /^(.+)-([ab])\.jsonl$/.exec(file)
  if (!m) return new Response("Not found", { status: 404 })
  const runs = engine().runsFor(m[1], m[2] as "a" | "b")
  const body = runs.map((r) => JSON.stringify(r)).join("\n") + "\n"
  return new Response(body, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "content-disposition": `attachment; filename="skillreceipts-s1-${file}"`,
    },
  })
}
