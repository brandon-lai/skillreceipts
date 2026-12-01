"use server"

import { hasDatabase, sql } from "@/lib/db"
import { insertRequest, issueUrl, parseRequest, type FieldErrors } from "@/lib/requests"

export type RequestState =
  | { status: "idle" }
  | { status: "invalid"; errors: FieldErrors; values: Record<string, string> }
  | { status: "saved"; id: number; skillName: string }
  | { status: "offline"; issueUrl: string; values: Record<string, string> }
  | { status: "error"; issueUrl: string; values: Record<string, string> }

export async function submitRequest(_prev: RequestState, fd: FormData): Promise<RequestState> {
  const values = Object.fromEntries([...fd.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]))
  const parsed = parseRequest(fd)
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors, values }
  // Refuse loudly rather than pretend: with no database the request would be lost.
  if (!hasDatabase) return { status: "offline", issueUrl: issueUrl(parsed.value), values }
  try {
    const id = await insertRequest(sql(), parsed.value)
    return { status: "saved", id, skillName: parsed.value.skillName }
  } catch (e) {
    console.error("test_requests insert failed", e)
    return { status: "error", issueUrl: issueUrl(parsed.value), values }
  }
}
