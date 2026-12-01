import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ReceiptView } from "@/components/receipt-view"
import { SETUPS, SKILLS, skillBySlug } from "@/lib/registry"

export const dynamicParams = false
export const generateStaticParams = () => SKILLS.map((s) => ({ slug: s.slug }))

export async function generateMetadata({ params }: PageProps<"/receipts/[slug]">): Promise<Metadata> {
  const s = skillBySlug((await params).slug)
  if (!s) return {}
  return { title: `${s.name} receipt`, description: `Each claim ${s.name} makes, next to what was measured, with the verdict stamped on top. Simulated until Season 1 runs.` }
}

export default async function Page({ params }: PageProps<"/receipts/[slug]">) {
  const skill = skillBySlug((await params).slug)
  if (!skill) notFound()
  return <ReceiptView skill={skill} setup={SETUPS[0]} />
}
