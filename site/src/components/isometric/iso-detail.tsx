"use client";
import Link from "next/link";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState, type ElementType } from "react";
import { CategoryLink, CopyField, ExportButton } from "@/components/browser/detail-parts";
import { CodeBlock } from "@/components/code-block";
import { ColorPopover, type Swatch } from "@/components/kit/color-picker";
import { Segmented } from "@/components/kit/segmented";
import { SizeField } from "@/components/kit/size-control";
import { IconWait } from "@/components/kit/skeleton";
import { inset, textLink } from "@/components/kit/styles";
import { MoonIcon, RulerIcon, SunIcon } from "@/components/kit/ui-icons";
import { PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { track } from "@/lib/analytics";
import { highlightSnippet } from "@/lib/highlight-snippet";
import type { Category } from "@/lib/icons";
import { isoAddress, ISO_STYLES, type IsoIcon, type IsoLine, type IsoLook, type IsoMotion, type IsoOptions, type IsoStyle } from "@/lib/isometric";
import { SHADED, type IsoLines } from "@/lib/isometric-prefs";
import { AUTOPLAY_DELAY, isTouch } from "@/lib/touch";
import { useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";
import { IsoFineControls } from "./iso-lines";

/** The sizes a file can be drawn for. The lines are as thick as each size needs. */
const FILE = { min: 32, max: 512, step: 8, presets: [64, 128, 256, 512] };
/** The largest the preview gets, in pixels. */
const PREVIEW = 224;
/** The sizes the icon is shown at beside the preview. */
const SAMPLES = [32, 48, 64, 80];
/** How long a tap plays a motion, in milliseconds. */
const PLAY = 1400;

/** One icon: its preview, its look, and its files. */
export function IsoDetail({ icon, categories, look, drawn, style, onStyle, primary, own, swatches, onColor, saturation, onSaturation, lines, drawnWith, kinds, onLines, shadow, onShadow, dark, onCategory, title: Title, description: Description }: {
  icon: IsoIcon;
  categories: Category[];
  /** The module of `drawn`, the style on show: the one picked, once its module is here. */
  look: IsoLook | null;
  drawn: IsoStyle;
  style: IsoStyle;
  onStyle: (style: IsoStyle) => void;
  /** The main colour picked for the style, or none for its own. */
  primary?: string;
  /** The style's own main colour. */
  own: string;
  swatches: Swatch[];
  onColor: (hex: string) => void;
  /** How strong the style's colours are, in percent, and the line weights picked for it. */
  saturation?: number;
  onSaturation: (v: number) => void;
  lines?: IsoLines;
  /** What `drawn` is drawn with, apart from the size. */
  drawnWith: Omit<IsoOptions, "id" | "size">;
  /** The lines of the style whose weight can be set. */
  kinds: IsoLine[];
  onLines: (lines: IsoLines) => void;
  /** Whether the style that has a shadow on the ground shows it. */
  shadow: boolean;
  onShadow: (on: boolean) => void;
  /** Whether the page is dark, which a drawing in the soft style then starts as. */
  dark: boolean;
  onCategory: (id: string) => void;
  title: ElementType;
  description: ElementType;
}) {
  const tr = useTr(), loc = useLocalize();
  const [size, setSize] = useState(128);
  const [night, setNight] = useState(dark);
  const box = useRef<HTMLSpanElement>(null), motion = useRef<IsoMotion>(null), timer = useRef(0);
  const options = { size, ...drawnWith, dark: drawn === "soft" && night };
  const key = JSON.stringify(options);
  /** Draws the icon at rest, in place of the one before it. */
  const draw = useCallback(() => {
    motion.current?.hover(false);
    if (look && box.current) motion.current = look.show(box.current, icon.name, { ...JSON.parse(key), id: "iso-detail" });
  }, [look, icon.name, key]);
  const play = () => {
    window.clearTimeout(timer.current);
    if (isTouch()) draw();
    motion.current?.hover(true);
    timer.current = window.setTimeout(() => motion.current?.hover(false), PLAY);
  };
  useEffect(draw, [draw]);
  // Touch screens have no hover, so the icon plays once when it is shown.
  const ready = Boolean(look);
  const autoplay = useEffectEvent(play);
  useEffect(() => {
    if (!ready || !isTouch()) return;
    const start = window.setTimeout(() => autoplay(), AUTOPLAY_DELAY);
    return () => window.clearTimeout(start);
  }, [ready]);
  useEffect(() => () => { window.clearTimeout(timer.current); motion.current?.hover(false); }, []);
  const samples = useMemo(() => SAMPLES.map((s) => ({ s, art: look?.render(icon.name, { ...JSON.parse(key), size: s, id: `iso-sample-${s}` }) ?? "" })), [look, icon.name, key]);
  // The ids inside a file tell the icon, its style and its colour, so several files can share a page.
  const id = [icon.name, drawn, ...(options.primary ? [options.primary.slice(1).toLowerCase()] : [])].join("-");
  const svgText = () => look?.render(icon.name, { ...options, id }) ?? "";
  const address = isoAddress(drawn, icon.name, options);
  const copies = [
    { label: tr("Copy animated SVG", "复制带动效的 SVG"), format: "animated", text: () => look?.embed(icon.name, { ...options, id }) ?? "" },
    { label: tr("Copy image address", "复制图片地址"), format: "address", text: () => address },
  ];
  const snippets = { HTML: `<img src="${address}" width="${size}" height="${size}" alt="${icon.label}">`, Markdown: `![${icon.label}](${address})` };
  const color = (primary ?? own).toUpperCase(), shown = Math.min(size, PREVIEW);
  // The preview stands on the ground its drawing is made for, whatever the page's theme.
  const other = night !== dark;
  const ground = night && drawn === "sticker" ? "bg-(--iso-lift)" : other ? (night ? "bg-(--iso-night)" : "bg-(--iso-day)") : "";
  const corner = cn("tap focus-inset relative grid size-7 place-items-center rounded-control transition-colors", other ? (night ? "text-white/70 hover:bg-white/10 hover:text-white" : "text-black/60 hover:bg-black/5 hover:text-black") : "text-muted-foreground hover:bg-muted hover:text-foreground");
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] lg:min-h-[37rem] lg:grid-cols-[19.5rem_minmax(0,1fr)]", ground)}>
      <div className="relative flex min-w-0 flex-col">
        <button
          type="button"
          onClick={play}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") motion.current?.hover(true); }}
          onPointerLeave={(e) => { if (e.pointerType === "mouse") motion.current?.hover(false); }}
          className="focus-area relative grid h-60 w-full min-w-0 place-items-center sm:h-72 lg:h-auto lg:flex-1"
          aria-label={tr("Play the hover motion", "播放悬停动效")}
        >
          <span className="grid place-items-center *:[grid-area:1/1]">
            <span ref={box} aria-hidden className="peer iso-art" style={{ width: shown }} />
            <span className="hidden peer-empty:grid"><IconWait size={shown} /></span>
          </span>
        </button>
        <div className="absolute start-3 top-3 flex items-center gap-1">
          <button type="button" aria-pressed={night} onClick={() => setNight((v) => !v)} className={corner} aria-label={tr("Dark background", "深色背景")} data-tip={night ? tr("Light background", "浅色背景") : tr("Dark background", "深色背景")}>
            {night ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
          </button>
        </div>
        <div className="mx-4 mb-gutter grid grid-cols-4 items-end gap-2 max-lg:hidden">
          {samples.map(({ s, art }) => (
            <div key={s} className={cn("flex flex-col items-center gap-1 py-2 text-caption tabular-nums", other ? (night ? "text-white/60" : "text-black/60") : "text-muted-foreground")}>
              {art ? <span aria-hidden className="block" style={{ width: s, height: s }} dangerouslySetInnerHTML={{ __html: art }} /> : <IconWait size={s} />}
              {s}
            </div>
          ))}
        </div>
      </div>
      <div className={cn(inset, "flex flex-col gap-gutter max-lg:mt-0 lg:ms-0")}>
        <header>
          <Title data-tip={icon.label} className="min-w-0 truncate text-title font-semibold lg:pe-10">{icon.label}</Title>
          <Description className="mt-1 flex h-6 items-center text-caption text-muted-foreground pointer-coarse:h-8">
            <CategoryLink id={icon.category} categories={categories} onCategory={onCategory} />
          </Description>
        </header>
        <div className="space-y-3">
          <Segmented fill value={style} onChange={onStyle} label={tr("Style", "风格")} options={ISO_STYLES.map((o) => ({ value: o.value, label: tr(o.en, o.zh) }))} />
          <IsoFineControls saturation={saturation} onSaturation={onSaturation} lines={lines} kinds={kinds} onChange={onLines} shadow={style === SHADED ? shadow : undefined} onShadow={onShadow} className="lg:min-h-19" />
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <CopyField className="max-w-full grow" text={icon.name} label={tr("Copy name", "复制英文名")} onCopy={() => track("icon_copy", { icon: `isometric/${icon.name}`, format: "name" })}>
              <span data-tip={icon.name} className="min-w-0 flex-1 truncate ps-2.5 pe-2">{icon.name}</span>
            </CopyField>
            <CopyField className="max-md:grow" text={color} label={tr("Copy color {hex}", "复制色值 {hex}", { hex: color })} onCopy={() => track("icon_copy", { icon: `isometric/${icon.name}`, format: "color" })}>
              <ColorPopover value={color} onChange={onColor} hexLabel={tr("Hex color", "十六进制颜色")} presets={{ options: swatches, label: tr("Accent color", "主色") }}>
                <PopoverTrigger aria-label={`${tr("Custom color", "自定义颜色")} ${color}`} data-tip={tr("Custom color", "自定义颜色")} className="tap focus-inset relative flex h-full flex-1 items-center gap-1.5 rounded-s-(--radius-in-1) ps-2.5 pe-2 transition-colors hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground">
                  <span aria-hidden className="size-3.5 rounded-pill" style={{ background: color }} />
                  {color}
                </PopoverTrigger>
              </ColorPopover>
            </CopyField>
            <SizeField icon={RulerIcon} className="max-md:grow" label={tr("Icon size", "尺寸")} commonLabel={tr("Common icon sizes", "常用尺寸")} pixelsLabel={tr("Icon size in pixels", "尺寸（像素）")} value={size} onChange={setSize} {...FILE} />
          </div>
          <div className="flex gap-2">
            <ExportButton name={`${icon.name}-${drawn}`} track={`isometric/${icon.name}`} look={drawn} color={color} svgText={svgText} onCopied={play} copies={copies} png={{ size, scales: [1, 2, 3] }} />
          </div>
        </div>
        <Tabs defaultValue="HTML" className="min-w-0 grow gap-0">
          <TabsList>{Object.keys(snippets).map((k) => <TabsTrigger key={k} value={k}>{k}</TabsTrigger>)}</TabsList>
          {/* Both take the height of the taller, so the panel stays as it is from one to the other. */}
          <div className="grid grow grid-rows-[minmax(0,1fr)]">
            {Object.entries(snippets).map(([k, code]) => <CodeBlock key={k} joined code={code} className="invisible [grid-area:1/1]" />)}
            {Object.entries(snippets).map(([k, code]) => (
              <TabsContent key={k} value={k} className="[grid-area:1/1] inert:hidden">
                <CodeBlock joined code={code} html={highlightSnippet(code)} className="h-full overflow-hidden" onCopy={() => track("icon_copy", { icon: `isometric/${icon.name}`, style: drawn, format: k.toLowerCase() })} />
              </TabsContent>
            ))}
          </div>
        </Tabs>
        <p className="text-caption text-pretty text-muted-foreground">
          {tr("Free to use in any product, commercial or not. Not to be published as an icon set or library.", "可免费用于任何产品，包括商业产品；不能作为图标集或图标库发布。")}{" "}
          <Link href={loc("/license/")} className={textLink}>{tr("License", "许可证")}</Link>
        </p>
      </div>
    </div>
  );
}
