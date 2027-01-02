"use client";
import { useRef } from "react";
import { STORY, STORY_AT, useHeroBeat } from "@/components/hero-wall";
import { IsoArt } from "@/components/iso-art";
import { keyOf, useLook, type IsoFiles } from "@/lib/hero-looks";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { useWallLoop } from "@/lib/wall-motion";
import { HERO_TITLE_ZH } from "@/components/hero-title-zh";
import { lineTone } from "@/lib/palette";

/**
 * The headline as each language would say it: the words before and after the playing icon.
 */
const SLOGANS: Record<Locale, readonly [string, string]> = {
  en: ["Icons that", "come alive"],
  zh: ["让图标", "动起来"],
  "zh-hant": ["讓圖示", "動起來"],
  ja: ["アイコンに", "命を"],
  ko: ["아이콘에", "생동감을"],
  es: ["Iconos que", "cobran vida"],
  pt: ["Ícones que", "ganham vida"],
  fr: ["Des icônes qui", "prennent vie"],
  de: ["Icons, die", "lebendig werden"],
  it: ["Icone che", "prendono vita"],
  ru: ["Иконки", "оживают"],
  tr: ["Simgeler", "canlanıyor"],
  ar: ["أيقونات", "تنبض بالحياة"],
  hi: ["आइकन जो", "जीवंत हो उठें"],
  id: ["Ikon yang", "terasa hidup"],
  vi: ["Thổi hồn", "vào biểu tượng"],
};
/** Short enough to sit on one line, as the Chinese headline does. */
const ONE_LINE = new Set<Locale>(["zh", "zh-hant", "ja", "ko"]);

/** A Chinese phrase drawn as outlines. Its text stays for search engines and screen readers. */
function OutlinedPhrase({ text }: { text: string }) {
  const outline = HERO_TITLE_ZH[text];
  // Text with no outlines yet still shows, in the page's normal font.
  if (!outline) return text;
  const { width, d } = outline;
  return (
    <>
      <span className="sr-only">{text}</span>
      <svg aria-hidden viewBox={`0 0 ${width} 1000`} className="my-[.125em] h-[1em] w-auto shrink-0 fill-current">
        <path d={d} />
      </svg>
    </>
  );
}

/** The headline, with the icons of the wall's story playing inside it. `files`: the modules of the isometric styles. */
export function HeroHeadline({ files, className }: { files: IsoFiles; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  // It plays with the wall, so the wall's pause switch stops it too.
  const beat = useHeroBeat(useWallLoop(ref));
  const look = useLook(files, STORY_AT), { style } = look, key = keyOf(look);
  const locale = useLocale();
  const [before, after] = SLOGANS[locale];
  const slot = (
      /* The icons of the wall's story take turns here, each playing as its beat comes. */
      <span aria-hidden className="grid size-[1em] shrink-0 *:[grid-area:1/1]">
        {STORY.map(({ Icon, Duo, Line, color, at }, i) => {
          const shown = (beat ?? 0) === i ? "swap-pop" : "invisible";
          // An isometric icon leaves more room around its drawing, so it reaches past its place to look as large as the others.
          if (style === "isometric") return <IsoArt key={`${key}${i}`} look={key} place={`title-${at}`} hover={beat === i} className={cn("-m-[.14em] [&>svg]:size-full", shown)} />;
          // The headline's icon follows the wall's style.
          if (style === "line") return <Line key={`${key}${i}`} size={48} color={lineTone(color)} variant={look.variant} trigger="none" hover={beat === i} className={cn("size-full", shown)} />;
          const Shown = style === "duotone" ? Duo : Icon;
          return <Shown key={`${key}${i}`} size={48} color={color} trigger="none" hover={beat === i} className={cn("size-full", shown)} />;
        })}
      </span>
  );
  if (ONE_LINE.has(locale)) {
    return (
      <h1 ref={ref} className={cn(className, "flex items-center whitespace-nowrap", locale === "ko" ? "gap-[.2em]" : "gap-[.06em]")}>
        <OutlinedPhrase text={before} />
        {slot}
        <OutlinedPhrase text={after} />
      </h1>
    );
  }
  const longest = Math.max(before.length + 2, after.length);
  return (
    <h1 ref={ref} className={cn(className, "[&>span]:[font-size:min(1em,calc(15em/var(--longest)))] lg:[&>span]:[font-size:min(1em,calc(17em/var(--longest)))]")} style={{ "--longest": longest } as React.CSSProperties}>
      <span className="flex items-center gap-[.24em]">{before}{slot}</span>{" "}
      <span className="block">{after}</span>
    </h1>
  );
}
