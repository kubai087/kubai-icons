"use client";
import Link from "next/link";
import { heading, strip } from "@/components/kit/styles";
import { buttonVariants } from "@/components/ui/button";
import { isoFile } from "@/lib/isometric";
import { useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** Points the home page's readers to the isometric icons. `sample`: one icon in the five styles. */
export function IsoStrip({ sample, className }: { sample: string; className?: string }) {
  const tr = useTr(), loc = useLocalize();
  return (
    <aside className={cn(strip, className)}>
      <div className="min-w-0 sm:flex-1 sm:basis-64">
        <p className={heading}>{tr("New: isometric icons", "新增 2.5D 图标")}</p>
        <p className="mt-0.5 text-control text-muted-foreground">{tr("Five styles for feature sections and slides, in any color, with hover motion.", "五种风格，可任意换色，悬停时有动效，适合功能介绍和演示文稿")}</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={isoFile(sample)} alt="" width={240} height={48} loading="lazy" draggable={false} className="h-auto w-60 max-w-full" />
      <Link href={loc("/icons/isometric/")} className={cn(buttonVariants({ variant: "outline", size: "sm", className: "w-full max-sm:h-11 max-sm:gap-2 max-sm:px-5 sm:w-auto" }))}>{tr("Browse isometric icons", "浏览 2.5D 图标")}</Link>
    </aside>
  );
}
