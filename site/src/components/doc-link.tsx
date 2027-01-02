"use client";
import Link from "next/link";
import { quietLink } from "@/components/kit/styles";
import { ExternalLinkIcon } from "@/components/kit/ui-icons";
import { useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/**
 * "Learn more": the one link from the site's own controls and pages to the docs. It opens in a new tab, so
 * the page and what was set on it stay as they are. `small`: beside the title of a popover. `about` names the subject for screen readers, which
 * list links without the text around them. Links inside the docs' own text don't use this.
 */
export function DocLink({ href, about, small, className }: { href: string; about: string; small?: boolean; className?: string }) {
  const tr = useTr(), localize = useLocalize();
  return (
    <Link href={localize(href)} target="_blank" rel="noreferrer" data-kubai-trigger className={cn("tap relative inline-flex w-fit items-center gap-1 whitespace-nowrap", small ? "text-caption" : "text-control", quietLink, className)}>
      {tr("Learn more", "了解详情")}<span className="sr-only">: {about}</span>
      <ExternalLinkIcon className={cn("shrink-0", small ? "size-3" : "size-3.5")} />
    </Link>
  );
}
