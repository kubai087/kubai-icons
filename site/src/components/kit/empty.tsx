import type { ReactNode } from "react";
import { CircleAlertIcon, SearchIcon } from "@/components/kit/ui-icons";
import { cn } from "@/lib/utils";

const MARKS = { none: <SearchIcon />, failed: <CircleAlertIcon /> };

/** What stands where there is nothing to show: a mark, one line that says so, and what to do about it as outlined buttons (`children`).
 *  `kind`: nothing was found, or it could not be loaded. `mark`: shown in place of its icon. */
export function Empty({ kind = "none", mark, title, children, className }: { kind?: keyof typeof MARKS; mark?: ReactNode; title: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div role={kind === "failed" ? "alert" : "status"} className={cn("flex flex-col items-center gap-3 px-4 py-20 text-center text-body text-muted-foreground", className)}>
      {mark ?? <span aria-hidden className="[&>svg]:size-6">{MARKS[kind]}</span>}
      <p className="max-w-full text-pretty wrap-anywhere">{title}</p>
      {children && <div className="mt-1 flex flex-wrap justify-center gap-2 empty:hidden">{children}</div>}
    </div>
  );
}
