import type { Metadata } from "next"
import Link from "next/link"
import { REPO_URL } from "@/lib/site"
import { RequestForm } from "./request-form"

export const metadata: Metadata = {
  title: "Request a test",
  description:
    "Nominate a skill for the next season as a public GitHub issue. We draft a claim card from its README and the author checks it first.",
}

export default function Page() {
  return (
    <div className="mx-auto grid max-w-[1100px] gap-10 px-4 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
      <div className="max-w-[640px]">
        <h1 className="font-condensed text-[clamp(2.5rem,1.6rem+3.6vw,3.5rem)] leading-[1.02] font-extrabold tracking-[-0.03em]">
          Request a test
        </h1>
        <p className="mt-3 text-[18px] leading-[1.5]">
          Nominate a skill with a claim that can be measured. Authors and users can both ask; the claim has to come from the
          skill’s own README or docs.
        </p>
        <p className="mt-3 text-[18px] leading-[1.5]">
          Each request is a public issue on{" "}
          <a href={`${REPO_URL}/issues?q=label%3Atest-request`} className="whitespace-nowrap underline underline-offset-4 hover:decoration-2">
            brandon-lai/skillreceipts
          </a>
          , so you need a GitHub account to send one.
        </p>
        <div className="mt-8 rounded-receipt bg-receipt p-5 shadow-float sm:p-8">
          <RequestForm />
        </div>
      </div>
      <aside className="text-[15px] lg:pt-24">
        <h2 className="font-condensed text-[22px] font-extrabold">What happens next</h2>
        <p className="mt-3">Every reply comes as a comment on your issue, so GitHub notifies you.</p>
        <ol className="mt-3 flex flex-col gap-3">
          <li><strong>1. Claim card.</strong> We turn the quote into a metric, a guard and a threshold for each verdict, and post it on the issue.</li>
          <li><strong>2. Author check.</strong> The author can dispute the card’s wording on the issue before the season runs, not after.</li>
          <li><strong>3. Pre-registration.</strong> The card is committed to the repo with the season’s other cards.</li>
          <li><strong>4. Preview.</strong> The results go on the issue 7 days before the receipt publishes, and the author can reply on the receipt.</li>
        </ol>
        <p className="mt-4 text-muted-foreground">
          The rules are the same for everyone. See the <Link href="/methodology#claims" className="underline hover:text-foreground">claim cards</Link> for Season 1.
        </p>
      </aside>
    </div>
  )
}
