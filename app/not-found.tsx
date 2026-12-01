import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[560px] px-4 pt-16 sm:px-6">
      <div className="torn-edge-shadow">
        <div className="torn-edge rounded-receipt bg-receipt px-6 pt-8 pb-12 sm:px-10">
          <p className="figure text-[13px] text-muted-foreground">404: no receipt at this address</p>
          <h1 className="mt-3 font-condensed text-[40px] leading-[1.05] font-extrabold tracking-[-0.03em]">
            Nothing was rung up here.
          </h1>
          <div className="mt-5">
            <span
              className="stamp-ink font-stamp inline-block rounded-md border-2 border-current px-3 py-1.5 text-[18px] leading-none font-extrabold tracking-[0.03em] uppercase"
              style={{ rotate: "-3deg" }}
            >
              No receipt
            </span>
          </div>
          <p className="mt-5 text-[16px]">
            The link may point at a skill that isn’t in Season 1, or at a run that doesn’t exist.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/#receipts" className={buttonVariants()}>See all receipts</Link>
            <Link href="/request" className={buttonVariants({ variant: "outline" })}>Request a test</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
