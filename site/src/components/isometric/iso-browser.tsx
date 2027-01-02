"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { SkillButton } from "@/components/browser/skill-button";
import { IconAside, IconControls, IconKinds, StuckColor } from "@/components/browser/icon-controls";
import { useColorQuery } from "@/components/browser/use-color-query";
import { findPage, IconSearch, listTop } from "@/components/browser/icon-search";
import { PanelDialog } from "@/components/browser/icon-dialog";
import { OpenRow } from "@/components/browser/open-row";
import { BottomNav } from "@/components/kit/bottom-nav";
import { Empty } from "@/components/kit/empty";
import { Glide } from "@/components/kit/glide";
import { Segmented } from "@/components/kit/segmented";
import { SizeField } from "@/components/kit/size-control";
import { navItem, rowCount } from "@/components/kit/styles";
import { Swatches } from "@/components/kit/swatches";
import { ChevronDownIcon, RulerIcon, SlidersIcon } from "@/components/kit/ui-icons";
import { Button, buttonVariants } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { loadKeywords, onKeywords, peekKeywords, prepare, searchObjects, type Category } from "@/lib/icons";
import { ISO_STYLES, isIsoStyle, isoFile, loadLook, roomy, WIDE, type IsoIcon, type IsoLook, type IsoModule, type IsoStyle } from "@/lib/isometric";
import { colorOf, drawnWith, isoColors, OWN, SHADED, SIZES, type IsoLines } from "@/lib/isometric-prefs";
import { markFeatureSeen } from "@/lib/seen-new";
import { requestUrl } from "@/lib/site";
import { useDark } from "@/lib/use-dark";
import { useLocale, useTr } from "@/lib/use-locale";
import { useSettled } from "@/lib/use-settled";
import { cn } from "@/lib/utils";
import { IsoDetail } from "./iso-detail";
import { IsoGrid } from "./iso-grid";
import { IsoFineControls } from "./iso-lines";
import { useIsoPrefs } from "./iso-prefs";
import { IsoUse } from "./iso-use";

const noKeywords = () => null;
/** The icon the sample code names. */
const EXAMPLE = "cloud";

/** The isometric icons: search, categories, and one style, colour and size for all of them. */
export function IsoBrowser({ styles, worker, icons, categories }: { styles: IsoModule[]; worker: string; icons: IsoIcon[]; categories: Category[] }) {
  const tr = useTr(), locale = useLocale(), dark = useDark();
  const { prefs, update, ready } = useIsoPrefs();
  useSettled();
  const first = styles[0];

  const [q, setQ] = useState(""), [cat, setCat] = useState(""), [open, setOpen] = useState<IsoIcon | null>(null), [read, setRead] = useState(false), [named, setNamed] = useState("");
  useLayoutEffect(() => {
    const p = new URLSearchParams(window.location.search), name = p.get("icon"), id = p.get("category");
    setQ(p.get("q") ?? "");
    setCat(categories.some((c) => c.id === id) ? id! : "");
    setOpen(icons.find((i) => i.name === name) ?? null);
    setNamed(p.get("color") ?? "");
    setRead(true);
    // The address is read once, as the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The style on show changes once its module is here; until then the last one stays.
  const [shown, setShown] = useState<{ style: IsoStyle; look: IsoLook } | null>(null), [failed, setFailed] = useState(false), [tries, setTries] = useState(0);
  // The grid is drawn by its worker. The page needs the module for what moves and for the panel: where there is a pointer
  // that hovers, once the page is at rest, and elsewhere with the first touch.
  const [wanted, setWanted] = useState(false);
  useEffect(() => {
    const want = () => setWanted(true);
    if (!matchMedia("(hover: hover)").matches) { window.addEventListener("pointerdown", want, { once: true, capture: true }); return () => window.removeEventListener("pointerdown", want, true); }
    if (!("requestIdleCallback" in window)) { const id = setTimeout(want, 1500); return () => clearTimeout(id); }
    const id = requestIdleCallback(want, { timeout: 3000 });
    return () => cancelIdleCallback(id);
  }, []);
  const needed = ready && (wanted || Boolean(open));
  useEffect(() => {
    if (!needed) return;
    let live = true;
    setFailed(false);
    loadLook(styles.find((s) => s.id === prefs.style)!).then((look) => { if (live) setShown({ style: prefs.style, look }); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [needed, prefs.style, styles, tries]);

  // The style the pointer or the focus comes to in the switch is made ready, and the others after it where there is room.
  const [about, setAbout] = useState<IsoStyle | null>(null), come = (e: { target: EventTarget }) => { const id = (e.target as Element).closest<HTMLElement>("[data-value]")?.dataset.value; if (isIsoStyle(id)) setAbout(id); };
  const switching = { onPointerOver: come, onFocus: come };
  // The pictures of the first screen, for a visit that came without loading the page anew.
  useEffect(() => {
    const { dataset } = document.documentElement;
    (["isoFirst", "isoRest"] as const).forEach((key, n) => {
      if (dataset[key] !== undefined || (n && !matchMedia(WIDE).matches)) return;
      const img = new Image();
      img.onload = () => { dataset[key] = ""; };
      img.src = isoFile(first.sheets[n]);
    });
    return () => { delete dataset.isoFirst; delete dataset.isoRest; };
  }, [first]);

  const keywords = useSyncExternalStore(onKeywords, () => peekKeywords(locale), noKeywords);
  useEffect(() => markFeatureSeen("isometric"), []);
  // The search words are only needed once somebody searches.
  const searching = Boolean(q);
  useEffect(() => { if (searching) loadKeywords(locale).catch(() => { /* names still search */ }); }, [searching, locale]);
  const list = useMemo(() => icons.flatMap((i) => prepare([i], i.own ? {} : keywords ?? {}, locale)).map((i) => ({ ...i, base: undefined })), [icons, keywords, locale]);
  /** How many icons each entry of the sidebar lists. */
  const counts = useMemo(() => { const n = new Map([["", icons.length]]); for (const { category } of icons) n.set(category, (n.get(category) ?? 0) + 1); return n; }, [icons]);
  const place = useMemo(() => new Map(icons.map((i, n) => [i.name, n])), [icons]);
  const byName = useMemo(() => new Map(icons.map((i) => [i.name, i])), [icons]);
  const example = byName.get(EXAMPLE) ?? icons[0];
  const { query, asked, tag, untag, overrule, open: openColorTag, field } = useColorQuery({ q, setQ, locale, list, ready: keywords !== null });
  useLayoutEffect(() => { if (named) openColorTag(named); }, [named, openColorTag]);
  useEffect(() => {
    if (!read || !ready) return;
    const p = new URLSearchParams();
    if (prefs.style !== first.id) p.set("style", prefs.style);
    if (q) p.set("q", q);
    if (tag) p.set("color", tag.name);
    if (cat) p.set("category", cat);
    if (open) p.set("icon", open.name);
    window.history.replaceState(null, "", `${window.location.pathname}${p.size ? `?${p}` : ""}`);
  }, [read, ready, q, tag, cat, open, prefs.style, first.id]);
  const results = useMemo(() => searchObjects(list, query, cat).flatMap((i) => byName.get(i.name) ?? []), [list, query, cat, byName]);
  useEffect(() => {
    if (query.trim().length < 2) return;
    const id = setTimeout(() => track(results.length ? "search" : "search_empty", { q: query.trim().toLowerCase().slice(0, 40), results: results.length, in: "isometric" }), 1200);
    return () => clearTimeout(id);
  }, [query, results.length]);

  // A new list starts from its top, with the controls where they stick.
  const column = useRef<HTMLDivElement>(null), started = useRef(false);
  useLayoutEffect(() => {
    if (!started.current) { started.current = true; return; }
    const top = listTop(column.current);
    if (window.scrollY > top) window.scrollTo({ top, behavior: "instant" });
  }, [cat, query]);

  const style = prefs.style, module = styles.find((s) => s.id === style)!, { color: own, lines: kinds } = module;
  const others = useMemo(() => (about ? [about, ...(roomy() ? styles.map((s) => s.id).filter((id) => id !== about) : [])].filter((id) => id !== style) : []), [about, styles, style]);
  const { palette } = useMemo(() => isoColors(own), [own]);
  const { saturation, lines, shadow } = prefs;
  // A colour named in the search is worn by every style, and none remembers it.
  const colors = useMemo(() => (asked ? Object.fromEntries(styles.map((s) => [s.id, asked])) : prefs.colors), [asked, styles, prefs.colors]);
  const primary = colorOf(module, { colors }), picked = primary ?? OWN;
  const looks = useMemo(() => Object.fromEntries(styles.map((s) => [s.id, { ...drawnWith(s, { colors, saturation, lines, shadow }), ...(s.id === "soft" && dark && { dark }) }])) as Record<IsoStyle, ReturnType<typeof drawnWith>>, [styles, colors, saturation, lines, shadow, dark]);
  const openIcon = useCallback((icon: IsoIcon) => { setOpen(icon); track("icon_open", { icon: `isometric/${icon.name}` }); }, []);
  const pickStyle = (next: IsoStyle) => { update({ style: next }); track("switch_style", { style: `isometric/${next}` }); };
  const pickCat = (id: string) => { setCat(id); if (id) track("filter_category", { category: id, in: "isometric" }); };
  // A colour, a saturation and the lines are of the style on show; the others keep theirs.
  const setColor = (color: string) => { overrule(); update({ colors: { ...prefs.colors, [style]: color } }); };
  const setSaturation = (v: number) => update({ saturation: { ...saturation, [style]: v } });
  const setLines = (own: IsoLines) => update({ lines: { ...lines, [style]: own } });
  const setShadow = (shadow: boolean) => update({ shadow });
  const [fine, setFine] = useState(false);

  const categoryList = (sheet = false) => {
    const row = (id: string, name: string) => (
      <button key={id} type="button" data-row={id} aria-current={cat === id} onClick={() => pickCat(id)} className={cn(navItem({ active: cat === id }), sheet && "py-2.5 text-body")}>
        <span className="truncate">{name}</span>
        <span className={rowCount}>{counts.get(id)}</span>
      </button>
    );
    return (
      <>
        <Glide still selector="[aria-current=true]" className="rounded-control bg-muted" />
        {row("", tr("All", "全部"))}
        {categories.map((c) => row(c.id, tr(c.en, c.zh ?? c.en)))}
      </>
    );
  };
  const current = categories.find((c) => c.id === cat);
  // The last icon stays in the panel while it closes.
  const kept = useRef<IsoIcon | null>(null);
  if (open) kept.current = open;

  const tones = [{ value: OWN, name: tr("The style’s own color", "风格默认色"), fill: own }, ...palette];
  // Under the search field, and in a panel once that row is scrolled past.
  const swatches = (className?: string) => (
    <Swatches
      className={className}
      value={picked}
      options={tones}
      onChange={setColor}
      label={tr("Accent color", "主色")}
      customLabel={tr("Custom color", "自定义颜色")}
      hexLabel={tr("Hex color", "十六进制颜色")}
    />
  );
  return (
    <div className={findPage}>
    <IconSearch {...field} tag={tag} onUntag={untag} value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => { loadKeywords(locale).catch(() => { /* names still search */ }); }} hint={tr("Search by name, shape or meaning", "支持中文，可按名称、形状或含义搜索")} shortHint={tr("Search icons", "搜索图标，支持中文")} aria-label={tr("Search icons", "搜索图标")} />
    <IconKinds value="isometric" query={q} color={tag?.name}>{swatches("w-full flex-nowrap justify-between sm:w-auto sm:flex-wrap sm:justify-start max-sm:[&>button]:aspect-square max-sm:[&>button]:h-auto max-sm:[&>button]:min-w-0 max-sm:[&>button]:shrink")}</IconKinds>
    {/* One box for the controls and the icons, so the controls stay in view as long as the icons do. */}
    <div>
    <IconControls
      show={<>
        <div className="flex min-w-0 max-sm:w-full" {...switching}><Segmented fill name="style" value={prefs.style} onChange={pickStyle} label={tr("Style", "风格")} options={ISO_STYLES.map((o) => ({ value: o.value, label: tr(o.en, o.zh) }))} /></div>
      </>}
      look={<>
        {/* One row on phones. The settings have a shorter name there and on other narrow screens. */}
        <div className="flex gap-2 max-sm:w-full max-sm:*:grow sm:flex-wrap">
          <StuckColor tone={tones.find((o) => o.value === picked) ?? { value: picked }} label={tr("Accent color", "主色")}>{swatches()}</StuckColor>
          <SizeField name="size" icon={RulerIcon} label={tr("Icon size", "尺寸")} commonLabel={tr("Common icon sizes", "常用尺寸")} pixelsLabel={tr("Icon size in pixels", "尺寸（像素）")} value={prefs.size} onChange={(next) => update({ size: next })} {...SIZES} />
          <Button variant="ghost" aria-label={tr("Advanced settings", "高级设置")} aria-expanded={fine} onClick={() => setFine((v) => !v)} className="min-w-0 border-input-edge bg-input-fill ps-2.5 pe-2 font-normal shadow-(--control-field-shadow) max-sm:shrink pointer-coarse:h-10">
            <SlidersIcon className="size-4 max-sm:hidden" />
            <span className="truncate md:hidden">{tr("Advanced", "高级设置")}</span><span className="max-md:hidden">{tr("Advanced settings", "高级设置")}</span>
            <ChevronDownIcon aria-hidden className={cn("size-4 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", fine && "rotate-180")} />
          </Button>
          <SkillButton kind="isometric" />
        </div>
      </>}
    >
      <OpenRow open={fine}>
        <div className="flex flex-wrap items-start gap-x-6 gap-y-3 px-1 pt-3 sm:flex-nowrap">
          <div className="flex h-7 items-center max-sm:h-auto sm:pointer-coarse:h-9"><IsoUse icon={example} style={style} options={{ size: prefs.size, ...looks[style] }} /></div>
          <IsoFineControls saturation={saturation[style]} onSaturation={setSaturation} lines={lines[style]} kinds={kinds} onChange={setLines} shadow={style === SHADED ? shadow : undefined} onShadow={setShadow} className="min-w-0 flex-1 max-sm:basis-full" />
        </div>
      </OpenRow>
    </IconControls>
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <IconAside label={tr("Categories", "分类")}>{categoryList()}</IconAside>
      <div ref={column} data-slides className="min-w-0">
        <div className="min-h-dvh">
          {failed && !shown ? (
            <Empty kind="failed" title={tr("The icons could not be loaded.", "图标加载失败")}><Button variant="outline" onClick={() => setTries((n) => n + 1)}>{tr("Try again", "重试")}</Button></Empty>
          ) : results.length === 0 ? (
            <Empty title={tr("No icons for “{query}”", "未找到与“{query}”相关的图标", { query: query.trim() })}>
              <a data-slot="button" href={requestUrl(query)} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline" })}>{tr("Request this icon", "申请此图标")}</a>
            </Empty>
          ) : (
            <IsoGrid icons={results} place={place} styles={styles} worker={worker} look={shown} style={style} others={others} size={prefs.size} drawnWith={looks} active={open?.name} onOpen={openIcon} />
          )}
        </div>
      </div>
      <BottomNav className="lg:hidden" title={tr("Categories", "分类")} label={<><span data-row-name>{current ? tr(current.en, current.zh ?? current.en) : tr("All", "全部")}</span><span className="ms-1.5 font-normal text-muted-foreground tabular-nums">{results.length}</span></>}>
        <nav className="relative isolate space-y-0.5">{categoryList(true)}</nav>
      </BottomNav>
      <PanelDialog open={Boolean(open)} onClose={() => setOpen(null)}>
        {({ title, description }) => kept.current && (
          <IsoDetail
            key={kept.current.name}
            icon={kept.current}
            categories={categories}
            look={shown?.look ?? null}
            drawn={shown?.style ?? style}
            style={style}
            onStyle={pickStyle}
            primary={primary}
            own={own}
            saturation={saturation[style]}
            onSaturation={setSaturation}
            lines={lines[style]}
            drawnWith={looks[shown?.style ?? style]}
            kinds={kinds}
            onLines={setLines}
            shadow={shadow}
            onShadow={setShadow}
            swatches={palette}
            onColor={setColor}
            dark={dark}
            onCategory={(id) => { pickCat(id); setOpen(null); }}
            title={title}
            description={description}
          />
        )}
      </PanelDialog>
    </div>
    </div>
    </div>
  );
}
