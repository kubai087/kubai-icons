"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ExternalLinkIcon, PlusIcon, XBrandIcon } from "@/components/kit/ui-icons";
import { cardLink, cells, heading, quietLink } from "@/components/kit/styles";
import { SponsorOffer } from "@/components/sponsor-offer";
import { track } from "@/lib/analytics";
import { asset, SPONSOR, SPONSOR_PLACES, SPONSOR_POST, SPONSORS, withSource, type Sponsor } from "@/lib/site";
import { useLocale, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** Languages where standard character/word wrapping reads cleaner than CSS `text-pretty` balancing. */
const CJK_LOCALES = new Set(["zh", "zh-hant", "ja", "ko"]);

/** Counts a click on a sponsor place: where it is, with a home-page card's number from 1, and whose it is, or that it is open. */
const trackOpen = (place: "hero" | `card_${number}` | "docs" | "icon_page", sponsor: Sponsor | null) => track("sponsor_open", { place, sponsor: sponsor?.name ?? "open" });

/**
 * The first screen's paid place: who sponsors the project, with the sponsor's own line below in
 * small text, or a link to the post about the place while it is open. It takes the width of what
 * holds it, so it lines up with the install box above.
 */
export function SponsorSlot({ className }: { className?: string }) {
  const tr = useTr();
  const locale = useLocale();
  const place = cn("block space-y-1.5 text-caption contain-inline-size pointer-coarse:py-1", quietLink, className);
  const row = "flex items-center gap-1.5 font-semibold text-foreground";
  if (SPONSOR) {
    // The name keeps its place in each language's sentence.
    const [before, after] = tr("Specially sponsored by {name}", "由 {name} 特别赞助").split("{name}").map((part) => part.trim());
    return (
      <a href={withSource(SPONSOR.site)} target="_blank" rel="sponsored noopener" onClick={() => trackOpen("hero", SPONSOR)} className={place}>
        <span className={row}>
          {before && <span>{before}</span>}
          <img src={asset(SPONSOR.icon)} alt="" width={14} height={14} className="size-3.5 shrink-0" />
          <span>{SPONSOR.name}</span>
          {after && <span>{after}</span>}
        </span>
        <span className={cn("block text-caption", !CJK_LOCALES.has(locale) && "text-pretty")}>{tr(SPONSOR.line.en, SPONSOR.line.zh)}</span>
      </a>
    );
  }
  return (
    <a href={SPONSOR_POST} target="_blank" rel="noreferrer" onClick={() => trackOpen("hero", null)} className={place}>
      <span className={row}>
        <span>{tr("Special sponsor", "特别赞助")}</span>
        <span aria-hidden className="size-3.5 shrink-0 rounded-sm border border-dashed border-current opacity-60" />
        <span>{tr("Your product here", "虚位以待")}</span>
      </span>
      <span className="flex items-center gap-1 text-caption">
        <XBrandIcon aria-hidden className="size-3 shrink-0" />
        {tr("Message on X", "在 X 上联系")}
      </span>
    </a>
  );
}

/** The home page's address with this hash shows the sponsor cards and opens the first open place. */
const OFFER_HASH = "#sponsor";

/** The home page's sponsor cards: one per place, an open place showing what it costs and the site's traffic. */
export function SponsorCards({ className }: { className?: string }) {
  const tr = useTr();
  const locale = useLocale();
  const places = Array.from({ length: SPONSOR_PLACES }, (_, i) => SPONSORS[i] ?? null);
  const firstOpen = places.findIndex((sponsor) => !sponsor);
  const section = useRef<HTMLElement>(null);
  const [opened, setOpened] = useState<number | null>(null);
  useEffect(() => {
    const openLinked = () => {
      // The page holds these cards twice, for phones and for wider screens; only the ones in view answer.
      if (window.location.hash !== OFFER_HASH || firstOpen < 0 || !section.current?.getClientRects().length) return;
      section.current.scrollIntoView({ block: "center", behavior: "instant" });
      setOpened(firstOpen);
      trackOpen(`card_${firstOpen + 1}`, null);
    };
    openLinked();
    window.addEventListener("hashchange", openLinked);
    return () => window.removeEventListener("hashchange", openLinked);
  }, [firstOpen]);
  const changeOpened = (i: number, open: boolean) => {
    setOpened(open ? i : null);
    // Without the hash, a reload stays closed and the same link opens the offer again.
    if (!open && window.location.hash === OFFER_HASH) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  };
  // Below xl a card is too narrow for text beside its icon, so the icon goes on top.
  // Each card also takes the pointer on the lines around it, so its hover holds between two cards.
  const place = "relative before:absolute before:-inset-px focus-inset flex flex-col gap-3.5 bg-background p-panel transition-colors dark:bg-box xl:flex-row xl:items-center hover:bg-surface dark:hover:bg-popover";
  return (
    <section ref={section} className={cn("space-y-2.5", className)}>
      <h2 className="text-control font-semibold text-muted-foreground">{tr("Sponsors", "赞助")}</h2>
      <div className={cn(cells, "md:grid-cols-3")}>
        {places.map((sponsor, i) =>
          sponsor ? (
            <a key={i} href={withSource(sponsor.site)} target="_blank" rel="sponsored noopener" onClick={() => trackOpen(`card_${i + 1}`, sponsor)} data-kubai-trigger className={cn("group/place", place)}>
              {/* The link mark sits in the card's corner, or as a badge on the icon where the icon is beside the text. */}
              <span className="size-12 shrink-0 xl:relative">
                <img src={asset(sponsor.icon)} alt="" width={48} height={48} className="size-12 rounded-lg" />
                <span aria-hidden className="absolute end-3.5 top-3.5 grid size-5 scale-75 place-items-center text-muted-foreground opacity-0 transition-[opacity,scale] duration-150 group-hover/place:scale-100 group-hover/place:opacity-100 group-focus-visible/place:scale-100 group-focus-visible/place:opacity-100 motion-reduce:transition-none xl:-end-1.5 xl:top-auto xl:-bottom-1.5 xl:rounded-sm xl:border xl:border-box-edge xl:bg-background xl:text-foreground xl:shadow-sm">
                  <ExternalLinkIcon className="size-4 xl:size-3" />
                </span>
              </span>
              <span className="min-w-0 space-y-1">
                {/* The dash stays with the name, so a wrapped title never starts a line with it. */}
                <span className={cn("block", heading, !CJK_LOCALES.has(locale) && "text-balance", locale === "ko" && "break-keep")}>
                  {sponsor.name}
                  {sponsor.tagline && `\u00a0- ${tr(sponsor.tagline.en, sponsor.tagline.zh)}`}
                </span>
                <span className={cn("block text-control leading-snug text-muted-foreground", !CJK_LOCALES.has(locale) && "text-pretty")}>{tr(sponsor.line.en, sponsor.line.zh)}</span>
              </span>
            </a>
          ) : (
            <SponsorOffer
              key={i}
              place={`card_${i + 1}`}
              open={opened === i}
              onOpenChange={(open) => changeOpened(i, open)}
              trigger={<button type="button" data-kubai-trigger className={cn("group/place text-start", place)} />}
            >
              <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-lg border border-dashed border-muted-foreground/60 text-muted-foreground transition-colors group-hover/place:border-foreground/60 group-hover/place:text-foreground">
                <PlusIcon className="size-4" />
              </span>
              <span className="min-w-0 space-y-1">
                <span className={cn("block", heading)}>{tr("Your product here", "虚位以待")}</span>
                <span className="block text-control leading-snug text-muted-foreground">{tr("Promote your product", "推广你的产品")}</span>
              </span>
            </SponsorOffer>
          ),
        )}
      </div>
    </section>
  );
}

/** Whose turn it is on the page being viewed. The places on one page share it, and the next page moves on to the next sponsor. */
let turn: { path: string; index: number } | null = null;
function turnOn(path: string) {
  if (turn?.path !== path) turn = { path, index: turn ? (turn.index + 1) % SPONSORS.length : Math.floor(Math.random() * SPONSORS.length) };
  return turn.index;
}

/**
 * One of the home page's sponsors, taking turns from page to page; nothing while there are none.
 * `card` is a narrow card for a side column, `row` a slim one as wide as what holds it.
 */
export function SponsorSpot({ place, look, className }: { place: "docs" | "icon_page"; look: "card" | "row"; className?: string }) {
  const tr = useTr();
  const path = usePathname();
  const locale = useLocale();
  // The pages are built ahead of time, so the turn is only known in the browser. Until then the card holds its space unseen.
  const [index, setIndex] = useState<number | null>(SPONSORS.length > 1 ? null : 0);
  useEffect(() => { if (SPONSORS.length > 1) setIndex(turnOn(path)); }, [path]);
  const sponsor = SPONSORS[index ?? 0];
  if (!sponsor) return null;
  const row = look === "row";
  const wrap = !CJK_LOCALES.has(locale) && "text-pretty";
  const label = <span className={cn("text-caption text-muted-foreground", row && "shrink-0 self-start sm:self-center")}>{tr("Sponsor", "赞助")}</span>;
  return (
    <a
      href={withSource(sponsor.site)}
      target="_blank"
      rel="sponsored noopener"
      onClick={() => trackOpen(place, sponsor)}
      className={cn(cardLink, "flex", row ? "items-center gap-3.5 px-card py-3" : "flex-col gap-2.5 p-3.5", index === null && "invisible", className)}
    >
      {!row && label}
      <img src={asset(sponsor.icon)} alt="" width={36} height={36} className="size-9 shrink-0 rounded-lg" />
      <span className={cn("min-w-0 space-y-0.5", row && "flex-1")}>
        <span className="block text-control font-semibold text-foreground">
          {sponsor.name}
          {/* Left out on a phone, where it would take a line of its own. */}
          {row && sponsor.tagline && <span className="max-sm:hidden">{`\u00a0- ${tr(sponsor.tagline.en, sponsor.tagline.zh)}`}</span>}
        </span>
        <span className={cn("block text-caption text-muted-foreground", wrap)}>
          {row || !sponsor.tagline ? tr(sponsor.line.en, sponsor.line.zh) : tr(sponsor.tagline.en, sponsor.tagline.zh)}
        </span>
      </span>
      {row && label}
    </a>
  );
}
