"use client"

import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

export function BadgeCopy({ slug, name, origin }: { slug: string; name: string; origin: string }) {
  const badge = `${origin}/badge/${slug}`
  const markdown = `[![Skill Receipts: ${name}](${badge})](${origin}/receipts/${slug})`
  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown)
      toast("Badge markdown copied")
    } catch {
      toast("Couldn’t reach the clipboard. Select the text and copy it instead.")
    }
  }
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" className="w-full" />}>Get the README badge</PopoverTrigger>
      <PopoverContent align="start" side="bottom" className="w-[min(22rem,calc(100vw-2rem))]">
        <PopoverTitle>Verified badge</PopoverTitle>
        <PopoverDescription>
          It reads the primary claim across both setups and says “simulated” until Season 1 runs. It expires when a new
          season runs or a major model ships.
        </PopoverDescription>
        {/* eslint-disable-next-line @next/next/no-img-element -- the badge is an SVG route, there is nothing to optimise */}
        <img src={`/badge/${slug}`} alt={`Badge preview for ${name}`} height={20} className="h-5 w-auto self-start" />
        <pre className="figure overflow-x-auto overscroll-x-contain rounded-sm bg-well p-2 text-[12px] leading-relaxed whitespace-pre-wrap break-all">
          {markdown}
        </pre>
        <Button onClick={copy}>Copy markdown</Button>
      </PopoverContent>
    </Popover>
  )
}
