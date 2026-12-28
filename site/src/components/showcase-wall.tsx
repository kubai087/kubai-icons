"use client";
import Link from "next/link";
import { ShowcaseLogo } from "@/components/showcase-logo";
import { quietLink } from "@/components/kit/styles";
import { ChevronRightIcon } from "@/components/kit/ui-icons";
import { SHOWCASE_USERS } from "@/lib/showcase";
import { useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** As many as fit one row on a wide screen. */
const HOME_PROJECTS = SHOWCASE_USERS.filter((p) => p.featured).slice(0, 12);

/**
 * A few projects that use the icons, as still, monochrome logos under a small heading; the
 * showcase page has them all. They fill one row from large screens up, and a grid below that whose
 * columns grow with the width. The names sit beside the logos, or centred below them on phones and
 * where one row has no room for that.
 */
export function FeaturedShowcase({ className }: { className?: string }) {
  const tr = useTr();
  const loc = useLocalize();
  return (
    <section aria-label={tr("Projects using Kubai Icons", "使用 Kubai Icons 的项目")} className={cn("space-y-5 py-2", className)}>
      <div className="flex items-center justify-between gap-4 text-caption text-muted-foreground">
        <h2 className="text-control font-medium">{tr("Used in production", "这些项目正在使用")}</h2>
        <Link href={loc("/showcase/")} className={cn("tap relative -me-1 inline-flex items-center gap-0.5 whitespace-nowrap", quietLink)}>
          {tr("View showcase", "查看全部")}
          <ChevronRightIcon className="size-3.5 rtl:rotate-180" />
        </Link>
      </div>
      <ul className="grid grid-cols-4 gap-x-2.5 gap-y-5 text-xs min-[30rem]:grid-cols-6 sm:grid-cols-[repeat(6,auto)] sm:justify-between sm:gap-x-2 sm:text-caption lg:flex">
        {HOME_PROJECTS.map((p) => (
          <li key={p.slug} className="flex justify-center sm:block">
            <a href={p.site} target="_blank" rel="noreferrer" className={cn("group/item tap relative flex items-center gap-1.5 font-medium whitespace-nowrap max-sm:flex-col max-sm:gap-2 lg:max-xl:flex-col lg:max-xl:gap-2", quietLink)}>
              <ShowcaseLogo project={p} monochrome eager className="size-5 max-sm:size-8 lg:max-xl:size-8" />
              {p.name}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
