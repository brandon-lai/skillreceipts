import { cn } from "cn"

/** A till-receipt line: label, dotted leader, figure. */
export function LineItem({
  label,
  value,
  sub,
  note,
  strong,
  className,
}: {
  label: React.ReactNode
  value: React.ReactNode
  sub?: React.ReactNode
  /** The rule behind the line, in words, under the label. */
  note?: React.ReactNode
  strong?: boolean
  className?: string
}) {
  return (
    <div className={cn("flex items-baseline gap-2 py-1.5", className)}>
      <dt className={cn("min-w-0 text-[15px]", strong && "font-bold")}>
        {label}
        {note && <span className="mt-0.5 block text-[13px] font-normal text-muted-foreground">{note}</span>}
      </dt>
      <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-0.3em] border-b-2 border-dotted border-paper-300" />
      <dd className="max-w-[62%] text-right">
        <span className={cn("figure text-[14px] [overflow-wrap:anywhere]", strong && "font-bold")}>{value}</span>
        {sub && <span className="figure block text-[12px] whitespace-nowrap text-muted-foreground">{sub}</span>}
      </dd>
    </div>
  )
}
