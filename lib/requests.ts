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

export const AUTHOR_CHOICES = [
  ["yes", "Yes, I wrote it or maintain it"],
  ["no", "No, I use it"],
] as const

/** The issue form in .github/ISSUE_TEMPLATE. It applies the test-request label itself. */
export const ISSUE_TEMPLATE = "test-request.yml"

export const CLAIM_MAX = 500

/**
 * Measured on 2026-12-02: github.com answers 500 once a URL passes about 6,500 characters, and
 * request headers count against the same limit, so a signed-in browser's cookies leave less room.
 * A signed-out visitor is sent to /login with the whole URL re-encoded into return_to, which can
 * grow it by two thirds. English text at every field's cap stays well under this; accented and
 * non-Latin letters cost 6 to 12 characters each once encoded, so they can reach it first.
 */
export const ISSUE_URL_MAX = 2500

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
    .max(CLAIM_MAX, `Shorten the claim to ${CLAIM_MAX} characters`),
  claimSourceUrl: https,
  category: z.enum(REQUEST_CATEGORIES.map(([v]) => v) as [string, ...string[]], { message: "Pick a category" }),
  isAuthor: z.enum(AUTHOR_CHOICES.map(([v]) => v) as [string, ...string[]], { message: "Say whether you wrote the skill" }),
})

export type RequestInput = z.infer<typeof requestSchema>
export type RequestField = keyof RequestInput
export type FieldErrors = Partial<Record<RequestField, string>>
export type ParsedRequest = { ok: true; value: RequestInput; url: string } | { ok: false; errors: FieldErrors }

const FIELDS = Object.keys(requestSchema.shape) as RequestField[]

/** Text fields as the form holds them: a textarea submits CRLF line breaks, the page shows LF. */
export function formValues(fd: FormData): Record<string, string> {
  return Object.fromEntries(
    FIELDS.map((k) => {
      const v = fd.get(k)
      return [k, typeof v === "string" ? v.replace(/\r\n?/g, "\n") : ""]
    }),
  )
}

/** One check for both paths: the browser runs it before leaving for GitHub, the no-script server action after a post. */
export function parseRequest(fd: FormData): ParsedRequest {
  const r = requestSchema.safeParse(formValues(fd))
  if (!r.success) {
    const errors: FieldErrors = {}
    for (const issue of r.error.issues) errors[issue.path[0] as RequestField] ??= issue.message
    return { ok: false, errors }
  }
  const url = issueUrl(r.data)
  if (url.length > ISSUE_URL_MAX) {
    const field = heaviestField(r.data)
    return { ok: false, errors: { [field]: tooLong(r.data[field]) } }
  }
  return { ok: true, value: r.data, url }
}

const labelOf = (list: readonly (readonly [string, string])[], value: string) => list.find(([v]) => v === value)?.[1] ?? value

/** A new issue from the test-request form, each field filled in by its id. */
export function issueUrl(v: RequestInput): string {
  const query: [string, string][] = [
    ["template", ISSUE_TEMPLATE],
    ["title", `Test request: ${v.skillName}`],
    ["skill-name", v.skillName],
    ["repository", v.repoUrl],
    ["claim", v.claim],
    ["claim-source", v.claimSourceUrl],
    ["category", labelOf(REQUEST_CATEGORIES, v.category)],
    ["author", labelOf(AUTHOR_CHOICES, v.isAuthor)],
  ]
  // encodeURIComponent writes a space as %20, never +, so every decoder reads the same text back.
  return `${REPO_URL}/issues/new?${query.map(([k, x]) => `${k}=${encodeURIComponent(x)}`).join("&")}`
}

function heaviestField(v: RequestInput): "skillName" | "repoUrl" | "claim" | "claimSourceUrl" {
  const cost = (s: string) => encodeURIComponent(s).length
  const costs = [
    ["skillName", 2 * cost(v.skillName)], // sent twice: in the title and in its own field
    ["repoUrl", cost(v.repoUrl)],
    ["claim", cost(v.claim)],
    ["claimSourceUrl", cost(v.claimSourceUrl)],
  ] as const
  return costs.reduce((a, b) => (b[1] > a[1] ? b : a))[0]
}

function tooLong(value: string): string {
  return /[^\x20-\x7e\n]/.test(value)
    ? "Too long to fit in the link to GitHub, where accented and non-Latin letters take more room. Shorten it."
    : "Too long to fit in the link to GitHub. Shorten it."
}
