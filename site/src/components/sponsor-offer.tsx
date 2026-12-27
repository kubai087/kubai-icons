"use client";
import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { Cat, Crown, Donut, Gamepad, Ghost, Gift, Heart, PartyPopper, Planet, Rocket, Star, Trophy, Wand } from "kubai-icons-react";
import LineCalendar from "kubai-icons-react/line/icons/calendar-days";
import LineDownload from "kubai-icons-react/line/icons/download";
import LineEye from "kubai-icons-react/line/icons/eye";
import LinePackage from "kubai-icons-react/line/icons/package";
import LineStar from "kubai-icons-react/line/icons/star";
import LineUsers from "kubai-icons-react/line/icons/users";
import { COUNTS } from "@/components/hero-stats";
import { CreditCardIcon, XBrandIcon } from "@/components/kit/ui-icons";
import { box } from "@/components/kit/styles";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger, drawerEnd } from "@/components/ui/drawer";
import { track } from "@/lib/analytics";
import { LANGUAGES } from "@/lib/i18n";
import { PARTNER_CHECKOUT, PARTNER_PRICE, SPONSOR_CARD_PRICE, SPONSOR_CARDS_POST, SPONSOR_CHECKOUT, SPONSOR_POST, STARS_FALLBACK, TRAFFIC } from "@/lib/site";
import { useTr } from "@/lib/use-locale";
import { usePhone } from "@/lib/use-phone";
import { cn } from "@/lib/utils";
import { usePageShown, useReducedMotion } from "@/lib/wall-motion";

type Icon = typeof Star;

const STARS = Number(process.env.NEXT_PUBLIC_GITHUB_STARS) || STARS_FALLBACK;

/** A count rounded down to its first two digits, such as 65,000+. */
function atLeast(count: number) {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(count)) - 1);
  return Math.floor(count / step) * step;
}
const written = (count: number) => `${count.toLocaleString("en")}+`;

/** How long an icon holds its hover pose, in milliseconds. */
const HOLD = 1100;
/** How long a product stays in the open place before the next one takes it. */
const TURN = 1900;
/** How long a number takes to count up. */
const COUNT = 900;

/** An icon that plays its motion once, `delay` milliseconds after it appears, and again when what holds it is hovered. */
function PlayOnce({ Icon, color, size, delay, variant, className }: { Icon: Icon; color?: string; size: number; delay: number; variant?: "solid-tint"; className?: string }) {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (reduced) return;
    const start = window.setTimeout(() => setPlaying(true), delay);
    const stop = window.setTimeout(() => setPlaying(false), delay + HOLD);
    return () => { window.clearTimeout(start); window.clearTimeout(stop); };
  }, [reduced, delay]);
  return <Icon aria-hidden size={size} color={color} variant={variant} trigger="parent" hover={playing} className={className} />;
}

/** The products that take turns in the open place. */
const PRODUCTS: [Icon, string][] = [[Rocket, "#5393FF"], [Ghost, "#8B5CF6"], [Donut, "#EC4899"], [Gamepad, "#6366F1"], [Cat, "#F97316"], [Planet, "#06B6D4"]];
/** The icons on either side, from the outside in on the start side and from the inside out on the end side. */
const CHEERS: [Icon, string, string][][] = [
  [[Gift, "#F43F5E", "size-6 translate-y-2 -rotate-12 opacity-40"], [Star, "#F59E0B", "size-7 -translate-y-2 -rotate-6 opacity-70"], [PartyPopper, "#8B5CF6", "size-8 translate-y-1"]],
  [[Crown, "#F59E0B", "size-8 -translate-y-1"], [Wand, "#6366F1", "size-7 -translate-y-1 rotate-6 opacity-70"], [Trophy, "#F97316", "size-6 translate-y-3 rotate-12 opacity-40"]],
];

/** An open place that products try on in turn, cheered on by the icons around it. */
function Stage() {
  const reduced = useReducedMotion();
  const shown = usePageShown();
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (reduced || !shown) return;
    const timer = window.setInterval(() => setTurn((t) => t + 1), TURN);
    return () => window.clearInterval(timer);
  }, [reduced, shown]);
  const [Product, color] = PRODUCTS[turn % PRODUCTS.length];
  const side = (icons: [Icon, string, string][], first: number) => icons.map(([Icon, tint, place], i) => (
    <span key={i} data-kubai-trigger className="rise-in" style={{ "--i": 1 + Math.abs(first - i) } as React.CSSProperties}>
      <PlayOnce Icon={Icon} color={tint} size={32} delay={350 + Math.abs(first - i) * 160} className={place} />
    </span>
  ));
  return (
    <div aria-hidden className="flex h-32 shrink-0 items-center max-sm:h-28 justify-center gap-4 bg-surface">
      {side(CHEERS[0], 2)}
      <span data-kubai-trigger className="grid size-17 shrink-0 place-items-center rounded-2xl border-[1.5px] border-dashed border-muted-foreground/50 bg-background">
        <span key={turn} className="swap-pop"><PlayOnce Icon={Product} color={color} size={40} delay={250} /></span>
      </span>
      {side(CHEERS[1], 0)}
    </div>
  );
}

/** A number that counts up to its value when it appears. */
function CountUp({ value }: { value: number }) {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / COUNT);
      setProgress(1 - (1 - t) ** 4);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [reduced]);
  return (
    <>
      <span className="sr-only">{written(value)}</span>
      <span aria-hidden>{written(reduced ? value : Math.round(value * progress))}</span>
    </>
  );
}

/** The site's numbers, each beside an icon of its own, in two columns that reach both edges. On phones the label runs under the icon too, to stay on one line. */
function Stats() {
  const tr = useTr();
  const stats: [label: string, count: number, Icon: Icon][] = [
    [tr("Weekly site views", "近七日全站浏览"), TRAFFIC.views, LineEye],
    [tr("Monthly site views", "每月全站浏览"), TRAFFIC.monthViews, LineCalendar],
    [tr("Weekly visitors", "近七日访客"), TRAFFIC.visitors, LineUsers],
    [tr("GitHub stars", "GitHub 星标"), STARS, LineStar],
    [tr("Weekly downloads", "近七日 npm 下载"), COUNTS.week, LineDownload],
    [tr("Total downloads", "npm 累计下载"), COUNTS.total, LinePackage],
  ];
  return (
    <dl className={cn("grid grid-cols-[auto_auto] justify-between gap-x-3 gap-y-3.5 rounded-card px-4 py-3.5 max-sm:gap-y-4 max-sm:border-0 max-sm:bg-transparent max-sm:p-0", box)}>
      {stats.map(([label, count, Icon], i) => (
        <div key={label} data-kubai-trigger className="grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-2.5">
          <PlayOnce Icon={Icon} variant="solid-tint" size={22} delay={300 + i * 120} className="mt-0.5 text-muted-foreground/80" />
          <dt className="order-last col-start-2 text-caption text-muted-foreground max-sm:col-span-2 max-sm:col-start-1 max-sm:mt-0.5">{label}</dt>
          <dd className="text-lg leading-snug font-medium tracking-tight tabular-nums"><CountUp value={atLeast(count)} /></dd>
        </div>
      ))}
    </dl>
  );
}

type OfferProps = {
  /** Where the offer was opened from, for the counts of clicks. */
  place: string;
  title: ReactNode;
  lead: string;
  /** In US dollars. */
  price: number;
  /** How the price is charged, with {price} where the price goes. */
  terms: string;
  post: string;
  checkout: string;
  pay: string;
  trigger: ReactElement;
  children: ReactNode;
};

/** Opens a paid place's price and the site's numbers, with links to get in touch and to pay: a dialog, or a drawer on phones. */
function Offer({ place, title, lead, price, terms, post, checkout, pay, trigger, children }: OfferProps) {
  const tr = useTr();
  const phone = usePhone();
  const onOpenChange = (open: boolean) => { if (open) track("sponsor_open", { place, sponsor: "open" }); };
  const [before, after] = terms.split("{price}");
  const cost = (
    <p className="text-control text-muted-foreground">
      {before}
      <span className="text-2xl leading-none font-semibold tracking-tight text-foreground tabular-nums max-sm:text-[2rem] max-sm:leading-none">${price}</span>
      {after}
    </p>
  );
  const contact = (size: "lg" | "xl") => (
    <a href={post} target="_blank" rel="noreferrer" onClick={() => track("sponsor_contact", { place })} className={buttonVariants({ size, variant: "outline" })}>
      <XBrandIcon data-icon="inline-start" />
      {tr("Ask on X", "在 X 上咨询")}
    </a>
  );
  const payment = (
    <a href={checkout} target="_blank" rel="noreferrer" data-kubai-trigger onClick={() => track("sponsor_checkout", { place })} className={buttonVariants({ size: "xl" })}>
      <CreditCardIcon data-icon="inline-start" />
      {pay}
    </a>
  );

  if (phone) {
    return (
      <Drawer onOpenChange={onOpenChange}>
        <DrawerTrigger render={trigger}>{children}</DrawerTrigger>
        <DrawerContent>
          <DrawerBody className="rounded-t-[inherit]">
            <Stage />
            <div className="flex flex-col gap-5 px-panel py-5">
              <div className="flex flex-col gap-1.5">
                <DrawerTitle className="font-semibold">{title}</DrawerTitle>
                <DrawerDescription className="text-pretty">{lead}</DrawerDescription>
              </div>
              <Stats />
            </div>
          </DrawerBody>
          {/* The price stays in view with the buttons while the rest scrolls. */}
          <div className={cn("flex shrink-0 flex-col gap-3.5 border-t px-panel pt-4", drawerEnd)}>
            <div className="flex items-center justify-between gap-3">
              {cost}
              {contact("lg")}
            </div>
            {payment}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog onOpenChange={onOpenChange}>
      <DialogTrigger render={trigger}>{children}</DialogTrigger>
      <DialogContent data-scrollbar className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto [--scrollbar-ends:12px] p-0 sm:max-w-md">
        <Stage />
        <div className="flex flex-col gap-5 p-panel">
          <div className="flex flex-col gap-2">
            {/* The price sits across from the title, or under it where the two don't fit on one line. */}
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
              <DialogTitle className="text-subheading font-semibold">{title}</DialogTitle>
              {cost}
            </div>
            <DialogDescription className="text-pretty">{lead}</DialogDescription>
          </div>
          <Stats />
          <div className="flex gap-2.5 *:last:flex-1">
            {contact("xl")}
            {payment}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** An offer's title, after a red heart. */
const Title = ({ children }: { children: string }) => (
  <><Heart aria-hidden size={20} color="#EF4444" className="me-1.5 inline-block size-5 align-[-0.2em]" />{children}</>
);

/** What an open sponsor card on the home page costs. */
export function SponsorOffer(props: Pick<OfferProps, "place" | "trigger" | "children">) {
  const tr = useTr();
  return (
    <Offer
      {...props}
      title={<Title>{tr("Sponsor {name}", "赞助 {name}", { name: "Kubai Icons" })}</Title>}
      lead={tr("Your logo and a short intro on the home page, in {count} languages", "在首页展示你的 Logo 和介绍，覆盖 {count} 种语言", { count: LANGUAGES.length })}
      price={SPONSOR_CARD_PRICE}
      terms={tr("{price} / month", "{price} / 月")}
      post={SPONSOR_CARDS_POST}
      checkout={SPONSOR_CHECKOUT}
      pay={tr("Sponsor now", "立即赞助")}
    />
  );
}

/** What a card on the partners page costs. */
export function PartnerOffer(props: Pick<OfferProps, "trigger" | "children">) {
  const tr = useTr();
  return (
    <Offer
      {...props}
      place="partner"
      title={<Title>{tr("Become a partner", "成为合作伙伴")}</Title>}
      lead={tr("Your site's preview and link on the partners page, for good", "在合作伙伴页长期展示你的网站预览图和链接")}
      price={PARTNER_PRICE}
      terms={`{price} ${tr("one-time", "一次性付款")}`}
      post={SPONSOR_POST}
      checkout={PARTNER_CHECKOUT}
      pay={tr("Join now", "立即加入")}
    />
  );
}
