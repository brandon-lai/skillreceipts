import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { CLAIM_MAX, ISSUE_URL_MAX, REQUEST_CATEGORIES, parseRequest } from "@/lib/requests"

const TEMPLATE = readFileSync(".github/ISSUE_TEMPLATE/test-request.yml", "utf8")

function form(over: Record<string, string> = {}) {
  const fd = new FormData()
  const base = {
    skillName: "Terse",
    repoUrl: "https://github.com/example/terse",
    claim: "Cuts output tokens by half with no loss of accuracy",
    claimSourceUrl: "https://github.com/example/terse/blob/main/README.md",
    category: "token-saving",
    isAuthor: "yes",
    ...over,
  }
  for (const [k, v] of Object.entries(base)) fd.set(k, v)
  return fd
}

function link(over: Record<string, string> = {}) {
  const p = parseRequest(form(over))
  if (!p.ok) throw new Error(`expected a valid request, got ${JSON.stringify(p.errors)}`)
  return p.url
}

/** Each query value, decoded the way GitHub's server reads it and the way decodeURIComponent does. */
function fields(url: string) {
  const u = new URL(url)
  const raw = Object.fromEntries(u.search.slice(1).split("&").map((pair) => pair.split("=") as [string, string]))
  const decoded = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, decodeURIComponent(v)]))
  return { u, params: Object.fromEntries(u.searchParams), decoded }
}

const KEYS = ["template", "title", "skill-name", "repository", "claim", "claim-source", "category", "author"]

describe("issue link", () => {
  const tricky = `Saves 50% & more #1 — "always" + 'never'.\nSecond line: résumé, 日本語, emoji 🚀, 100%25 literal`

  it("carries & # % + quotes, line breaks and non-ASCII through unchanged", () => {
    const url = link({ skillName: `A&B #2 + "quoted" 'name' 50%`, claim: tricky, repoUrl: "https://github.com/x/y?a=1&b=2#readme" })
    const { u, params, decoded } = fields(url)
    expect(u.origin + u.pathname).toBe("https://github.com/brandon-lai/skillreceipts/issues/new")
    expect(u.hash).toBe("")
    expect(Object.keys(params)).toEqual(KEYS)
    for (const read of [params, decoded]) {
      expect(read.claim).toBe(tricky)
      expect(read["skill-name"]).toBe(`A&B #2 + "quoted" 'name' 50%`)
      expect(read.title).toBe(`Test request: A&B #2 + "quoted" 'name' 50%`)
      expect(read.repository).toBe("https://github.com/x/y?a=1&b=2#readme")
    }
    expect(url).not.toMatch(/[\s+#"]/)
  })

  it("sends LF line breaks when the textarea posts CRLF", () => {
    const { params } = fields(link({ claim: "First line of the claim\r\nsecond line\rthird" }))
    expect(params.claim).toBe("First line of the claim\nsecond line\nthird")
  })

  it("opens the issue form and leaves labelling to it", () => {
    const { params } = fields(link())
    expect(params.template).toBe("test-request.yml")
    expect(params.category).toBe("Token saving")
    expect(params.author).toBe("Yes, I wrote it or maintain it")
    expect(params).not.toHaveProperty("labels")
    expect(params).not.toHaveProperty("body")
  })

  it("takes a claim at the cap, under the link budget, and refuses one past it", () => {
    const unit = `Cuts tokens 50% & keeps "accuracy" + speed #1, 'always'.\n`
    const atCap = unit.repeat(Math.ceil(CLAIM_MAX / unit.length)).slice(0, CLAIM_MAX - 1) + "!"
    expect(atCap).toHaveLength(CLAIM_MAX)
    const url = link({ claim: atCap, skillName: "n".repeat(120) })
    expect(fields(url).params.claim).toBe(atCap)
    expect(url.length).toBeLessThanOrEqual(ISSUE_URL_MAX)

    const p = parseRequest(form({ claim: atCap + "x" }))
    expect(p.ok).toBe(false)
    if (!p.ok) expect(p.errors).toEqual({ claim: `Shorten the claim to ${CLAIM_MAX} characters` })
  })

  it("refuses a request whose link would be too long, on the field that makes it so", () => {
    const cjk = parseRequest(form({ claim: "半分のトークンで同じ精度を保ちます。".repeat(20) }))
    expect(cjk.ok).toBe(false)
    if (!cjk.ok) expect(cjk.errors.claim).toMatch(/^Too long to fit in the link to GitHub, where accented/)

    const longUrl = parseRequest(form({ claimSourceUrl: `https://github.com/example/terse/blob/main/${"a".repeat(2500)}.md` }))
    expect(longUrl.ok).toBe(false)
    if (!longUrl.ok) expect(longUrl.errors).toEqual({ claimSourceUrl: "Too long to fit in the link to GitHub. Shorten it." })
  })

  it("matches the issue form: every field it fills exists there as a text field", () => {
    const elements = TEMPLATE.split(/\n\s+- type: /).slice(1).map((block) => ({
      type: block.split(/\s/)[0],
      id: block.match(/\n\s+id: ([\w-]+)/)?.[1],
    }))
    const filled = KEYS.filter((k) => k !== "template" && k !== "title")
    expect(elements.filter((e) => e.id).map((e) => e.id)).toEqual(filled)
    for (const e of elements.filter((e) => e.id)) expect(["input", "textarea"]).toContain(e.type)
    expect(TEMPLATE).toMatch(/^labels: \["test-request"\]$/m)
    for (const [, label] of REQUEST_CATEGORIES) expect(TEMPLATE).toContain(label)
  })
})

describe("validation", () => {
  it("names each bad field before anything leaves the site", () => {
    const p = parseRequest(form({ repoUrl: "http://github.com/x", claim: "short", category: "crypto", isAuthor: "" }))
    expect(p.ok).toBe(false)
    if (!p.ok) expect(Object.keys(p.errors).sort()).toEqual(["category", "claim", "isAuthor", "repoUrl"])
  })

  it("drops a contact field that a page from before this change still posts, since the issue is public", () => {
    const fd = form()
    fd.set("contact", "me@example.com")
    const p = parseRequest(fd)
    expect(p.ok).toBe(true)
    if (p.ok) expect(p.url).not.toContain("example.com")
  })
})
