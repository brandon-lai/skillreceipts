import type { Verdict } from "@/lib/registry"

export const VERDICT_LABEL: Record<Verdict, string> = {
  holds: "Holds",
  partial: "Partial",
  not_supported: "Not supported",
  inconclusive: "Inconclusive",
  harmful: "Harmful",
}

export const VERDICT_RULE: Record<Verdict, string> = {
  holds: "Beats both no skill and the placebo, and the interval reaches the claimed size.",
  partial: "Beats both, but the whole interval sits below the claimed size.",
  not_supported: "The test could have seen the effect, and the skill didn’t beat both comparisons.",
  inconclusive: "The interval is too wide to say either way.",
  harmful: "A guard metric got clearly worse, whatever the claim did.",
}

export const VERDICT_ORDER: Verdict[] = ["holds", "partial", "inconclusive", "not_supported", "harmful"]
