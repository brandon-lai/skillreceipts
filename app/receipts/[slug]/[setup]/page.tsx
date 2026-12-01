import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ReceiptView } from "@/components/receipt-view"
import { SETUPS, SKILLS, setupById, skillBySlug } from "@/lib/registry"

export const dynamicParams = false
export const generateStaticParams = () => SKILLS.flatMap((s) => SETUPS.map((x) => ({ slug: s.slug, setup: x.id })))

export async function generateMetadata({ params }: PageProps<"/receipts/[slug]/[setup]">): Promise<Metadata> {
  const p = await params
  const s = skillBySlug(p.slug)
  const x = setupById(p.setup)
  if (!s || !x) return {}
  return { title: `${s.name} receipt, setup ${x.id.toUpperCase()}`, description: `${s.name} claims tested on ${x.label}. Simulated until Season 1 runs.` }
}

export default async function Page({ params }: PageProps<"/receipts/[slug]/[setup]">) {
  const p = await params
  const skill = skillBySlug(p.slug)
  const setup = setupById(p.setup)
  if (!skill || !setup) notFound()
  return <ReceiptView skill={skill} setup={setup} />
}
