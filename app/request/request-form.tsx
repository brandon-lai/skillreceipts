"use client"

import { ArrowUpRightIcon } from "lucide-react"
import { useActionState, useEffect, useRef, useState, type FormEvent } from "react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { AUTHOR_CHOICES, CLAIM_MAX, REQUEST_CATEGORIES, parseRequest, type FieldErrors } from "@/lib/requests"
import { submitRequest, type RequestState } from "./actions"

const CATEGORY_ITEMS = REQUEST_CATEGORIES.map(([value, label]) => ({ value, label }))
const AUTHOR_ITEMS = AUTHOR_CHOICES.map(([value, label]) => ({ value, label }))
const NO_ERRORS: FieldErrors = {}

export function RequestForm() {
  // Without JavaScript the form posts to the server action, which runs the same check and
  // redirects. With it, the check runs here and the browser goes straight to GitHub, so the
  // action never runs and Back returns to this form as it was left.
  const [state, action] = useActionState<RequestState, FormData>(submitRequest, { status: "idle" })
  const values: Record<string, string> = state.status === "invalid" ? state.values : {}
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null)
  const errors = clientErrors ?? (state.status === "invalid" ? state.errors : NO_ERRORS)
  const [claimLength, setClaimLength] = useState(() => (values.claim ?? "").trim().length)
  const over = claimLength > CLAIM_MAX
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()
  }, [errors])

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const parsed = parseRequest(new FormData(e.currentTarget))
    if (!parsed.ok) return setClientErrors(parsed.errors)
    setClientErrors(null)
    window.location.assign(parsed.url)
  }

  return (
    <form ref={formRef} action={action} onSubmit={onSubmit} noValidate>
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
          <Textarea id="claim" name="claim" rows={4} defaultValue={values.claim} onChange={(e) => setClaimLength(e.currentTarget.value.trim().length)} aria-invalid={!!errors.claim || undefined} aria-describedby={errors.claim ? "claim-desc claim-count claim-err" : "claim-desc claim-count"} />
          <p id="claim-count" className={cn("text-[14px] tabular-nums", over ? "font-semibold text-foreground" : "text-muted-foreground")}>
            {claimLength} of {CLAIM_MAX} characters{over && `, ${claimLength - CLAIM_MAX} too many`}
          </p>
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
            <Select name="category" items={CATEGORY_ITEMS} defaultValue={values.category || null}>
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
            <Select name="isAuthor" items={AUTHOR_ITEMS} defaultValue={values.isAuthor || null}>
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

        <div className="flex flex-col items-start gap-3">
          <Button type="submit" aria-describedby="submit-note">
            Continue on GitHub
            <ArrowUpRightIcon aria-hidden strokeWidth={2.25} />
          </Button>
          <p id="submit-note" className="text-[14px] text-muted-foreground">
            This opens a new issue with your answers filled in. Nothing is sent until you submit the issue on GitHub.
          </p>
        </div>
      </FieldGroup>
    </form>
  )
}
