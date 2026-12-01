// Needs a local Postgres. Creates and drops its own database, so it never touches real data.
// Skipped when TEST_DATABASE_ADMIN_URL is unset and no local server answers.
import { readFileSync } from "node:fs"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import { insertRequest, parseRequest } from "@/lib/requests"

const ADMIN = process.env.TEST_DATABASE_ADMIN_URL ?? "postgres://localhost:5432/postgres"
const DB = `skillreceipts_test_${process.pid}`
const url = ADMIN.replace(/\/[^/]*$/, `/${DB}`)

function form(over: Record<string, string> = {}) {
  const fd = new FormData()
  const base = {
    skillName: "Terse",
    repoUrl: "https://github.com/example/terse",
    claim: "Cuts output tokens by half with no loss of accuracy",
    claimSourceUrl: "https://github.com/example/terse/blob/main/README.md",
    category: "token-saving",
    isAuthor: "yes",
    contact: "",
    ...over,
  }
  for (const [k, v] of Object.entries(base)) fd.set(k, v)
  return fd
}

let admin: postgres.Sql
let db: postgres.Sql
let available = true

beforeAll(async () => {
  admin = postgres(ADMIN, { max: 1, onnotice: () => {} })
  try {
    await admin.unsafe(`create database ${DB}`)
  } catch (e) {
    available = false
    console.warn(`Skipping database tests: no Postgres at ${ADMIN} (${(e as Error).message})`)
    return
  }
  db = postgres(url, { max: 2, prepare: false, onnotice: () => {} })
  await db.unsafe(readFileSync("db/migrations/001_test_requests.sql", "utf8"))
})

afterAll(async () => {
  await db?.end()
  if (available) await admin.unsafe(`drop database if exists ${DB} with (force)`)
  await admin.end()
})

describe("test_requests write path", () => {
  it("stores a valid request with contact left empty as null", async () => {
    if (!available) return
    const p = parseRequest(form())
    expect(p.ok).toBe(true)
    if (!p.ok) return
    const id = await insertRequest(db, p.value)
    const [row] = await db`select * from test_requests where id = ${id}`
    expect(row).toMatchObject({ skill_name: "Terse", category: "token-saving", is_author: true, contact: null, status: "new" })
  })

  it("rejects bad input before it reaches the database", () => {
    const p = parseRequest(form({ repoUrl: "http://github.com/x", claim: "short", category: "crypto", isAuthor: "" }))
    expect(p.ok).toBe(false)
    if (p.ok) return
    expect(Object.keys(p.errors).sort()).toEqual(["category", "claim", "isAuthor", "repoUrl"])
  })

  it("the database refuses what the form would refuse, even if the form is bypassed", async () => {
    if (!available) return
    await expect(
      db`insert into test_requests (skill_name, repo_url, claim, claim_source_url, category, is_author)
         values ('x', 'javascript:alert(1)', 'long enough claim', 'https://a.b', 'token-saving', false)`,
    ).rejects.toThrow(/check constraint/)
  })

  it("has row-level security on, so the public API can't read contact details", async () => {
    if (!available) return
    const [t] = await db`select relrowsecurity from pg_class where relname = 'test_requests'`
    expect(t.relrowsecurity).toBe(true)
  })
})

describe("server action", () => {
  it("refuses loudly with no database and hands back a prefilled issue link", async () => {
    vi.resetModules()
    vi.stubEnv("DATABASE_URL", "")
    const { submitRequest } = await import("@/app/request/actions")
    const r = await submitRequest({ status: "idle" }, form())
    expect(r.status).toBe("offline")
    if (r.status !== "offline") return
    expect(r.issueUrl).toContain("/issues/new?")
    expect(decodeURIComponent(r.issueUrl.replace(/\+/g, " "))).toContain("Cuts output tokens by half")
    vi.unstubAllEnvs()
  })

  it("saves through the action when a database is connected", async () => {
    if (!available) return
    vi.resetModules()
    vi.stubEnv("DATABASE_URL", url)
    const { submitRequest } = await import("@/app/request/actions")
    const r = await submitRequest({ status: "idle" }, form({ skillName: "Via action" }))
    expect(r.status).toBe("saved")
    const [{ n }] = await db`select count(*)::int as n from test_requests where skill_name = 'Via action'`
    expect(n).toBe(1)
    const g = globalThis as unknown as { __skillReceiptsSql?: postgres.Sql }
    await g.__skillReceiptsSql?.end()
    g.__skillReceiptsSql = undefined
    vi.unstubAllEnvs()
  })
})
