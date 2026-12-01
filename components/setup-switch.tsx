import Link from "next/link"
import { cn } from "cn"
import { SETUPS } from "@/lib/registry"

/** Links, not tabs: each setup is its own shareable URL. */
export function SetupSwitch({ current, href, label = "Setup" }: { current: string; href: (setup: string) => string; label?: string }) {
  return (
    <nav aria-label={label}>
      <ul className="flex rounded-xl bg-well p-1 shadow-[inset_0_0_0_1px_var(--rule)]">
        {SETUPS.map((s) => {
          const on = s.id === current
          return (
            <li key={s.id} className="flex-1">
              <Link
                href={href(s.id)}
                aria-current={on ? "page" : undefined}
                scroll={false}
                className={cn(
                  "flex min-h-11 flex-col justify-center rounded-md px-3 py-1.5 text-[14px] leading-tight transition-[background-color,box-shadow] duration-150 ease-out",
                  on ? "bg-receipt font-bold shadow-border" : "text-muted-foreground hover:bg-hover-row hover:text-foreground",
                )}
              >
                <span>Setup {s.id.toUpperCase()}</span>
                <span className="text-[12px] font-normal">{s.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
