"use client";
import Link from "next/link";
import { ShowcaseLogo } from "@/components/showcase-logo";
import { quietLink } from "@/components/kit/styles";
import { ChevronRightIcon } from "@/components/kit/ui-icons";
import { SHOWCASE_USERS } from "@/lib/showcase";
import { useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** As many as fit one row on a wide screen. */
const HOME_PROJECTS = SHOWCASE_USERS.filter((p) => p.featured).slice(0, 6);

/**
 * A few projects that use the icons, as still, monochrome logos under a small heading; the
 * showcase page has them all. The names sit beside the logos on wide screens and below them on
 * narrow ones.
 */
export function FeaturedShowcase({ className }: { className?: string }) {
  const tr = useTr();
  const loc = useLocalize();
  return (
    <section aria-label={tr("Projects using Kubai Icons", "使用 Kubai Icons 的项目")} className={cn("space-y-5 py-2", className)}>
      <div className="flex items-center justify-between gap-4 text-caption text-muted-foreground">
        <h2>{tr("Used in production", "这些项目正在使用")}</h2>
        <Link href={loc("/showcase/")} className={cn("tap relative -me-1 inline-flex items-center gap-0.5 whitespace-nowrap", quietLink)}>
          {tr("View showcase", "查看全部")}
          <ChevronRightIcon className="size-3.5 rtl:rotate-180" />
        </Link>
      </div>
      <ul className="grid grid-cols-3 gap-x-2 gap-y-5 text-caption sm:grid-cols-6 lg:flex lg:justify-between lg:text-control">
        {HOME_PROJECTS.map((p) => (
          <li key={p.slug}>
            <a href={p.site} target="_blank" rel="noreferrer" className={cn("group/item tap relative flex flex-col items-center gap-2 font-medium whitespace-nowrap lg:flex-row", quietLink)}>
              <ShowcaseLogo project={p} monochrome eager className="size-8 lg:size-6" />
              {p.name}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
