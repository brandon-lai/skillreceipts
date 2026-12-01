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
| Request a test | `/request` | Server action into Postgres. **With no `DATABASE_URL` it refuses** and offers a prefilled GitHub issue instead. |
| README badge | `/badge/[slug]` (SVG) | Working; the text says "simulated" until Season 1 |
| GitHub Action (self-reported badge) | `action.yml` | **Stub.** Fails with a clear message: the harness ships in Phase 1. |
| Share images, icons, 404, robots | | Working. `robots.txt` disallows everything while data is simulated. |

The harness (sandboxed runs, transcripts, object storage) is not part of this repo yet; the PRD's own launch plan starts with a hand-run pilot before building infrastructure.

## Decisions

- **Name:** Skill Receipts (`skillreceipts`), the PRD's working name. It says what the site publishes. The domain `skillreceipts.dev` is not bought; the site runs on `skillreceipts.vercel.app`.
- **Stack:** Next.js 16 app router, TypeScript, shadcn/ui on Base UI, Tailwind 4, Postgres through `postgres.js` with no ORM. Pages are server-rendered from the stats engine, which matches the PRD's "static site generated from the results store".
- **Simulated data instead of empty pages.** A receipt with no numbers can't be checked. The simulation's assumed effects (`TRUTH` in `lib/sim/generate.ts`) are chosen so every verdict appears somewhere; they are not predictions about real skills, and every surface says so.
- **Statistics as the PRD specifies:** per-task paired differences (5 repeats clustered by task), t intervals, Holm adjustment within each skill and setup, MDE at 80% power, guards at the unadjusted 95% level.
- **The harmful rule also requires the interval to exclude zero.** Read literally ("success drops more than 5 points, with the interval's low end below −5"), a skill with no effect is stamped harmful about one time in six. Explained on `/methodology#verdicts` and in `lib/stats/engine.ts`.
- **Placebo-for-every-claim.** The PRD lets placebos run only on primary-claim families to save money; the simulation runs them everywhere, so the "vs. placebo" line is always present. Real Season 1 may drop some, and those rows will say "no placebo run".
- **List prices are placeholders** ($3 / $3.75 / $0.30 / $15 per million tokens, labelled as such on every cost panel) until the two setups' real prices are pinned.
- **Verified badges only.** The self-reported badge needs the Action, which needs the harness, so it isn't served.
- **Requests are private.** `test_requests` has row-level security on and no policies, so the Supabase public API can't read contact details; only the server's database role writes.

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
npm test             # unit tests, plus database tests against local Postgres if one answers
npm run verdicts     # print every claim's verdict and intervals from the simulation
```

With nothing configured the site serves the simulation and the request form refuses to save. To store requests, create the table and set `DATABASE_URL`:

```bash
psql "$DATABASE_URL" -f db/migrations/001_test_requests.sql
```

The database tests create and drop their own throwaway database on `postgres://localhost:5432` (override with `TEST_DATABASE_ADMIN_URL`), and skip with a warning if none answers.

## Deploying

Every deploy comes from a push to `main` (Vercel is git-connected). Never `vercel deploy`.

**Blocked on credentials: the hosted database.** The owner's Supabase account is at the free tier's two active projects, so production runs without a database and the request form falls back to GitHub issues. To finish it, pause a project or upgrade, then:

```bash
PW=$(openssl rand -base64 24 | tr -d '/+=')
supabase projects create skillreceipts --org-id fyfeoigahrrlddchccbp --db-password "$PW" --region us-west-1
# when it reads ACTIVE_HEALTHY, get the transaction pooler string (port 6543) and substitute $PW:
TOK=$(security find-generic-password -s "Supabase CLI" -w)
curl -s -H "Authorization: Bearer $TOK" https://api.supabase.com/v1/projects/<ref>/config/database/pooler
psql "<pooler url>" -f db/migrations/001_test_requests.sql
printf '%s' "<pooler url>" | vercel env add DATABASE_URL production
git commit --allow-empty -m "Redeploy with DATABASE_URL" && git push
```

## GitHub Action

`uses: brandon-lai/skillreceipts@main` exists so the interface is fixed, but it fails on purpose with "the harness ships in Phase 1". It will run the public tasks with the author's own API key and post a self-reported result in the skillevaluation format.

## Marked slots waiting for real material

- The Season 1 pre-registration commit (`SEASON.preregCommit`).
- Each skill's tested commit ("not pinned yet" on every receipt).
- The real list prices of both setups.
- Author responses (none yet).
- Transcripts, diffs and test logs per run.
