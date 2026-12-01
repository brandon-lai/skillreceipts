import type postgres from "postgres"
import { z } from "zod"
import { REPO_URL } from "@/lib/site"

export const REQUEST_CATEGORIES = [
  ["token-saving", "Token saving"],
  ["simplicity", "Simplicity"],
  ["process", "Process"],
  ["harness", "Harness"],
  ["spec-driven", "Spec-driven"],
  ["design", "Design"],
  ["other", "Something else"],
] as const

const https = z
  .string()
  .trim()
  .url("Enter a full link, starting with https://")
  .refine((v) => v.startsWith("https://"), "Enter a full link, starting with https://")

export const requestSchema = z.object({
  skillName: z.string().trim().min(1, "Name the skill").max(120, "Keep the name under 120 characters"),
  repoUrl: https,
  claim: z
    .string()
    .trim()
    .min(10, "Quote the claim in at least 10 characters")
    .max(2000, "Keep the claim under 2,000 characters"),
  claimSourceUrl: https,
  category: z.enum(REQUEST_CATEGORIES.map(([v]) => v) as [string, ...string[]], { message: "Pick a category" }),
  isAuthor: z.enum(["yes", "no"], { message: "Say whether you wrote the skill" }),
  contact: z.string().trim().max(200, "Keep contact under 200 characters").optional().transform((v) => v || null),
})

export type RequestInput = z.infer<typeof requestSchema>
export type FieldErrors = Partial<Record<keyof RequestInput, string>>

export function parseRequest(fd: FormData): { ok: true; value: RequestInput } | { ok: false; errors: FieldErrors } {
  const raw = Object.fromEntries(
    ["skillName", "repoUrl", "claim", "claimSourceUrl", "category", "isAuthor", "contact"].map((k) => [k, fd.get(k) ?? undefined]),
  )
  const r = requestSchema.safeParse(raw)
  if (r.success) return { ok: true, value: r.data }
  const errors: FieldErrors = {}
  for (const issue of r.error.issues) {
    const k = issue.path[0] as keyof RequestInput
    errors[k] ??= issue.message
  }
  return { ok: false, errors }
}

export async function insertRequest(db: postgres.Sql, v: RequestInput): Promise<number> {
  const [row] = await db<{ id: string }[]>`
    insert into test_requests (skill_name, repo_url, claim, claim_source_url, category, is_author, contact)
    values (${v.skillName}, ${v.repoUrl}, ${v.claim}, ${v.claimSourceUrl}, ${v.category}, ${v.isAuthor === "yes"}, ${v.contact})
    returning id`
  return Number(row.id)
}

/** The fallback while no database is connected: a GitHub issue with the form's fields filled in. */
export function issueUrl(fields: Partial<Record<keyof RequestInput, string | null>>): string {
  const body = [
    `**Skill:** ${fields.skillName ?? ""}`,
    `**Repository:** ${fields.repoUrl ?? ""}`,
    `**Claim, quoted:** ${fields.claim ?? ""}`,
    `**Where the claim is made:** ${fields.claimSourceUrl ?? ""}`,
    `**Category:** ${fields.category ?? ""}`,
    `**I wrote this skill:** ${fields.isAuthor ?? ""}`,
  ].join("\n\n")
  const q = new URLSearchParams({ title: `Test request: ${fields.skillName || "skill name"}`, body, labels: "test-request" })
  return `${REPO_URL}/issues/new?${q}`
}
