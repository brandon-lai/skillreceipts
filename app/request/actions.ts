"use server"

import { redirect } from "next/navigation"
import { formValues, parseRequest, type FieldErrors } from "@/lib/requests"

export type RequestState =
  | { status: "idle" }
  | { status: "invalid"; errors: FieldErrors; values: Record<string, string> }

/**
 * The path for a browser without JavaScript: the same check the form runs in the browser,
 * then a 303 to the prefilled issue on GitHub. Nothing is stored here.
 */
export async function submitRequest(_prev: RequestState, fd: FormData): Promise<RequestState> {
  const parsed = parseRequest(fd)
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors, values: formValues(fd) }
  redirect(parsed.url)
}
