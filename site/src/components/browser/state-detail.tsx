"use client";
// The details of a line icon with two states, laid out like those of any other icon (icon-detail.tsx).
// The name, the links and the files are those of the state on show.
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type ElementType } from "react";
import type { KubaiIconComponent } from "kubai-icons-react";
import { CodeBlock } from "@/components/code-block";
import { IconLink } from "@/components/kit/icon-link";
import { Segmented } from "@/components/kit/segmented";
import { NameWait } from "@/components/kit/skeleton";
import { inset, quietLink, textLink } from "@/components/kit/styles";
import { GithubIcon, InfoIcon } from "@/components/kit/ui-icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IconPageLink } from "@/learn/icon-page-link";
import { track } from "@/lib/analytics";
import { highlightSnippet } from "@/lib/highlight-snippet";
import { hasIconPages } from "@/lib/i18n";
import { peekKeywords, type Category, type IconMeta, type LineToggle } from "@/lib/icons";
import { useLineSettings } from "@/lib/line-settings";
import { REPO } from "@/lib/site";
import { LANG_KEY, swapsName, TOGGLE_LANGS, toggleCode, type ToggleLang } from "@/lib/toggle-code";
import { stateSvg } from "@/lib/toggle-svg";
import { useLocale, useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";
import { CategoryLink, ColorField, CopyField, ExportButton, KeywordsButton, useKeywords } from "./detail-parts";
import { useIcon } from "./icon-tile";
import { PREVIEW_SIZE } from "./prefs";

/** A toggle with its component, its name in code, its two readable names and the icons it goes between. */
export type StateIcon = { toggle: LineToggle; component: string; Icon: KubaiIconComponent; off: string; on: string; icons: [off: IconMeta, on: IconMeta] };

/** What the browser does with a choice made in the panel. */
export type StateActions = {
  categories: Category[];
  /** The name of the page an icon is shown on, if there is one. */
  pageOf: (icon: IconMeta) => string | undefined;
  onColor: (hex: string) => void;
  onCategory: (id: string) => void;
  onKeyword: (word: string) => void;
};

type Props = StateIcon & StateActions & { color: string; kindLabel: string; title: ElementType; description: ElementType };

export function StateDetail({ toggle, component, Icon, off, on, icons, color, kindLabel, categories, pageOf, onColor, onCategory, onKeyword, title: Title, description: Description }: Props) {
  const tr = useTr(), loc = useLocalize(), locale = useLocale(), { variant, s } = useLineSettings();
  const { kind } = toggle, done = kind === "done", swaps = swapsName(kind);
  // (a feature is on until it is switched off)
  const [active, setActive] = useState(kind === "switch");
  const meta = icons[active ? 1 : 0];
  // Both are loaded at once, so either can be copied as soon as it shows.
  const drawings = [useIcon(icons[0]), useIcon(icons[1])];
  const { keywords, noKeywords } = useKeywords(meta.base ?? meta.name);
  const info = useRef<HTMLSpanElement>(null);
  const [lang, setLang] = useState<ToggleLang>("react");
  // The framework chosen for the code of any icon, where toggles have a package for it.
  useLayoutEffect(() => {
    try { const saved = localStorage.getItem(LANG_KEY)?.replace("html", "js"); setLang(TOGGLE_LANGS.find((l) => l.value === saved)?.value ?? "react"); } catch { /* storage may be blocked */ }
  }, []);
  const pickLang = (next: ToggleLang) => {
    setLang(next);
    try { localStorage.setItem(LANG_KEY, next); } catch { /* storage may be blocked */ }
  };
  const hex = color.toUpperCase(), look = { strokeWidth: s, variant, color };
  const code = toggleCode(lang, { component, kind, off, on, look: { color, strokeWidth: s, variant } });
  const svgText = () => { const line = drawings[active ? 1 : 0]?.line; return line ? stateSvg(line, toggle, active, { s, variant, color: hex }) : ""; };
  const file = toggle.off === toggle.on ? `${meta.name}-${active ? "on" : "off"}` : meta.name;
  const usage = {
    mark: tr("For likes, favorites and the like. A click fills the icon, and another click turns it back into lines.", "用于点赞、收藏等操作。点击后图标变为面性，再次点击恢复为线性。"),
    select: tr("For a navigation or tab bar. The icon of the page that is open is filled, and the others stay in lines.", "用于导航栏和标签栏。当前页面的图标为面性，其他图标保持线性。"),
    switch: tr("For a feature such as a microphone or notifications. Each click turns it on or off, and the icon shows which.", "用于麦克风、通知等功能。每次点击开启或关闭该功能，图标显示当前状态。"),
    open: tr("For things such as a lock or a folder. Each click opens or closes it, and the icon shows which.", "用于锁、文件夹等对象。每次点击打开或关闭该对象，图标显示当前状态。"),
    mode: tr("For two opposite actions, such as play and pause. A click brings up the icon of the other one; change the button’s label with it.", "用于播放和暂停等两个相反的操作。点击后换成另一个操作的图标，按钮名称也应一起更改。"),
    add: tr("For actions such as following someone or adding to a cart. A click adds it and the icon shows a check; another click takes it back.", "用于关注、加入购物车等操作。点击后图标显示对勾，表示已添加，再次点击恢复。"),
    done: tr("For actions such as copying and downloading. A click shows a check, and the icon goes back after about 1.6 seconds.", "用于复制、下载等操作。点击后显示对勾，约 1.6 秒后自动恢复。"),
  }[kind];
  const readable = kind === "mode" ? `${off} / ${on}` : done || kind === "add" ? off : on;
  const naming = locale !== "en" && !noKeywords && !peekKeywords(locale);
  const page = pageOf(meta) ?? pageOf(icons[active ? 0 : 1]);
  const small = "tap relative flex h-6 items-center gap-0.5 text-caption aria-expanded:text-foreground pointer-coarse:h-8";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[19.5rem_minmax(0,1fr)]">
      <div className="flex flex-col">
        <div className="flex justify-center px-3 pt-gutter">
          <Segmented
            value={active ? "on" : "off"}
            onChange={(state) => setActive(state === "on")}
            label={tr("Click to change the state", "点击切换状态")}
            options={([["off", tr("Off state", "关闭状态")], ["on", tr("On state", "开启状态")]] as const).map(([value, title]) => ({
              value, title, label: <><Icon size={18} trigger="none" active={value === "on"} strokeWidth={s} variant={variant} /><span className="sr-only">{title}</span></>,
            }))}
          />
        </div>
        <div className="flex flex-1 flex-col sm:max-lg:flex-row sm:max-lg:items-center">
          <button
            type="button"
            onClick={done ? undefined : () => setActive((v) => !v)}
            aria-label={swaps && !active ? off : on}
            aria-pressed={swaps ? undefined : active}
            className="focus-area relative grid h-40 w-full min-w-0 cursor-pointer place-items-center sm:h-52 sm:flex-1 lg:h-auto lg:min-h-64 max-sm:[&>svg]:scale-[0.6]"
          >
            <Icon size={PREVIEW_SIZE} trigger="parent" active={active} onActiveChange={done ? setActive : undefined} {...look} />
          </button>
          <div className="mx-4 mb-gutter grid grid-cols-4 gap-2 max-sm:hidden sm:max-lg:my-0 sm:max-lg:me-gutter sm:max-lg:w-72">
            {[16, 24, 32, 48].map((size) => (
              <div key={size} className="flex flex-col items-center gap-1 py-2">
                <div className="grid h-12 place-items-center"><Icon size={size} trigger="none" active={active} {...look} /></div>
                <span className="text-caption text-muted-foreground tabular-nums">{size}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={cn(inset, "flex flex-col gap-gutter max-lg:mt-0 lg:ms-0")}>
        <header className="flex flex-col">
          <Title data-tip={readable} className="min-w-0 truncate text-title font-semibold lg:pe-10">{naming ? <NameWait name={readable} className="h-5 w-20" /> : readable}</Title>
          <div className="mt-1 flex flex-wrap items-center gap-x-4">
            <Description className="sr-only">{usage}</Description>
            <div className="flex h-6 items-center gap-4 text-caption whitespace-nowrap text-muted-foreground pointer-coarse:h-8">
              <CategoryLink id={meta.category} categories={categories} onCategory={onCategory} />
              {meta.by && <a href={`https://github.com/${meta.by}`} target="_blank" rel="noreferrer" className={cn("tap relative inline-flex items-center gap-1", quietLink)}><GithubIcon className="size-3.5" />{meta.by}</a>}
            </div>
            {keywords && <KeywordsButton keywords={keywords} onKeyword={onKeyword} />}
            {/* The whole label opens it, on hover too; it points at the mark, and stays while the pointer is on it, for its link. */}
            <Popover>
              <PopoverTrigger openOnHover delay={150} closeDelay={150} className={cn(small, "gap-1", quietLink)}>{tr("Type of state change: {name}", "状态切换分类：{name}", { name: kindLabel })}<span ref={info} aria-hidden><InfoIcon className="size-3.5" /></span></PopoverTrigger>
              <PopoverContent anchor={info} className="w-72 max-w-[calc(100vw-2rem)] gap-1.5 px-4 py-3 text-caption text-muted-foreground">
                <p>{usage}</p>
                {hasIconPages(locale) && <p><Link href={loc("/docs/guides/using-icons/#states")} className={textLink}>{locale === "zh" ? "查看使用说明" : "Read the guide"}</Link></p>}
              </PopoverContent>
            </Popover>
          </div>
        </header>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <CopyField className="max-w-full grow" text={component} label={tr("Copy name", "复制英文名")} onCopy={() => track("icon_copy", { icon: component, format: "name" })}>
              <span data-tip={component} className="min-w-0 flex-1 truncate ps-2.5 pe-2">{component}</span>
            </CopyField>
            <div className="flex gap-2 max-md:grow">
              <ColorField name={component} style="line" color={color} onColor={onColor} />
              {page && <IconPageLink name={page} style="line" />}
              <IconLink label={tr("View source on GitHub", "在 GitHub 上查看源码")} link={<a href={`${REPO}/blob/master/icons-line/${meta.name}.json`} target="_blank" rel="noreferrer" />}>
                <GithubIcon className="size-4" />
              </IconLink>
            </div>
          </div>
          <div className="flex gap-2"><ExportButton name={file} track={component} color={color} svgText={svgText} /></div>
        </div>

        <Tabs value={lang} onValueChange={(next) => pickLang(next as ToggleLang)} className="min-w-0 grow gap-0">
          <TabsList>{TOGGLE_LANGS.map((l) => <TabsTrigger key={l.value} value={l.value}>{l.label}</TabsTrigger>)}</TabsList>
          {/* The samples differ much in length: the box keeps one height and scrolls, except on phones, where the drawer scrolls. */}
          <TabsContent value={lang}>
            <CodeBlock joined short code={code} html={highlightSnippet(code)} className="overflow-hidden [&_[data-slot=scroll-area]]:h-auto sm:[&_[data-slot=scroll-area]]:h-64" onCopy={() => track("icon_copy", { icon: component, format: lang })} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
