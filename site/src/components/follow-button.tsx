"use client";
import { useEffect, useState } from "react";
import { BadgeVerifiedFillIcon, XBrandIcon } from "@/components/kit/ui-icons";
import { heading } from "@/components/kit/styles";
import { buttonVariants } from "@/components/ui/button";
import { PreviewCard, PreviewCardContent, PreviewCardTrigger } from "@/components/ui/preview-card";
import { track } from "@/lib/analytics";
import { roughly } from "@/lib/roughly";
import { asset, AUTHOR, AUTHOR_COUNTS_FALLBACK, fetchAuthorCounts, type AuthorCounts } from "@/lib/site";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

const HANDLE = `@${AUTHOR.name.toLowerCase()}`;

const [followers, posts] = (process.env.NEXT_PUBLIC_X_COUNTS ?? "").split(",").map(Number);
/** The counts at build time, which show until newer ones are here. */
const AT_BUILD: AuthorCounts = followers ? { followers, posts } : AUTHOR_COUNTS_FALLBACK;
/** The newest counts, asked for once a visit, when the card first opens. */
let latest: Promise<AuthorCounts | null> | undefined;

/** Who the author is, with the counts of the profile on X and a link to follow it. */
export function AuthorCard({ place, className }: { place: string; className?: string }) {
  const tr = useTr();
  const [counts, setCounts] = useState(AT_BUILD);
  useEffect(() => {
    let live = true;
    latest ??= fetchAuthorCounts(asset("/api/author"));
    latest.then((now) => { if (live && now) setCounts(now); });
    return () => { live = false; };
  }, []);
  return (
    <div className={cn("space-y-3 text-control", className)}>
      <div className="flex items-center gap-3">
        {/* The ring marks the picture's edge, which is as light as the card at its top. */}
        <img src={asset("/author.webp")} alt="" width={48} height={48} className="size-12 shrink-0 rounded-full ring-1 ring-float-edge" />
        <div className="min-w-0 flex-1">
          <p className={cn(heading, "flex items-center gap-1")}>{tr("Kubai", "枯白 Kubai")}<BadgeVerifiedFillIcon role="img" aria-hidden={undefined} aria-label={tr("Verified", "已认证")} className="size-4 text-[#1d9bf0]" /></p>
          <p dir="ltr" className="text-muted-foreground rtl:text-right">{HANDLE}</p>
        </div>
        <a data-slot="button" href={AUTHOR.x} target="_blank" rel="noreferrer" onClick={() => track("author_x_open", { place })} className={buttonVariants({ size: "sm" })}>{tr("Follow", "关注")}</a>
      </div>
      <p lang="en" dir="ltr" className="text-pretty rtl:text-end">{AUTHOR.bio}</p>
      <dl className="flex flex-wrap gap-x-5 gap-y-1">
        {([[counts.followers, tr("Followers", "关注者")], [counts.posts, tr("Posts", "帖子")]] as const).map(([count, label]) => (
          <div key={label} className="flex items-baseline gap-1.5">
            <dt className="order-last text-muted-foreground">{label}</dt>
            <dd className="font-semibold tabular-nums">{roughly(count)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The home page's link to the author's X profile, with a card about the author on hover. */
export function FollowButton() {
  const tr = useTr();
  return (
    <PreviewCard>
      <PreviewCardTrigger
        delay={150}
        closeDelay={150}
        href={AUTHOR.x}
        target="_blank"
        rel="noreferrer"
        onClick={() => track("author_x_open", { place: "home" })}
        aria-label={`${tr("Follow", "关注")} ${HANDLE}`}
        className={buttonVariants({ size: "icon-xl", variant: "outline" })}
      >
        <XBrandIcon className="size-4 transition-[scale] duration-200 group-hover/button:scale-115 motion-reduce:transition-none" />
      </PreviewCardTrigger>
      <PreviewCardContent className="w-80"><AuthorCard place="home_card" /></PreviewCardContent>
    </PreviewCard>
  );
}
