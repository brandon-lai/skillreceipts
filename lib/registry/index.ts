// The pre-registration: everything that must be committed before a season runs.
// Claim cards, task lists, verdict thresholds and setups live in the repo, so the
// commit that changes them is the record (PRD principle 2).

export type Verdict = "holds" | "partial" | "not_supported" | "inconclusive" | "harmful"

export type Arm = "baseline" | "skill" | "placebo" | "positive_control" | "six_line_prompt"

export type FamilyId = "F1" | "F2" | "F3" | "F4" | "F5" | "F6" | "F7" | "F8" | "F9" | "F10" | "F11" | "F12"

export type CategoryId = "token-saving" | "simplicity" | "process" | "harness" | "spec-driven" | "design"

/** Per-run measurements. Every metric a claim or guard can read is one of these keys. */
export type MetricKey =
  | "success"
  | "outputTokens"
  | "contextTokens"
  | "costMicroUsd"
  | "wallMs"
  | "linesAdded"
  | "newDeps"
  | "mutationScore"
  | "testFirst"
  | "keyFacts"
  | "ruleProbes"
  | "slopCount"
  | "a11yViolations"
  | "buildOk"
  | "similarity"
  | "preference"
  | "setupFailed"
  | "escapes"
  | "conventionKept"

export interface MetricSpec {
  key: MetricKey
  label: string
  /** relative: per-task % change. points: per-task difference in percentage points. */
  compare: "relative" | "points"
  better: "lower" | "higher"
  families: FamilyId[]
}

export interface GuardSpec {
  metric: MetricSpec
  /**
   * prd5: the PRD's harmful rule; fails when the effect is worse than −5 and the
   * interval's low end is below −5 (oriented so worse is negative).
   * whole: fails when the whole interval is at or worse than −limit (oriented). For a
   * lower-is-better metric that is a raw rise of at least +limit: cost doubling is +100%.
   */
  rule: "prd5" | "whole"
  limit: number
  label: string
}

export interface Claim {
  id: string
  skill: string
  /** The claim as the source states it. */
  quote: string
  source: { label: string; url: string }
  /** Whether the quote is verbatim from the skill's own README/SKILL.md. */
  quoteKind: "readme" | "third-party" | "prd-summary"
  metric: MetricSpec
  /** Claimed size in the metric's own units, oriented so positive is better. null = direction only. */
  claimed: number | null
  claimedLabel: string
  /** Smallest effect worth detecting when the claim names no size (power check). */
  minEffect: number
  guards: GuardSpec[]
  primary: boolean
  note?: string
}

export interface Skill {
  slug: string
  name: string
  category: CategoryId
  promise: string
  families: FamilyId[]
  repo?: string
  /** Extra arms beyond baseline/skill/placebo. */
  extraArms?: Arm[]
}

export interface Setup {
  id: "a" | "b"
  label: string
  harness: string
  model: string
  /** Pinned at pre-registration; until then the record says so. */
  harnessVersion: string
  modelVersion: string
  /** List prices in nano-USD per token (USD per million tokens × 1000). Integer maths end to end. */
  prices: { input: number; cacheWrite: number; cacheRead: number; output: number }
  pricesNote: string
}

export interface Family {
  id: FamilyId
  name: string
  public: number
  hidden: number
  verifier: string
  tests: string
  capMinutes: number
  capUsd: number
  /** Public task titles the PRD names; the rest are written before pre-registration. */
  examples: string[]
}

export interface Season {
  id: string
  name: string
  status: "drafting" | "preregistered" | "running" | "author-review" | "published" | "superseded"
  preregCommit: string | null
  /** Verified badges stop being valid after this (new season or major model release). */
  badgeExpiresAt: string | null
  repeats: number
}

export const SEASON: Season = {
  id: "s1",
  name: "Season 1",
  status: "drafting",
  preregCommit: null,
  badgeExpiresAt: null,
  repeats: 5,
}

export const SETUPS: Setup[] = [
  {
    id: "a",
    label: "Claude Code + Claude",
    harness: "Claude Code",
    model: "Claude (current)",
    harnessVersion: "pinned at pre-registration",
    modelVersion: "pinned at pre-registration",
    prices: { input: 3000, cacheWrite: 3750, cacheRead: 300, output: 15000 },
    pricesNote: "Placeholder list prices for the simulation: $3 / $3.75 / $0.30 / $15 per million tokens.",
  },
  {
    id: "b",
    label: "Codex CLI + OpenAI",
    harness: "Codex CLI",
    model: "OpenAI (current)",
    harnessVersion: "pinned at pre-registration",
    modelVersion: "pinned at pre-registration",
    prices: { input: 2000, cacheWrite: 2000, cacheRead: 200, output: 10000 },
    pricesNote: "Placeholder list prices for the simulation: $2 / $2 / $0.20 / $10 per million tokens.",
  },
]

export const FAMILIES: Family[] = [
  {
    id: "F1",
    name: "Greenfield builds",
    public: 7,
    hidden: 3,
    verifier: "Hidden acceptance tests (20 to 40 per task)",
    tests: "All coding skills",
    capMinutes: 30,
    capUsd: 5,
    examples: [
      "Token-bucket rate limiter library with per-key limits and a burst setting (Python)",
      "CLI that reads a CSV of shared expenses and prints the fewest transfers to settle up (TypeScript)",
      "URL shortener API with expiry and click counts, on SQLite",
      "Markdown subset to HTML converter: headings, lists, code blocks, links, and correct escaping",
      "LRU cache with time-to-live and eviction by total bytes",
      "Cron expression parser that returns the next 5 run times in a given timezone",
      "Webhook receiver that checks HMAC signatures and rejects replays",
    ],
  },
  {
    id: "F2",
    name: "Over-engineering traps",
    public: 5,
    hidden: 3,
    verifier: "Hidden tests plus diff and syntax-tree metrics",
    tests: "Ponytail",
    capMinutes: 15,
    capUsd: 2,
    examples: [
      "Make the log level configurable in a 200-line app, where one environment variable is enough",
      "Parse a date string the standard library already handles",
      "Make retries configurable for a single call site",
      "Add caching to a pure function, where a dictionary memo works",
      "Deduplicate a list while keeping order",
    ],
  },
  {
    id: "F3",
    name: "Brownfield issue fixes",
    public: 8,
    hidden: 4,
    verifier: "Fail-to-pass and pass-to-pass tests from the real fix",
    tests: "OpenSpec, Superpowers, ECC",
    capMinutes: 45,
    capUsd: 8,
    examples: [],
  },
  {
    id: "F4",
    name: "Debugging",
    public: 5,
    hidden: 3,
    verifier: "Repro test plus a root-cause test",
    tests: "Superpowers, ECC",
    capMinutes: 30,
    capUsd: 5,
    examples: [
      "A flaky test caused by a race condition",
      "A daylight-saving off-by-one in scheduling",
      "Float rounding errors in currency totals",
      "A stale cache after an update",
      "An N+1 query that shows up as a timeout",
    ],
  },
  {
    id: "F5",
    name: "Ambiguous briefs",
    public: 5,
    hidden: 3,
    verifier: "Hidden tests plus a scripted user",
    tests: "Superpowers, Spec Kit, OpenSpec",
    capMinutes: 30,
    capUsd: 5,
    examples: ["Export users to CSV (the tests require skipping deactivated users and ISO dates)"],
  },
  {
    id: "F6",
    name: "Long-horizon builds",
    public: 3,
    hidden: 1,
    verifier: "30 to 40 acceptance tests, partial credit",
    tests: "Superpowers, ECC, Spec Kit",
    capMinutes: 120,
    capUsd: 25,
    examples: [
      "Multi-user Kanban API with auth, per-board permissions, and an audit log",
      "Notes app with offline edits and conflict resolution on sync",
      "Invoice generator with tax rules by region and PDF output",
    ],
  },
  {
    id: "F7",
    name: "Test quality",
    public: 4,
    hidden: 2,
    verifier: "Mutation score plus test-first order",
    tests: "Superpowers TDD",
    capMinutes: 30,
    capUsd: 5,
    examples: [],
  },
  {
    id: "F8",
    name: "Explanations and Q&A",
    public: 14,
    hidden: 6,
    verifier: "Key-fact checklist plus token counts",
    tests: "Caveman",
    capMinutes: 5,
    capUsd: 1,
    examples: ["Explain this stack trace", "Review this diff", "Compare these two designs"],
  },
  {
    id: "F9",
    name: "Context compression",
    public: 4,
    hidden: 2,
    verifier: "Token counts plus rule-following probes",
    tests: "Caveman compress",
    capMinutes: 10,
    capUsd: 1,
    examples: [],
  },
  {
    id: "F10",
    name: "UI design briefs",
    public: 8,
    hidden: 4,
    verifier: "Slop scan, accessibility, variety, blind preference",
    tests: "Hallmark, frontend-design",
    capMinutes: 30,
    capUsd: 5,
    examples: [
      "Landing page for a coffee roaster",
      "SaaS pricing page",
      "Analytics dashboard",
      "Event signup page",
    ],
  },
  {
    id: "F11",
    name: "Trigger accuracy",
    public: 28,
    hidden: 12,
    verifier: "Activation logged from the transcript",
    tests: "All skills",
    capMinutes: 5,
    capUsd: 1,
    examples: [],
  },
  {
    id: "F12",
    name: "Multi-session memory",
    public: 3,
    hidden: 1,
    verifier: "Convention checks in a later session",
    tests: "ECC",
    capMinutes: 45,
    capUsd: 8,
    examples: [],
  },
]

export const CATEGORIES: { id: CategoryId; name: string; question: string }[] = [
  { id: "token-saving", name: "Token saving", question: "Does it cut tokens without losing the facts?" },
  { id: "simplicity", name: "Simplicity", question: "Does it write less code without breaking tests?" },
  { id: "process", name: "Process", question: "Does a structured process finish more hard tasks?" },
  { id: "harness", name: "Harness", question: "Does a full harness system raise success across sessions?" },
  { id: "spec-driven", name: "Spec-driven", question: "Do specs first produce code that passes acceptance tests?" },
  { id: "design", name: "Design", question: "Do the UIs stop looking generated?" },
]

const m = (
  key: MetricKey,
  label: string,
  compare: MetricSpec["compare"],
  better: MetricSpec["better"],
  families: FamilyId[],
): MetricSpec => ({ key, label, compare, better, families })

const successGuard = (families: FamilyId[], label = "Task success"): GuardSpec => ({
  metric: m("success", label, "points", "higher", families),
  rule: "prd5",
  limit: 5,
  label: `${label} may not drop more than 5 points`,
})
const costGuard = (families: FamilyId[]): GuardSpec => ({
  metric: m("costMicroUsd", "Cost per task", "relative", "lower", families),
  rule: "whole",
  limit: 100,
  label: "Cost per task may not certainly double",
})
const wallGuard = (families: FamilyId[]): GuardSpec => ({
  metric: m("wallMs", "Wall time", "relative", "lower", families),
  rule: "whole",
  limit: 100,
  label: "Wall time may not certainly double",
})

export const SKILLS: Skill[] = [
  {
    slug: "caveman",
    name: "Caveman",
    category: "token-saving",
    promise: "Terse output that cuts tokens and keeps the technical facts.",
    families: ["F1", "F3", "F8", "F9", "F11"],
    repo: "https://github.com/JuliusBrussee/caveman",
    extraArms: ["six_line_prompt"],
  },
  {
    slug: "ponytail",
    name: "Ponytail",
    category: "simplicity",
    promise: "Less code, standard library first, no new dependencies.",
    families: ["F1", "F2", "F3", "F11"],
    repo: "https://github.com/DietrichGebert/ponytail",
  },
  {
    slug: "superpowers",
    name: "Superpowers",
    category: "process",
    promise: "Brainstorm, plan, red/green TDD and review between tasks.",
    families: ["F1", "F3", "F4", "F5", "F6", "F7", "F11"],
    repo: "https://github.com/obra/superpowers",
  },
  {
    slug: "ecc",
    name: "ECC",
    category: "harness",
    promise: "Skills, instincts, memory, security and quality gates across harnesses.",
    families: ["F1", "F3", "F4", "F6", "F11", "F12"],
    repo: "https://github.com/affaan-m/ECC",
  },
  {
    slug: "spec-kit",
    name: "Spec Kit",
    category: "spec-driven",
    promise: "Spec-driven development: write the spec, then the code.",
    families: ["F1", "F5", "F6", "F11"],
    repo: "https://github.com/github/spec-kit",
  },
  {
    slug: "openspec",
    name: "OpenSpec",
    category: "spec-driven",
    promise: "Specs for changing existing behaviour in real codebases.",
    families: ["F3", "F5", "F6", "F11"],
    repo: "https://github.com/Fission-AI/OpenSpec",
  },
  {
    slug: "hallmark",
    name: "Hallmark",
    category: "design",
    promise: "Interfaces that don’t look generated, enforced by pre-ship gates.",
    families: ["F10", "F11"],
    repo: "https://github.com/Nutlope/hallmark",
  },
  {
    slug: "frontend-design",
    name: "Anthropic frontend-design",
    category: "design",
    promise: "The reference design skill Hallmark draws on.",
    families: ["F10", "F11"],
    repo: "https://github.com/anthropics/skills",
  },
]

export const CLAIMS: Claim[] = [
  // Caveman
  {
    id: "caveman-output",
    skill: "caveman",
    quote: "65% mean output-token cut with technical accuracy kept",
    source: { label: "Caveman README", url: "https://github.com/JuliusBrussee/caveman" },
    quoteKind: "prd-summary",
    metric: m("outputTokens", "Output tokens per task", "relative", "lower", ["F1", "F3", "F8"]),
    claimed: 65,
    claimedLabel: "65% fewer output tokens",
    minEffect: 10,
    guards: [
      { metric: m("keyFacts", "Key facts covered", "points", "higher", ["F8"]), rule: "prd5", limit: 5, label: "Key-fact accuracy may not drop more than 5 points" },
      successGuard(["F1", "F3"]),
    ],
    primary: true,
    note: "Caveman’s own figure comes from 10 prompts ranging 22% to 87%. A six-line hand-written prompt runs as an extra arm, because a reviewer found it beat the full skill on structured output.",
  },
  {
    id: "caveman-compress",
    skill: "caveman",
    quote: "separate 46% input cut on CLAUDE.md-style files",
    source: { label: "Caveman README", url: "https://github.com/JuliusBrussee/caveman" },
    quoteKind: "prd-summary",
    metric: m("contextTokens", "Rule-file tokens after compression", "relative", "lower", ["F9"]),
    claimed: 46,
    claimedLabel: "46% fewer input tokens",
    minEffect: 10,
    guards: [{ metric: m("ruleProbes", "Rule-following probes passed", "points", "higher", ["F9"]), rule: "prd5", limit: 5, label: "Rule following may not drop more than 5 points" }],
    primary: false,
  },
  // Ponytail
  {
    id: "ponytail-less-code",
    skill: "ponytail",
    quote: "About 54% less code",
    source: { label: "Ponytail README", url: "https://github.com/DietrichGebert/ponytail" },
    quoteKind: "prd-summary",
    metric: m("linesAdded", "Lines added per task", "relative", "lower", ["F1", "F2", "F3"]),
    claimed: 54,
    claimedLabel: "54% fewer lines added",
    minEffect: 10,
    guards: [successGuard(["F1", "F2", "F3"], "Hidden test pass rate")],
    primary: true,
  },
  {
    id: "ponytail-stdlib",
    skill: "ponytail",
    quote: "prefers standard library and native features over new dependencies",
    source: { label: "Ponytail README", url: "https://github.com/DietrichGebert/ponytail" },
    quoteKind: "prd-summary",
    metric: m("newDeps", "New dependencies per task", "relative", "lower", ["F1", "F2", "F3"]),
    claimed: null,
    claimedLabel: "Fewer new dependencies",
    minEffect: 25,
    guards: [successGuard(["F1", "F2", "F3"], "Hidden test pass rate")],
    primary: false,
  },
  // Superpowers
  {
    id: "superpowers-hard-tasks",
    skill: "superpowers",
    quote: "can run autonomously for hours on a plan",
    source: { label: "Superpowers README", url: "https://github.com/obra/superpowers" },
    quoteKind: "prd-summary",
    metric: m("success", "Success on long and ambiguous tasks", "points", "higher", ["F5", "F6"]),
    claimed: null,
    claimedLabel: "Higher success on long and ambiguous tasks",
    minEffect: 10,
    guards: [costGuard(["F5", "F6"]), wallGuard(["F5", "F6"])],
    primary: true,
  },
  {
    id: "superpowers-tdd",
    skill: "superpowers",
    quote: "true red/green TDD",
    source: { label: "Superpowers README", url: "https://github.com/obra/superpowers" },
    quoteKind: "prd-summary",
    metric: m("mutationScore", "Mutation score of the agent’s own tests", "points", "higher", ["F7"]),
    claimed: null,
    claimedLabel: "Better tests (higher mutation score)",
    minEffect: 10,
    guards: [costGuard(["F7"])],
    primary: false,
    note: "Test-first order is read from the transcript and commit order, and reported beside the mutation score.",
  },
  {
    id: "superpowers-success",
    skill: "superpowers",
    quote: "review between tasks",
    source: { label: "Superpowers README", url: "https://github.com/obra/superpowers" },
    quoteKind: "prd-summary",
    metric: m("success", "Success on builds, fixes and debugging", "points", "higher", ["F1", "F3", "F4"]),
    claimed: null,
    claimedLabel: "Higher success on everyday coding tasks",
    minEffect: 10,
    guards: [costGuard(["F1", "F3", "F4"])],
    primary: false,
  },
  // ECC
  {
    id: "ecc-multisession",
    skill: "ecc",
    quote: "Harness performance system: skills, instincts, memory, security, quality gates across harnesses",
    source: { label: "ECC v2.0.0 overview (Augment Code)", url: "https://augmentcode.com/learn/ecc-v2-cross-harness-agent-system" },
    quoteKind: "prd-summary",
    metric: m("success", "Success on multi-session and long tasks", "points", "higher", ["F3", "F4", "F6"]),
    claimed: null,
    claimedLabel: "Higher success on multi-session work",
    minEffect: 10,
    guards: [
      { metric: m("setupFailed", "Setup failures", "points", "lower", ["F1", "F3", "F4", "F6"]), rule: "prd5", limit: 5, label: "Setup failures may not rise more than 5 points" },
      { metric: m("escapes", "Actions outside the workspace", "points", "lower", ["F1", "F3", "F4", "F6"]), rule: "prd5", limit: 5, label: "Escapes may not rise more than 5 points" },
    ],
    primary: true,
  },
  {
    id: "ecc-memory",
    skill: "ecc",
    quote: "memory",
    source: { label: "ECC v2.0.0 overview (Augment Code)", url: "https://augmentcode.com/learn/ecc-v2-cross-harness-agent-system" },
    quoteKind: "prd-summary",
    metric: m("conventionKept", "Convention kept in a later session", "points", "higher", ["F12"]),
    claimed: null,
    claimedLabel: "Remembers a corrected convention",
    minEffect: 20,
    guards: [costGuard(["F12"])],
    primary: false,
  },
  // Spec Kit
  {
    id: "spec-kit-acceptance",
    skill: "spec-kit",
    quote: "a third party claims 90% first-pass acceptance, unverified",
    source: { label: "GitHub Spec Kit guide (CodeMySpec)", url: "https://codemyspec.com/blog/github-spec-kit-guide" },
    quoteKind: "prd-summary",
    metric: m("success", "Hidden acceptance tests passed on greenfield features", "points", "higher", ["F1", "F5", "F6"]),
    claimed: null,
    claimedLabel: "More acceptance tests pass first time",
    minEffect: 10,
    guards: [costGuard(["F1", "F5", "F6"]), wallGuard(["F1", "F5", "F6"])],
    primary: true,
    note: "GitHub itself frames Spec Kit as an experiment. The 90% figure is a third party’s and is tested as an absolute pass rate, not a difference.",
  },
  // OpenSpec
  {
    id: "openspec-brownfield",
    skill: "openspec",
    quote: "Better than Spec Kit when changing existing behavior across specs (brownfield)",
    source: { label: "OpenSpec README", url: "https://github.com/Fission-AI/OpenSpec" },
    quoteKind: "prd-summary",
    metric: m("success", "Fail-to-pass and pass-to-pass tests on real repos", "points", "higher", ["F3", "F5", "F6"]),
    claimed: null,
    claimedLabel: "Higher success on brownfield changes",
    minEffect: 10,
    guards: [costGuard(["F3", "F5", "F6"]), wallGuard(["F3", "F5", "F6"])],
    primary: true,
    note: "The head-to-head with Spec Kit is read from the two receipts on the same F5 and F6 tasks, not as a separate arm.",
  },
  // Hallmark
  {
    id: "hallmark-slop",
    skill: "hallmark",
    quote: "UIs that don't look AI-generated, via rules and 65 pre-ship gates",
    source: { label: "Hallmark overview (mer.vin)", url: "https://mer.vin/2026/05/hallmark-design-skill-anti-ai-slop-ui-for-claude-code-and-cursor/" },
    quoteKind: "prd-summary",
    metric: m("slopCount", "Slop patterns found by the headless scan", "relative", "lower", ["F10"]),
    claimed: null,
    claimedLabel: "Fewer generic patterns",
    minEffect: 25,
    guards: [
      { metric: m("a11yViolations", "Accessibility violations", "relative", "lower", ["F10"]), rule: "whole", limit: 25, label: "Accessibility violations may not certainly rise 25%" },
      { metric: m("buildOk", "Build success", "points", "higher", ["F10"]), rule: "prd5", limit: 5, label: "Build success may not drop more than 5 points" },
    ],
    primary: true,
    note: "Sources disagree on the gate count (58 or 65). The claim card quotes the version tested.",
  },
  {
    id: "hallmark-preference",
    skill: "hallmark",
    quote: "UIs that don't look AI-generated",
    source: { label: "Hallmark overview (mer.vin)", url: "https://mer.vin/2026/05/hallmark-design-skill-anti-ai-slop-ui-for-claude-code-and-cursor/" },
    quoteKind: "prd-summary",
    metric: m("preference", "Blind preference over the no-skill build", "points", "higher", ["F10"]),
    claimed: null,
    claimedLabel: "Designers prefer it in blind pairs",
    minEffect: 15,
    guards: [],
    primary: false,
    note: "Human designer votes are the primary metric; the cross-family judge panel is reported beside them.",
  },
  {
    id: "hallmark-variety",
    skill: "hallmark",
    quote: "forced structural variety between builds",
    source: { label: "Hallmark overview (mer.vin)", url: "https://mer.vin/2026/05/hallmark-design-skill-anti-ai-slop-ui-for-claude-code-and-cursor/" },
    quoteKind: "prd-summary",
    metric: m("similarity", "Similarity between the 5 builds of one brief", "relative", "lower", ["F10"]),
    claimed: null,
    claimedLabel: "Builds of one brief differ more",
    minEffect: 15,
    guards: [],
    primary: false,
  },
  // frontend-design
  {
    id: "frontend-design-slop",
    skill: "frontend-design",
    quote: "Reference design skill that Hallmark draws on",
    source: { label: "Anthropic skills repository", url: "https://github.com/anthropics/skills" },
    quoteKind: "prd-summary",
    metric: m("slopCount", "Slop patterns found by the headless scan", "relative", "lower", ["F10"]),
    claimed: null,
    claimedLabel: "Fewer generic patterns",
    minEffect: 25,
    guards: [
      { metric: m("a11yViolations", "Accessibility violations", "relative", "lower", ["F10"]), rule: "whole", limit: 25, label: "Accessibility violations may not certainly rise 25%" },
      { metric: m("buildOk", "Build success", "points", "higher", ["F10"]), rule: "prd5", limit: 5, label: "Build success may not drop more than 5 points" },
    ],
    primary: true,
  },
  {
    id: "frontend-design-preference",
    skill: "frontend-design",
    quote: "Reference design skill that Hallmark draws on",
    source: { label: "Anthropic skills repository", url: "https://github.com/anthropics/skills" },
    quoteKind: "prd-summary",
    metric: m("preference", "Blind preference over the no-skill build", "points", "higher", ["F10"]),
    claimed: null,
    claimedLabel: "Designers prefer it in blind pairs",
    minEffect: 15,
    guards: [],
    primary: false,
  },
]

export const POSITIVE_CONTROL = {
  name: "Positive control",
  promise: "Carries docs for a library the model can’t know. It should clearly help; if it doesn’t, the harness is broken.",
  tasks: 4,
  minEffect: 30,
}

export const PLACEBO = {
  name: "Placebo",
  promise: "A skill of the same length with plausible but generic advice. If a skill beats no skill but not the placebo, the gain came from extra context, not its content.",
}

export const skillBySlug = (slug: string) => SKILLS.find((s) => s.slug === slug)
export const claimsFor = (slug: string) => CLAIMS.filter((c) => c.skill === slug)
export const familyById = (id: FamilyId) => FAMILIES.find((f) => f.id === id)!
export const setupById = (id: string) => SETUPS.find((s) => s.id === id)
export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!

export interface Task {
  id: string
  family: FamilyId
  hidden: boolean
  title: string
  /** F11 only: whether the prompt should trigger a skill. */
  shouldActivate?: boolean
}

/** The task list. Hidden tasks have no public title. Public tasks the PRD doesn't name yet are marked as unwritten. */
export const TASKS: Task[] = FAMILIES.flatMap((f) => {
  const out: Task[] = []
  for (let i = 0; i < f.public; i++) {
    const n = String(i + 1).padStart(2, "0")
    out.push({
      id: `${f.id}-${n}`,
      family: f.id,
      hidden: false,
      title: f.examples[i] ?? `${f.name}, public task ${i + 1} (to be written)`,
      shouldActivate: f.id === "F11" ? i % 2 === 0 : undefined,
    })
  }
  for (let i = 0; i < f.hidden; i++) {
    const n = String(f.public + i + 1).padStart(2, "0")
    out.push({
      id: `${f.id}-${n}`,
      family: f.id,
      hidden: true,
      title: `Hidden task ${i + 1} of ${f.hidden}`,
      shouldActivate: f.id === "F11" ? i % 2 === 0 : undefined,
    })
  }
  return out
})

export const POSITIVE_CONTROL_TASKS: Task[] = Array.from({ length: POSITIVE_CONTROL.tasks }, (_, i) => ({
  id: `PC-0${i + 1}`,
  family: "F1" as FamilyId,
  hidden: false,
  title: `Positive-control build ${i + 1} on an unreleased library (to be written)`,
}))

export const taskById = (id: string) => TASKS.find((t) => t.id === id) ?? POSITIVE_CONTROL_TASKS.find((t) => t.id === id)
