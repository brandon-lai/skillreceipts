# Skill Receipts

**An open-source benchmark that tests whether popular AI agent skills do what their READMEs claim, and publishes every result with the raw data.**

Each skill's own advertised claim is re-run as a paired experiment against no skill and a same-length placebo. The measured result is printed next to the quoted claim, with a verdict stamped across it: holds, partial, not supported, inconclusive or harmful.

> **The data on this site is simulated.** Season 1 hasn't run. Every receipt is computed from 13,420 runs generated with a fixed seed on the pre-registered design (`lib/sim`), so the pages, the statistics and the verdict rules can be checked before real runs exist. The stats engine (`lib/stats`) treats them exactly as it will treat real runs. The whole site is `noindex` until then.

- **Design direction:** [DESIGN.md](DESIGN.md): the audited receipt. Paper and ink, a verdict rubber-stamped across each claim, forest plots from clinical-trial papers.
- **PRD:** *Skill Receipts PRD*, Oct 28, 2026 (19 pages).

## What's here

| Surface | Route | State |
| --- | --- | --- |
| Home: what it is, the receipts ledger, the harness check | `/` | Working, simulated data |
| Receipt page per skill: header stamps, claim rows, interval chart, cost panel, activation, model split, evidence, author response | `/receipts/[slug]`, `/receipts/[slug]/b` | Working, simulated data |
| Every run behind a receipt, and one record per run | `/receipts/[slug]/[setup]/runs`, `/runs/[id]` | Working, simulated. Transcripts, diffs and logs don't exist yet and say so. |
| Dataset download, one run per line | `/data/[slug]-[setup].jsonl` | Working, simulated |
| Category leaderboards, sorted by the low end of the interval | `/leaderboard` | Working, simulated |
| Methodology: claim cards, families, verdict rules, statistics, pre-registration | `/methodology` | Working. The pre-registration commit is a marked slot. |
| Changelog | `/changelog` | One real entry (launch) |
| Request a test | `/request` | Working. Checks the fields, then opens a public issue on this repo with every answer filled in. Nothing is sent until the visitor submits it on GitHub. |
| README badge | `/badge/[slug]` (SVG) | Working; the text says "simulated" until Season 1 |
| GitHub Action (self-reported badge) | `action.yml` | **Stub.** Fails with a clear message: the harness ships in Phase 1. |
| Share images, icons, 404, robots | | Working. `robots.txt` disallows everything while data is simulated. |

The harness (sandboxed runs, transcripts, object storage) is not part of this repo yet; the PRD's own launch plan starts with a hand-run pilot before building infrastructure.

## Decisions

- **Name:** Skill Receipts (`skillreceipts`), the PRD's working name. It says what the site publishes. The domain `skillreceipts.dev` is not bought; the site runs on `skillreceipts.vercel.app`.
- **Stack:** Next.js 16 app router, TypeScript, shadcn/ui on Base UI, Tailwind 4, and no database. Pages are server-rendered from the stats engine, which matches the PRD's "static site generated from the results store".
- **Simulated data instead of empty pages.** A receipt with no numbers can't be checked. The simulation's assumed effects (`TRUTH` in `lib/sim/generate.ts`) are chosen so every verdict appears somewhere; they are not predictions about real skills, and every surface says so.
- **Statistics as the PRD specifies:** per-task paired differences (5 repeats clustered by task), t intervals, Holm adjustment within each skill and setup, MDE at 80% power, guards at the unadjusted 95% level.
- **The harmful rule also requires the interval to exclude zero.** Read literally ("success drops more than 5 points, with the interval's low end below −5"), a skill with no effect is stamped harmful about one time in six. Explained on `/methodology#verdicts` and in `lib/stats/engine.ts`.
- **Placebo-for-every-claim.** The PRD lets placebos run only on primary-claim families to save money; the simulation runs them everywhere, so the "vs. placebo" line is always present. Real Season 1 may drop some, and those rows will say "no placebo run".
- **List prices are placeholders** ($3 / $3.75 / $0.30 / $15 per million tokens, labelled as such on every cost panel) until the two setups' real prices are pinned.
- **Verified badges only.** The self-reported badge needs the Action, which needs the harness, so it isn't served.
- **Test requests are public GitHub issues, a deviation from the PRD.** The PRD has the request form save to a database. On 2026-12-02 Brandon chose public GitHub issues instead, because they're free and public and nothing has to be paused; the Supabase free tier is full. This is the permanent request path, not a fallback.
  - The form checks the fields, then opens the issue form [`.github/ISSUE_TEMPLATE/test-request.yml`](.github/ISSUE_TEMPLATE/test-request.yml) with each field filled in by its id. Nothing is sent until the visitor submits the issue on GitHub, so they need a GitHub account.
  - The issue form applies the `test-request` label itself. A `labels=` parameter in the link would be ignored for anyone without triage access.
  - There's no contact field. The account that opens the issue is the contact, and anything typed into the form is public. Replies arrive on the issue as comments: the claim card, the author's check of its wording, and the results 7 days before the receipt publishes. That makes the 7-day preview public too.
  - The claim is capped at 500 characters and the whole link at 2,500, because GitHub rejects long links. `lib/requests.ts` records the measurements.
  - Without JavaScript the form posts to a server action that runs the same check and redirects to the same link.

## Open questions from the PRD, answered

1. **Which 2 setups for Season 1?** Claude Code with a current Claude model (setup A) and Codex CLI with a current OpenAI model (setup B), as the PRD suggests: they are the two harnesses most skills target. Run A first to halve the bill, and add B once the pilot passes its gate.
2. **How to fund API costs?** The owner pays for the Phase 0 pilot (about 120 runs) personally. For Season 1, apply for research credits from Anthropic and OpenAI and disclose any credit on the methodology page. Take no money from skill authors, because the receipt's value is neutrality. The cost-cutting levers in the PRD (one setup first, placebos only on primary families, author-run public suite) are the fallback.
3. **Who rates design, and how many votes?** At least 5 working product designers recruited outside the skill authors' circles, each pair rated by 3 different people, at least 180 votes per comparison (enough to detect a 10-point preference shift at 80% power). Raters are blind to the arm and see pairs in both orders, like the model judges.
4. **Tell authors before the run, or at the 7-day review?** Both. Authors see their claim card before the run, because the PRD lets them dispute wording "before the run, not after", and that's impossible without telling them. They see results at the 7-day review. Telling them early can't let them tune to the suite, because 30% of tasks are hidden.
5. **Employer policy on outside open-source work.** This is the owner's action and can't be done for them. Check it before the repo or site is announced.
6. **Project name and domain.** Skill Receipts. Buy `skillreceipts.dev` (or `.org`) before announcing. Until then the Vercel domain is fine, because the site is `noindex` anyway.

## Running it

```bash
npm install
npm run dev          # http://localhost:3000, no configuration needed
npm test             # unit tests
npm run verdicts     # print every claim's verdict and intervals from the simulation
```

Nothing needs configuring: there's no database and no environment variable.

## Deploying

Every deploy comes from a push to `main` (Vercel is git-connected). Never `vercel deploy`.

The request form needs the `test-request` label on this repo, because an issue form only applies labels that already exist. To recreate it:

```bash
gh label create test-request --repo brandon-lai/skillreceipts --color 181c21 --description "A skill nominated for testing, opened from the site's Request a test form"
```

## What's left

- **Buy `skillreceipts.dev`** (or `.org`) before announcing.
- **The employer-policy check** on outside open-source work. Only Brandon can do it, and it comes before the repo or site is announced.
- **The real Season 1.** Deferred by Brandon until he approves a budget. Until then there are no paid runs, the runner stays a stub (the harness isn't in this repo, and `action.yml` fails on purpose), and every page serves the simulation.

## GitHub Action

`uses: brandon-lai/skillreceipts@main` exists so the interface is fixed, but it fails on purpose with "the harness ships in Phase 1". It will run the public tasks with the author's own API key and post a self-reported result in the skillevaluation format.

## Marked slots waiting for real material

- The Season 1 pre-registration commit (`SEASON.preregCommit`).
- Each skill's tested commit ("not pinned yet" on every receipt).
- The real list prices of both setups.
- Author responses (none yet).
- Transcripts, diffs and test logs per run.
