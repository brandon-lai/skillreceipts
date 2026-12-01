"use client"

import { useActionState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { REQUEST_CATEGORIES } from "@/lib/requests"
import { submitRequest, type RequestState } from "./actions"

const CATEGORY_ITEMS = REQUEST_CATEGORIES.map(([value, label]) => ({ value, label }))
const AUTHOR_ITEMS = [
  { value: "yes", label: "Yes, I wrote it or maintain it" },
  { value: "no", label: "No, I use it" },
]

export function RequestForm() {
  const [state, action, pending] = useActionState<RequestState, FormData>(submitRequest, { status: "idle" })
  const errors = state.status === "invalid" ? state.errors : {}
  const values: Record<string, string> = "values" in state ? state.values : {}
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.status !== "invalid") return
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()
  }, [state])

  if (state.status === "saved") {
    return (
      <div role="status" className="rounded-xl bg-well p-5 text-[16px]">
        <p className="font-bold">Request {state.id} received for {state.skillName}.</p>
        <p className="mt-1">
          Next we draft a claim card from the quote and send it to the author to check the wording before anything runs.
        </p>
      </div>
    )
  }

  return (
    <form ref={formRef} action={action} noValidate key={JSON.stringify(state)}>
      <FieldGroup>
        <Field data-invalid={!!errors.skillName || undefined}>
          <FieldLabel htmlFor="skillName">Skill name</FieldLabel>
          <Input id="skillName" name="skillName" autoComplete="off" defaultValue={values.skillName} aria-invalid={!!errors.skillName || undefined} aria-describedby={errors.skillName ? "skillName-err" : undefined} />
          {errors.skillName && <FieldError id="skillName-err">{errors.skillName}</FieldError>}
        </Field>

        <Field data-invalid={!!errors.repoUrl || undefined}>
          <FieldLabel htmlFor="repoUrl">Repository</FieldLabel>
          <Input id="repoUrl" name="repoUrl" type="url" inputMode="url" autoComplete="url" spellCheck={false} placeholder="https://github.com/…" defaultValue={values.repoUrl} aria-invalid={!!errors.repoUrl || undefined} aria-describedby={errors.repoUrl ? "repoUrl-err" : undefined} />
          {errors.repoUrl && <FieldError id="repoUrl-err">{errors.repoUrl}</FieldError>}
        </Field>

        <Field data-invalid={!!errors.claim || undefined}>
          <FieldLabel htmlFor="claim">The claim, quoted</FieldLabel>
          <FieldDescription id="claim-desc">
            Copy it word for word from the README. We test what the skill says it does, nothing else.
          </FieldDescription>
          <Textarea id="claim" name="claim" rows={4} defaultValue={values.claim} aria-invalid={!!errors.claim || undefined} aria-describedby={errors.claim ? "claim-desc claim-err" : "claim-desc"} />
          {errors.claim && <FieldError id="claim-err">{errors.claim}</FieldError>}
        </Field>

        <Field data-invalid={!!errors.claimSourceUrl || undefined}>
          <FieldLabel htmlFor="claimSourceUrl">Where the claim is made</FieldLabel>
          <Input id="claimSourceUrl" name="claimSourceUrl" type="url" inputMode="url" spellCheck={false} placeholder="https://github.com/…/README.md" defaultValue={values.claimSourceUrl} aria-invalid={!!errors.claimSourceUrl || undefined} aria-describedby={errors.claimSourceUrl ? "claimSourceUrl-err" : undefined} />
          {errors.claimSourceUrl && <FieldError id="claimSourceUrl-err">{errors.claimSourceUrl}</FieldError>}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!errors.category || undefined}>
            <FieldLabel htmlFor="category">Category</FieldLabel>
            <Select name="category" items={CATEGORY_ITEMS} defaultValue={values.category ?? null}>
              <SelectTrigger id="category" aria-invalid={!!errors.category || undefined} aria-describedby={errors.category ? "category-err" : undefined}>
                <SelectValue placeholder="Pick one" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_ITEMS.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && <FieldError id="category-err">{errors.category}</FieldError>}
          </Field>

          <Field data-invalid={!!errors.isAuthor || undefined}>
            <FieldLabel htmlFor="isAuthor">Did you write it?</FieldLabel>
            <Select name="isAuthor" items={AUTHOR_ITEMS} defaultValue={values.isAuthor ?? null}>
              <SelectTrigger id="isAuthor" aria-invalid={!!errors.isAuthor || undefined} aria-describedby={errors.isAuthor ? "isAuthor-err" : undefined}>
                <SelectValue placeholder="Pick one" />
              </SelectTrigger>
              <SelectContent>
                {AUTHOR_ITEMS.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.isAuthor && <FieldError id="isAuthor-err">{errors.isAuthor}</FieldError>}
          </Field>
        </div>

        <Field data-invalid={!!errors.contact || undefined}>
          <FieldLabel htmlFor="contact">How to reach you (optional)</FieldLabel>
          <FieldDescription id="contact-desc">An email or GitHub handle, used only to send the claim card and the 7-day preview.</FieldDescription>
          <Input id="contact" name="contact" autoComplete="email" spellCheck={false} defaultValue={values.contact} aria-describedby={errors.contact ? "contact-desc contact-err" : "contact-desc"} aria-invalid={!!errors.contact || undefined} />
          {errors.contact && <FieldError id="contact-err">{errors.contact}</FieldError>}
        </Field>

        {(state.status === "offline" || state.status === "error") && (
          <div role="alert" className="rounded-xl bg-sim-tint p-4 text-[15px] text-on-sim-tint">
            <p className="font-bold">
              {state.status === "offline"
                ? "Not saved. Requests can’t be stored on this site yet, because it has no database connected."
                : "Not saved. The database refused the request."}
            </p>
            <p className="mt-1">
              Nothing you typed is lost: <a href={state.issueUrl} className="font-bold underline">open it as a GitHub issue</a>{" "}
              with every field filled in.
            </p>
          </div>
        )}

        <div>
          <Button type="submit" disabled={pending}>
            {pending ? "Sending…" : "Send the request"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
