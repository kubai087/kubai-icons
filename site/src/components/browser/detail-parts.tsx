"use client";
// The parts that the panel of an icon and that of an icon with two states have in common.
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { ChevronDownIcon, CopyIcon } from "@/components/kit/ui-icons";
import { ColorPopover } from "@/components/kit/color-picker";
import { quietLink, tagLink } from "@/components/kit/styles";
import { CopyButton, copyText } from "@/components/copy-button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { track } from "@/lib/analytics";
import { burst } from "@/lib/ceremony";
import { download, svgToPng } from "@/lib/export";
import { keywordGroups, loadKeywords, type Category, type IconMeta, type Keywords } from "@/lib/icons";
import { asset } from "@/lib/site";
import { sound } from "@/lib/sound";
import { useDark } from "@/lib/use-dark";
import { useLocale, useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { swatchesFor } from "./prefs";

/** The side of a downloaded PNG, in pixels. */
const PNG_SIZE = 512;

/** An icon's keywords in the page's language. `noKeywords`: they could not be had, and the panel works without them. */
export function useKeywords(name: string) {
  const locale = useLocale();
  const [keywords, setKeywords] = useState<Keywords | null>(null);
  const [noKeywords, setNoKeywords] = useState(false);
  useEffect(() => {
    let live = true;
    setNoKeywords(false);
    loadKeywords(locale).then((all) => { if (live) setKeywords(all[name] ?? null); }).catch(() => { if (live) setNoKeywords(true); });
    return () => { live = false; };
  }, [name, locale]);
  return { keywords, noKeywords };
}

/** The category an icon belongs to, which filters the browser by it. */
export function CategoryLink({ id, categories, onCategory }: { id: string; categories: Category[]; onCategory: (id: string) => void }) {
  const tr = useTr(), loc = useLocalize(), category = categories.find((c) => c.id === id);
  if (!category) return null;
  return (
    <a href={asset(loc(`/icons/category/${id}/`))} data-in-page onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); onCategory(id); } }} className={cn("tap relative", quietLink)}>
      {tr("Category: {name}", "分类：{name}", { name: tr(category.en, category.zh ?? category.en) })}
    </a>
  );
}

/** Opens an icon's keywords, each of which searches the browser. */
export function KeywordsButton({ keywords, onKeyword }: { keywords: Keywords; onKeyword?: (word: string) => void }) {
  const tr = useTr(), loc = useLocalize(), locale = useLocale();
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cn("tap relative flex h-6 items-center gap-0.5 text-caption aria-expanded:text-foreground pointer-coarse:h-8", quietLink)}>
        {tr("Keywords", "关键词")}
        <ChevronDownIcon aria-hidden className="size-3.5" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] p-0">
        <dl className="grid max-h-[min(20rem,var(--available-height))] grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-2 overflow-y-auto p-4">
          {keywordGroups(keywords, locale).map(({ label, zh, words }) => (
            <Fragment key={label}>
              <dt className="flex h-6 items-center text-caption text-muted-foreground pointer-coarse:h-8">{tr(label, zh)}</dt>
              <dd className="flex flex-wrap gap-1">
                {words.map((word) => (
                  <Tooltip key={word}>
                    <TooltipTrigger
                      delay={200}
                      render={
                        <a
                          href={asset(loc(`/icons/?q=${encodeURIComponent(word)}`))}
                          data-in-page
                          onClick={(e) => { if (onKeyword && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); setOpen(false); onKeyword(word); } }}
                          className={cn(tagLink, "h-auto min-h-6 py-0.5 whitespace-normal pointer-coarse:min-h-8")}
                        />
                      }
                    >
                      {word}
                    </TooltipTrigger>
                    <TooltipContent>{tr("Search for “{word}”", "搜索“{word}”", { word })}</TooltipContent>
                  </Tooltip>
                ))}
              </dd>
            </Fragment>
          ))}
        </dl>
      </PopoverContent>
    </Popover>
  );
}

/** The accent color: copied with its button, and changed in the panel it opens. */
export function ColorField({ name, style, color, onColor }: { name: string; style: IconMeta["style"]; color: string; onColor: (hex: string) => void }) {
  const tr = useTr(), dark = useDark(), hex = color.toUpperCase();
  return (
    <CopyField className="max-md:grow" text={hex} label={tr("Copy color {hex}", "复制色值 {hex}", { hex })} onCopy={() => track("icon_copy", { icon: name, format: "color" })}>
      <ColorPopover value={hex} onChange={onColor} hexLabel={tr("Hex color", "十六进制颜色")} presets={{ options: swatchesFor(style ?? "layered", dark), label: tr("Accent color", "主色") }}>
        <PopoverTrigger aria-label={`${tr("Custom color", "自定义颜色")} ${hex}`} data-tip={tr("Custom color", "自定义颜色")} className="tap focus-inset relative flex h-full flex-1 items-center gap-1.5 rounded-s-(--radius-in-1) ps-2.5 pe-2 transition-colors hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground">
          <span aria-hidden className="size-3.5 rounded-pill" style={{ background: color }} />
          {hex}
        </PopoverTrigger>
      </ColorPopover>
    </CopyField>
  );
}

/**
 * Copies the drawing as SVG, and downloads it. `name` is the file's, `track` the icon's in the statistics.
 * `look`: the style it is drawn in, for the statistics, where the icon's name does not tell.
 * `png`: the size a PNG is made for, in pixels, and the screen densities to offer it at.
 */
export function ExportButton({ name, track: icon, look, color, svgText, onCopied, copies = [], png: sizes = { size: PNG_SIZE, scales: [1] } }: {
  name: string;
  track: string;
  look?: string;
  color: string;
  svgText: () => string;
  onCopied?: () => void;
  /** What else the menu copies. */
  copies?: { label: string; format: string; text: () => string }[];
  png?: { size: number; scales: number[] };
}) {
  const tr = useTr(), about = { icon, ...(look && { style: look }) };
  const save = (format: "svg" | "png", file: Blob, scale = 1) => {
    download(`${name}${scale > 1 ? `@${scale}x` : ""}.${format}`, file);
    sound("download");
    toast.success(tr("Downloaded", "已下载"));
    track("icon_download", { ...about, format });
  };
  // A copy also plays the icon's motion and blooms sparks from the button.
  const copy = async (e: React.MouseEvent<HTMLElement>) => {
    const button = e.currentTarget;
    if (!(await copyText(svgText()))) return;
    onCopied?.();
    burst(button, color);
    track("icon_copy", { ...about, format: "svg" });
  };
  const svg = () => save("svg", new Blob([svgText()], { type: "image/svg+xml" }));
  const png = async (scale: number) => save("png", await svgToPng(svgText(), sizes.size * scale), scale);
  return (
    <div className="flex h-11 min-w-0 flex-1 rounded-lg border border-(--button-solid-border) bg-[image:var(--button-solid)] bg-clip-border [background-origin:border-box] text-primary-foreground shadow-(--button-solid-shadow)">
      <button type="button" onClick={copy} data-kubai-trigger className={cn(splitPart, "min-w-0 flex-1 gap-2 rounded-s-(--radius-in-1) px-5 text-control font-semibold whitespace-nowrap")}>
        <CopyIcon className="size-[18px]" />
        {tr("Copy SVG", "复制 SVG")}
      </button>
      <span aria-hidden className="my-3 w-px shrink-0 bg-primary-foreground/20" />
      <DropdownMenu>
        <DropdownMenuTrigger aria-label={copies.length ? tr("More formats", "更多格式") : tr("Download", "下载")} data-tip={copies.length ? tr("More formats", "更多格式") : tr("Download", "下载")} className={cn(splitPart, "w-11 shrink-0 rounded-e-(--radius-in-1)")}>
          <ChevronDownIcon className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={6} className="w-auto min-w-36">
          {copies.map(({ label, format, text }) => (
            <DropdownMenuItem key={format} className="px-2.5 py-2" onClick={async () => { if (await copyText(text())) { onCopied?.(); track("icon_copy", { ...about, format }); } }}>{label}</DropdownMenuItem>
          ))}
          {copies.length > 0 && <DropdownMenuSeparator />}
          <DropdownMenuItem className="px-2.5 py-2" onClick={svg}>{tr("Download {format}", "下载 {format}", { format: "SVG" })}</DropdownMenuItem>
          {sizes.scales.map((scale) => (
            <DropdownMenuItem key={scale} className="px-2.5 py-2" onClick={() => png(scale)}>{tr("Download {format}", "下载 {format}", { format: sizes.scales.length > 1 ? `PNG ${scale}x` : "PNG" })}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** One part of the copy button: transparent, tinted under the pointer, while pressed and while its menu is open. */
const splitPart = "tap focus-inset relative flex items-center justify-center transition-colors select-none hover:bg-primary-foreground/10 active:bg-primary-foreground/5 aria-expanded:bg-primary-foreground/10";

/** A value in a frame, with a button that copies it. */
export function CopyField({ text, label, className, onCopy, children }: { text: string; label: string; className?: string; onCopy: () => void; children: ReactNode }) {
  return (
    <div className={cn("flex h-8 min-w-0 items-center rounded-control border border-input-edge bg-input-fill font-mono text-caption text-muted-foreground", className)}>
      {children}
      <span aria-hidden className="h-full border-s" />
      <CopyButton text={text} label={label} className="focus-inset h-full w-7.5 shrink-0 rounded-s-none rounded-e-(--radius-in-1) border-0" onCopy={onCopy} />
    </div>
  );
}
