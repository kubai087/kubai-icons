"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FeedbackLink } from "./feedback-link";
import { ThemeToggle } from "./theme-toggle";
import { SoundToggle } from "./sound-toggle";
import { Logo } from "./logo";
import { Container } from "./kit/layout";
import { quietLink } from "./kit/styles";
import { GitHubStars } from "./github-stars";
import { HeaderMenu } from "./header-menu";
import { SearchLauncher } from "./search/search-launcher";
import { MessageCircle } from "kubai-icons-react/line";
import { Glide } from "./kit/glide";
import { DocumentLanguage, LanguageSwitch } from "./language-switch";
import { localize, LONG_NAV } from "@/lib/i18n";
import { useLocale, useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

// Links marked `wide` sit in the bar from that breakpoint; below it they are in HeaderMenu,
// which also holds the language list there.
const NAV = [
  { href: "/icons/", label: "Icons", zh: "图标" },
  { href: "/docs/", label: "Docs", zh: "文档" },
  { href: "/skill/", label: "Skill", zh: "Skill" },
  { href: "/icons/submit/", label: "Submit", zh: "提交", wide: "lg" as const },
  { href: "/showcase/", label: "Showcase", zh: "项目墙", wide: "lg" as const },
  { href: "/links/", label: "Partners", zh: "合作伙伴", wide: "lg" as const },
];

const WIDE = { lg: "hidden lg:block" } as const;

/** The nav entry for a path: the most specific one, so /icons/submit/ is not also Icons. */
const currentHref = (path: string | null) => {
  const here = `${localize(path ?? "/", "en")}/`.replace(/\/+$/, "/");
  return NAV.filter((n) => here.startsWith(n.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
};

export function SiteHeader() {
  const current = currentHref(usePathname());
  const tr = useTr();
  const loc = useLocalize();
  const locale = useLocale();
  // Long labels: on phones the nav gives Skill to the menu, and just above lg, where every link is in the bar, Feedback is its icon alone.
  const longNav = LONG_NAV.has(locale);
  const shortFeedback = longNav || locale === "es";
  return (
    <>
    <DocumentLanguage />
    <header data-site-header className="header-rule sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <Container className="flex h-[calc(var(--header)-1px)] items-center gap-2 min-[400px]:gap-3 sm:gap-4 xl:gap-6">
        <Link href={loc("/")} className="tap relative flex shrink-0 items-center gap-2 text-subheading font-semibold whitespace-nowrap" aria-label="Kubai Icons">
          <Logo size={24} />
          <span className="hidden sm:inline">Kubai Icons</span>
          <span className="hidden rounded-pill bg-muted px-1.5 text-caption font-medium text-muted-foreground sm:inline">beta</span>
        </Link>
        <nav className="relative isolate flex min-w-0 max-sm:-me-2 items-center gap-0.5 overflow-x-auto text-control pointer-coarse:py-1.5 sm:gap-1">
          <Glide still selector="[aria-current=page]" className="rounded-control bg-muted" />
          {NAV.map((n) => {
            const active = n.href === current;
            return (
              <Link
                key={n.href}
                href={loc(n.href)}
                aria-current={active ? "page" : undefined}
                className={cn("focus-inset tap relative rounded-control px-1.5 py-1.5 whitespace-nowrap min-[400px]:px-2 sm:px-2.5 lg:px-2 xl:px-2.5", n.wide && WIDE[n.wide], longNav && n.href === "/skill/" && "hidden md:block", quietLink, active && "text-foreground")}
              >
                {tr(n.label, n.zh)}
              </Link>
            );
          })}
        </nav>
        <div className="ms-auto flex items-center gap-2 lg:gap-1">
          <FeedbackLink label={tr("Feedback", "反馈")} tip={shortFeedback ? tr("Feedback", "反馈") : undefined} className={cn("tap relative hidden h-8 items-center justify-center gap-1.5 rounded-control pe-2.5 ps-2 text-control hover:bg-muted lg:flex", shortFeedback && "lg:max-xl:w-8 lg:max-xl:px-0", quietLink)}>
            <MessageCircle size={18} color="currentColor" trigger="parent" />
            <span className={cn(shortFeedback && "lg:max-xl:hidden")}>{tr("Feedback", "反馈")}</span>
          </FeedbackLink>
          <LanguageSwitch className={cn("tap relative hidden size-8 place-items-center rounded-control hover:bg-muted lg:grid", quietLink)} iconOnly />
          <SoundToggle className="max-lg:hidden" />
          <ThemeToggle className="max-lg:hidden" />
          <SearchLauncher />
          <GitHubStars className={cn("hidden lg:ms-1", longNav ? "min-[375px]:inline-flex" : "min-[360px]:inline-flex")} />
          <HeaderMenu className="lg:hidden" />
        </div>
      </Container>
    </header>
    </>
  );
}
