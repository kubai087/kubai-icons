// Icon data for the site: the search index loads once; markup and motion load in chunks,
// the first time an icon of that chunk scrolls into view.
import type { KubaiIconData } from "kubai-icons";
import { hasIconPages, languageOf, msg, pick, type Locale } from "./i18n";
import { asset } from "./site";

export type IconMeta = {
  name: string;
  category: string;
  tags: string[];
  base?: string;
  badge?: string;
  tap?: boolean;
  by?: string;
  /** The release the icon first shipped in; absent until it is released. */
  since?: string;
  /** One of its style's latest icons, or not released yet. */
  new?: boolean;
  /** The two-tone style (kubai-icons/duotone) or the line style (kubai-icons/line); absent for the layered icons. */
  style?: "duotone" | "line";
  /** The Chinese name of a two-tone or line icon that has no search keywords to take it from. */
  zh?: string;
  /** A two-tone or line icon the layered style doesn't have. */
  only?: boolean;
};
export type IconStyle = "layered" | "duotone" | "line";
export type Category = { id: string; en: string; zh?: string };
export type IconIndex = { version: string; count: number; bases: number; categories: Category[]; hashes: Record<string, string>; first: string[]; firstLine: string[]; showcase?: string[]; icons: IconMeta[]; duotone: IconMeta[]; line: IconMeta[]; toggles: LineToggle[] };
/**
 * A line icon with two states: the icon it shows while off and while on, and the kind of change.
 * hollow: the off state is drawn in lines in the fill variant. turn: the on state is turned by that many degrees.
 */
export type LineToggle = { name: string; kind: "mark" | "select" | "switch" | "open" | "add" | "done" | "mode"; off: string; on: string; hollow?: boolean; turn?: number };

let indexPromise: Promise<IconIndex> | null = null;
export function loadIndex(): Promise<IconIndex> {
  indexPromise ??= fetch(asset("/data/index.json")).then((r) => {
    if (!r.ok) throw new Error(`index.json: ${r.status}`);
    return r.json();
  }).then((index: IconIndex) => ({
    ...index,
    duotone: (index.duotone ?? []).map((m) => ({ ...m, style: "duotone" as const })),
    line: (index.line ?? []).map((m) => ({ ...m, style: "line" as const })),
    toggles: index.toggles ?? [],
  })).catch((e) => {
    indexPromise = null;
    throw e;
  });
  return indexPromise;
}

const loaded = new Map<string, KubaiIconData>();
const pending = new Map<string, Promise<void>>();
/** Where an icon's data is kept: two-tone and line icons share their names with the layered ones. */
export const iconKey = (m: { name: string; style?: string }) => (m.style && m.style !== "layered" ? `${m.style}:${m.name}` : m.name);
export const peekIcon = (name: string, style?: IconStyle) => loaded.get(iconKey({ name, style }));
function loadChunk(chunk: string, hash: string): Promise<void> {
  if (!pending.has(chunk)) {
    // A pre-bundled module in public/, loaded as is rather than through the bundler. The hash
    // changes with the file's content, so the browser can keep each version indefinitely.
    pending.set(
      chunk,
      import(/* webpackIgnore: true */ /* turbopackIgnore: true */ asset(`/data/icons/${chunk}.js?v=${hash}`)).then(
        (m: { default: KubaiIconData[] }) => {
          for (const ic of m.default) loaded.set(iconKey(ic), ic);
        },
        () => {
          pending.delete(chunk);
        }
      )
    );
  }
  return pending.get(chunk)!;
}

let firstScreens: Set<string> | null = null;
let lineChunks: Map<string, string> | null = null;
/** Loads the chunk holding an icon, whose data is then available from peekIcon. */
export function loadIcon(meta: IconMeta): Promise<void> {
  return loadIndex().then(({ first, firstLine, line, hashes }) => {
    if (meta.style === "duotone") return loadChunk("_duotone", hashes._duotone);
    if (meta.style === "line") {
      lineChunks ??= new Map([...line.map((m) => [m.name, `line.${m.category}`] as const), ...firstLine.map((name) => [name, "_line"] as const)]);
      const chunk = lineChunks.get(meta.name);
      return chunk ? loadChunk(chunk, hashes[chunk]) : undefined;
    }
    firstScreens ??= new Set(first);
    const chunk = firstScreens.has(meta.name) ? "_first" : meta.base ? `${meta.category}.badged` : meta.category;
    return loadChunk(chunk, hashes[chunk]);
  });
}

/** The showcase page's icon wall, one chunk holding every icon on it. */
export function loadShowcaseIcons(): Promise<void> {
  return loadIndex().then(({ hashes }) => (hashes._showcase ? loadChunk("_showcase", hashes._showcase) : undefined));
}

// ---------- Search ----------
const HAN = /\p{Script=Han}/u;
/** Scripts written without spaces between words. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
/** The groups of search words. Chinese has its own (icons/keywords.zh.json); the other languages translate the English. */
export type Words = { looks?: string[]; shape: string[]; object: string[]; meaning: string[]; action: string[] };
/** An icon's search words. `local` holds its names in the page's language; on English pages, the Chinese ones. */
export type Keywords = Words & {
  local: string[];
  /** The same groups in the page's language; on English pages, in Chinese. */
  own?: Words;
  /** What people set out to do when they need the icon ("save for later"), from icons/scenes.json. */
  scene?: string[];
  /** The scenes this icon is the first choice for. */
  lead?: string[];
};
export type KeywordIndex = Record<string, Keywords>;
export type RawKeywords = Record<string, Omit<Keywords, "local" | "zh"> & { zh: string[] }>;

/**
 * What a translated language publishes: the names of every icon, and its word for each English
 * phrase. A phrase that means something else on one icon has an entry of its own, "icon/phrase".
 */
export type LocalWords = { names: Record<string, string[]>; words: Record<string, string> };

/** The published keywords, with every group in the page's language if it is translated, or else in Chinese. */
export const withLocalWords = (raw: RawKeywords, local?: LocalWords, chinese?: Record<string, Words>): KeywordIndex =>
  Object.fromEntries(Object.entries(raw).map(([name, { zh, scene, lead, ...rest }]) => {
    if (!local) return [name, { ...rest, ...(scene && { scene }), ...(lead && { lead }), local: zh, ...(chinese?.[name] && { own: chinese[name] }) }];
    const say = (list: string[] = []) => [...new Set(list.flatMap((p) => local.words[`${name}/${p}`] ?? local.words[p] ?? []))];
    const spoken = (list: string[]) => { const english = list.filter((p) => !HAN.test(p)); return [...english, ...say(english)]; };
    const own: Words = { looks: say(rest.looks), shape: say(rest.shape), object: say(rest.object), meaning: say(rest.meaning), action: say(rest.action) };
    return [name, { ...rest, ...(scene && { scene: spoken(scene) }), ...(lead && { lead: spoken(lead) }), local: local.names[name] ?? [], own }];
  }));

const keywordsPromises = new Map<Locale, Promise<KeywordIndex>>();
const keywordsLoaded = new Map<Locale, KeywordIndex>();
const keywordListeners = new Set<() => void>();
export const peekKeywords = (locale: Locale) => keywordsLoaded.get(locale) ?? null;
/** Calls back once a language's keywords have loaded; returns the function that stops listening. */
export const onKeywords = (listener: () => void) => {
  keywordListeners.add(listener);
  return () => { keywordListeners.delete(listener); };
};
export function loadKeywords(locale: Locale = "en"): Promise<KeywordIndex> {
  let promise = keywordsPromises.get(locale);
  if (!promise) {
    const json = (path: string) => fetch(asset(path)).then((r) => {
      if (!r.ok) throw new Error(`${path}: ${r.status}`);
      return r.json();
    });
    const chinese = hasIconPages(locale);
    promise = Promise.all([json("/data/keywords.json"), json(`/data/keywords/${chinese ? "zh" : locale}.json`)])
      .then(([raw, words]) => {
        const all = chinese ? withLocalWords(raw, undefined, words) : withLocalWords(raw, words);
        keywordsLoaded.set(locale, all);
        keywordListeners.forEach((listener) => listener());
        return all;
      })
      .catch((e) => {
        keywordsPromises.delete(locale);
        throw e;
      });
    keywordsPromises.set(locale, promise);
  }
  return promise;
}

const keywordsQueued = new Set<Locale>();
/** Loads the keywords once the page has settled, so they never compete with the first icons. */
export function loadKeywordsLater(locale: Locale = "en") {
  if (keywordsQueued.has(locale) || keywordsPromises.has(locale)) return;
  keywordsQueued.add(locale);
  const start = () => { loadKeywords(locale).catch(() => { /* names and tags still search */ }); };
  if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 3000 });
  else setTimeout(start, 1500);
}

/** The keyword groups shown to readers. */
export const FACETS = [
  { key: "looks", label: "Looks like", zh: "画面" },
  { key: "object", label: "Object", zh: "物体" },
  { key: "shape", label: "Shape", zh: "形状" },
  { key: "meaning", label: "Meaning", zh: "含义" },
  { key: "action", label: "Used for", zh: "用途" },
] as const;

/** An icon's keywords as its panel lists them: in the page's language, and on English pages the Chinese ones last. */
export function keywordGroups(kw: Keywords, locale: Locale): { label: string; zh: string; words: string[] }[] {
  const own = locale === "en" ? undefined : kw.own;
  const groups = FACETS.map(({ key, label, zh }) => ({ label, zh, words: own?.[key]?.length ? own[key] : (kw[key] ?? []) }));
  const names = { label: languageOf(locale === "en" ? "zh" : locale).name, zh: "名称", words: kw.local };
  const chinese = locale === "en" && kw.own ? FACETS.flatMap(({ key }) => kw.own?.[key] ?? []) : [];
  const all = locale === "en" ? [...groups, { ...names, words: [...new Set([...names.words, ...chinese])] }] : [names, ...groups];
  return all.filter((g) => g.words.length);
}

type Phrase = { text: string; words: string[] };
type Field = { phrases: Phrase[]; weight: number };
export type Searchable = IconMeta & { nameWords: string[]; fields: Field[]; scene: Phrase[]; lead: Phrase[]; looks: string[] };

/** Letters that are also typed another way: cœur and coeur, Fußball and Fussball, điện and dien, दिखाएँ and दिखाएं. */
const SPELLINGS: Record<string, string> = { œ: "oe", æ: "ae", ß: "ss", đ: "d", ı: "i", "\u0901": "\u0902" };
/** Text as it is compared: lower case, without the marks people leave out when they type (corazón, أيقونة, फ़ोल्डर). */
const fold = (text: string) => {
  const low = text.toLowerCase().replace(/[’‘ʼ]/g, "'");
  return /^[\x00-\x7f]*$/.test(low) ? low : low.normalize("NFKD").replace(/([\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{Script=Arabic}])\p{M}+/gu, "$1").replace(/\u093c/g, "").replace(/[œæßđı\u0901]/g, (c) => SPELLINGS[c]).normalize("NFC");
};
const phrases = new Map<string, Phrase>();
function phrase(raw: string): Phrase {
  let made = phrases.get(raw);
  if (!made) {
    const text = fold(raw);
    // Chinese and Japanese are matched without the spaces around Latin letters and digits: 字母 A, 字母a.
    made = { text: UNSPACED.test(text) ? text.replace(/\s+/g, "") : text, words: text.split(/[\s-]+/).filter(Boolean) };
    phrases.set(raw, made);
  }
  return made;
}
const field = (values: string[] | undefined, weight: number): Field => ({ phrases: (values ?? []).map(phrase), weight });

/** Chinese words for each badge, and for "off" on a slashed icon. */
const BADGE_ZH: Record<string, string[]> = {
  plus: ["添加", "新增", "加号"],
  minus: ["移除", "减少", "减号"],
  check: ["完成", "确认", "对勾"],
  x: ["关闭", "删除", "取消", "错误", "叉号"],
  alert: ["警告", "注意", "提醒"],
  info: ["信息", "说明"],
  search: ["搜索", "查找", "放大镜"],
  lock: ["锁", "锁定", "加密"],
  clock: ["定时", "时钟", "时间"],
  cog: ["设置", "齿轮", "配置"],
  heart: ["喜欢", "爱心", "收藏"],
  star: ["星标", "星星", "收藏"],
  sync: ["同步", "刷新"],
  up: ["上传", "向上", "上移"],
  down: ["下载", "向下", "下移"],
  right: ["转到", "移动", "发送"],
  bolt: ["闪电", "快速", "充电"],
  sparkle: ["智能", "星光"],
  off: ["关闭", "禁用", "停用"],
  circle: ["圆形", "圆圈"],
  square: ["方形", "方框"],
  dot: ["圆点", "未读", "提醒"],
  pen: ["编辑", "修改", "笔"],
  shield: ["盾牌", "防护", "安全"],
  backup: ["备份", "恢复"],
  fire: ["火焰", "火"],
  play: ["播放", "运行"],
  zap: ["闪电", "快速", "通电"],
  input: ["导入", "移入"],
  output: ["导出", "移出"],
  symlink: ["快捷方式", "符号链接"],
  code: ["代码", "编程"],
  sparkles: ["智能", "星光"],
  share: ["分享", "转发"],
  crash: ["故障", "崩溃"],
  ai: ["智能", "AI", "人工智能"],
};

/** What each badge shows, as it reads in an icon's name. */
const BADGE_NAME: Record<string, string> = {
  plus: msg("Plus"),
  minus: msg("Minus"),
  check: msg("Check"),
  x: msg("Cross"),
  alert: msg("Alert"),
  info: msg("Info"),
  search: msg("Search"),
  lock: msg("Lock"),
  clock: msg("Clock"),
  cog: msg("Settings"),
  heart: msg("Heart"),
  star: msg("Star"),
  sync: msg("Sync"),
  up: msg("Up"),
  down: msg("Down"),
  right: msg("Right"),
  bolt: msg("Bolt"),
  sparkle: msg("Sparkle"),
  off: msg("Off"),
  circle: msg("Circle"),
  square: msg("Square"),
  dot: msg("Dot"),
  pen: msg("Edit"),
  shield: msg("Shield"),
  backup: msg("Backup"),
  fire: msg("Fire"),
  play: msg("Play"),
  zap: msg("Bolt"),
  input: msg("Import"),
  output: msg("Export"),
  symlink: msg("Shortcut"),
  code: msg("Code"),
  sparkles: msg("Sparkle"),
  share: msg("Share"),
  crash: msg("Crash"),
  ai: msg("AI"),
};

const BADGE_NAME_ZH: Record<string, string> = {
  plus: "加号",
  minus: "减号",
  check: "对勾",
  x: "叉号",
  alert: "警告",
  info: "信息",
  search: "搜索",
  lock: "锁",
  clock: "时钟",
  cog: "设置",
  heart: "爱心",
  star: "星标",
  sync: "同步",
  up: "向上",
  down: "向下",
  right: "向右",
  bolt: "闪电",
  sparkle: "星光",
  off: "禁用",
  circle: "圆形",
  square: "方形",
  dot: "圆点",
  pen: "编辑",
  shield: "盾牌",
  backup: "备份",
  fire: "火焰",
  play: "播放",
  zap: "闪电",
  input: "导入",
  output: "导出",
  symlink: "快捷方式",
  code: "代码",
  sparkles: "星光",
  share: "分享",
  crash: "故障",
  ai: "AI",
};

/** Whether a badge has its name and its Chinese search words. The tests check every badge in the index. */
export const hasBadgeName = (badge: string) => badge in BADGE_NAME && badge in BADGE_NAME_ZH && badge in BADGE_ZH;

/** What an icon's badge shows, in the page's language. A badge missing from the tables goes by its id. */
export function localBadgeName({ badge = "off" }: IconMeta, locale: Locale) {
  const name = BADGE_NAME[badge] ?? badge;
  return pick(locale, name, BADGE_NAME_ZH[badge] ?? name);
}

/** An icon's name in the page's language: the first local word of its base icon, then what its badge shows. */
export function localName(meta: IconMeta, keywords: KeywordIndex, locale: Locale) {
  if (locale === "zh" && meta.zh) return meta.zh;
  const name = keywords[meta.base ?? meta.name]?.local[0];
  return name && meta.base ? `${name} · ${localBadgeName(meta, locale)}` : name;
}

/** A badged version is found by its base icon's keywords too. */
export const prepare = (icons: IconMeta[], keywords: KeywordIndex = {}, locale: Locale = "en"): Searchable[] =>
  icons.map((ic) => {
    const kw = keywords[ic.base ?? ic.name];
    const both = (key: keyof Words) => kw && [...(kw[key] ?? []), ...(kw.own?.[key] ?? [])];
    return {
      ...ic,
      nameWords: ic.name.split("-"),
      scene: (kw?.scene ?? []).map(phrase),
      lead: (kw?.lead ?? []).map(phrase),
      // What the picture shows, in full phrases: "person in a circle", 圆圈里有一个人.
      looks: [...(kw?.looks ?? []), ...(kw?.own?.looks ?? [])],
      fields: [field(both("object"), 30), field(kw?.local.slice(0, 1) ?? (ic.zh && hasIconPages(locale) ? [ic.zh] : undefined), 34), field(kw?.local, 30), field(ic.base ? (hasIconPages(locale) ? BADGE_ZH[ic.badge ?? "off"] : [localBadgeName(ic, locale)]) : undefined, 24), field(ic.tags, 20), field(both("meaning"), 18), field(both("action"), 14), field(both("shape"), 12), field(both("looks"), 10)],
    };
  });

const KANA = [/\p{Script=Katakana}|ー/u, /\p{Script=Hiragana}/u];
/** Whether unspaced text holds a term. One that starts in kana starts where a run of kana does, so イン skips ライン. */
function holds(text: string, term: string) {
  const kana = KANA.find((k) => k.test(term[0]));
  for (let at = text.indexOf(term); at >= 0; at = text.indexOf(term, at + 1)) if (!kana || !at || !kana.test(text[at - 1])) return true;
  return false;
}
/** How well a phrase answers a term, from 0 to 1. Matches start at a word, so "art" skips "cart". */
function closeness({ text, words }: Phrase, term: string, prefixFrom: number) {
  if (text === term) return 1;
  if (words.includes(term)) return 0.85;
  // A lone character must sit at the end of a phrase, so 人 skips 仙人掌.
  if (UNSPACED.test(term)) return (term.length > 1 ? holds(text, term) : text.startsWith(term) || text.endsWith(term)) ? 0.7 : 0;
  return term.length >= prefixFrom && words.some((w) => w.startsWith(term)) ? 0.55 : 0;
}

/** The best phrase for a term across an icon's keywords and tags. */
function bestPhrase(ic: Searchable, term: string, prefixFrom = 2) {
  let score = 0, text: string | null = null;
  for (const f of ic.fields) {
    for (const p of f.phrases) {
      const s = closeness(p, term, prefixFrom) * f.weight;
      if (s > score) { score = s; text = p.text; }
    }
  }
  return { score, text };
}

const nameScore = (ic: Searchable, term: string, prefixFrom = 2) => {
  if (ic.name === term) return 100;
  if (ic.nameWords.includes(term)) return 50;
  if (term.length >= prefixFrom && ic.nameWords.some((w) => w.startsWith(term))) return 40;
  return term.length > 3 && ic.name.includes(term) ? 10 : 0;
};

/** A plural also matches its singular. */
const forms = (term: string) => (term.length > 3 && term.endsWith("s") ? [term, term.slice(0, -1)] : [term]);
const termScore = (ic: Searchable, term: string, prefixFrom = 2) =>
  Math.max(...forms(term).map((t) => Math.max(nameScore(ic, t, prefixFrom), bestPhrase(ic, t, prefixFrom).score)));
/** A short word in a longer query ("in" in "sign in") must be a whole word. */
const prefixFromFor = (terms: string[]) => (terms.length > 1 ? 3 : 2);
const hasPhrase = (ic: Searchable, q: string) => ic.fields.some((f) => f.phrases.some((p) => p.text === q));
/** Whether a query is, or begins, a phrase some icon is known by. */
export const beginsPhrase = (list: Searchable[], query: string) => { const { text } = phrase(query.trim()); return list.some((ic) => ic.fields.some((f) => f.phrases.some((p) => p.text.startsWith(text)))); };
const termsOf = (query: string) => fold(query.trim()).split(/\s+/).filter(Boolean);

/** Words that say nothing about the scene. */
const FILLER = new Set(["a", "an", "the", "to", "for", "of", "my", "your", "me", "i", "it", "is", "how", "do", "with", "and", "or", "icon"]);
const telling = (words: string[]) => {
  const kept = words.filter((w) => !FILLER.has(w));
  return kept.length ? kept : words;
};
/**
 * How well a scene answers the whole query: 1 when they are the same, 0.5 when one holds most of the
 * other ("hide my password", 怎么隐藏密码), else 0. A single word out of a longer scene is not enough,
 * so "card" does not find everything that goes with "redeem a gift card".
 */
function sceneFit(p: Phrase, q: string) {
  if (p.text === q) return 1;
  if (UNSPACED.test(q)) {
    const [short, long] = p.text.length < q.length ? [p.text, q] : [q, p.text];
    return short.length > 1 && long.includes(short) && short.length * 2 >= long.length ? 0.5 : 0;
  }
  const asked = telling(termsOf(q)), said = telling(p.words);
  return asked.length * 2 > said.length && asked.every((t) => forms(t).some((f) => said.includes(f))) ? (asked.length === said.length ? 1 : 0.5) : 0;
}
/** A scene counts beside the words of an icon; the icon a scene names first counts most. */
const sceneScore = (ic: Searchable, q: string) =>
  Math.max(0, ...(ic.lead ?? []).map((p) => 60 * sceneFit(p, q)), ...(ic.scene ?? []).map((p) => 40 * sceneFit(p, q)));

/**
 * Every query word must match, or a scene or the picture (`pictured`, from describedBy) must answer
 * the whole query; the name counts most, then what the icon is, then its uses and shape.
 */
export function search(list: Searchable[], query: string, pictured?: Map<string, number>): Searchable[] {
  const q = fold(query.trim());
  if (!q) return list;
  const terms = termsOf(q);
  const prefixFrom = prefixFromFor(terms);
  const scored: [Searchable, number][] = [];
  for (const ic of list) {
    let total = (ic.name === q.replace(/\s+/g, "-") ? 100 : 0) + (terms.length > 1 && hasPhrase(ic, q) ? 60 : 0);
    let ok = true;
    for (const t of terms) {
      const s = termScore(ic, t, prefixFrom);
      if (!s) { ok = false; break; }
      total += s;
    }
    const scene = sceneScore(ic, q);
    const picture = ic.base ? 0 : 20 * (pictured?.get(ic.name) ?? 0);
    if (ok || scene || picture) scored.push([ic, (ok ? total : 0) + scene + picture + (ic.base ? 0 : 5)]);
  }
  return scored.sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name)).map(([ic]) => ic);
}

export const pascal = (s: string) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/** Words the Go packages write in capitals. Kept in step with packages/go/generate.mjs. */
const GO_INITIALISMS = new Set(["api", "ascii", "cpu", "css", "dns", "eof", "faq", "gps", "gpu", "html", "http", "https", "id", "ip", "json", "pdf", "qr", "ram", "rss", "sql", "ssh", "tcp", "tv", "ui", "uri", "url", "usb", "vpn", "xml", "ai", "nfc", "sms"]);

/** An icon's function in the Go packages: file-pdf → FilePDF, 3d-box → Icon3dBox. */
export function goName(name: string): string {
  const parts = name.split("-");
  let s = "";
  parts.forEach((p, i) => {
    if (i && /^\d/.test(p) && /\d$/.test(parts[i - 1])) s += "_";
    s += GO_INITIALISMS.has(p) ? p.toUpperCase() : p.charAt(0).toUpperCase() + p.slice(1);
  });
  return /^\d/.test(s) ? "Icon" + s : s;
}

/** Words Swift reserves, which an enum case wraps in backticks. Kept in step with tools/swift.mjs. */
const SWIFT_KEYWORDS = new Set(["associatedtype", "class", "deinit", "enum", "extension", "fileprivate", "func", "import", "init",
  "inout", "internal", "let", "open", "operator", "private", "precedencegroup", "protocol", "public", "rethrows", "static",
  "struct", "subscript", "typealias", "var", "break", "case", "catch", "continue", "default", "defer", "do", "else",
  "fallthrough", "for", "guard", "if", "in", "repeat", "return", "throw", "switch", "where", "while", "Any", "as", "false",
  "is", "nil", "self", "Self", "super", "throws", "true", "try", "some", "any", "Type", "Protocol"]);
/** An icon's case in the Swift package's name enums: alarm-clock → alarmClock. */
export function swiftCase(name: string) {
  let id = name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  if (/^[0-9]/.test(id)) id = "_" + id;
  return SWIFT_KEYWORDS.has(id) ? `\`${id}\`` : id;
}

/** Words that cannot name a Dart constant. Kept in step with tools/flutter.mjs. */
const DART_RESERVED = new Set(["assert", "await", "break", "case", "catch", "class", "const", "continue", "default", "do", "else", "enum",
  "extends", "false", "final", "finally", "for", "if", "in", "is", "new", "null", "rethrow", "return", "super", "switch", "this",
  "throw", "true", "try", "var", "void", "while", "with", "yield", "hashCode", "runtimeType", "toString", "noSuchMethod"]);
/** An icon's constant in the Flutter package: alarm-clock → alarmClock. */
export function dartCase(name: string) {
  const id = camel(name);
  if (/^[0-9]/.test(id)) return `n${id}`;
  return DART_RESERVED.has(id) ? `${id}_` : id;
}

/** Words that cannot name a function of the Rust package. Kept in step with packages/rust/names.mjs. */
const RUST_RESERVED = new Set(["paint", "abstract", "as", "async", "await", "become", "box", "break", "const", "continue", "crate", "do", "dyn",
  "else", "enum", "extern", "false", "final", "fn", "for", "gen", "if", "impl", "in", "let", "loop", "macro", "match", "mod", "move", "mut",
  "override", "priv", "pub", "ref", "return", "self", "static", "struct", "super", "trait", "true", "try", "type", "typeof", "union", "unsafe",
  "unsized", "use", "virtual", "where", "while", "yield"]);
/** An icon's function in the Rust package: alarm-clock → alarm_clock. */
export function rustCase(name: string) {
  const id = name.replaceAll("-", "_").replace(/^[0-9]/, "_$&");
  return RUST_RESERVED.has(id) ? `${id}_` : id;
}
export const camel = (s: string) => s.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

/** Japanese particles, which join keywords: 画像を保存. */
const PARTICLE = /[のをにでがはへと]/;
/** Splits an unspaced query into known keywords, longest first: 下载文件 becomes 下载 文件. */
function segment(query: string, all: Searchable[]) {
  const known = new Set(all.flatMap((i) => i.fields.flatMap((f) => f.phrases.map((p) => p.text))));
  const parts: string[] = [];
  for (let at = 0; at < query.length;) {
    let end = Math.min(query.length, at + 8);
    while (end > at && !known.has(query.slice(at, end))) end--;
    if (end === at) {
      if (!PARTICLE.test(query[at])) return null;
      at++;
      continue;
    }
    parts.push(query.slice(at, end));
    at = end;
  }
  return parts.length > 1 ? parts : null;
}

/** Search for the grid. Chinese and Japanese are written without spaces, so a query that finds nothing is split into keywords. */
export function searchObjects(all: Searchable[], query: string, category = ""): Searchable[] {
  const found = findObjects(all, query, category, describedBy(all, query));
  if (found.length || !UNSPACED.test(query)) return found;
  const parts = segment(fold(query.trim()), all);
  return parts ? findObjects(all, parts.join(" "), category) : found;
}

/** Words of a description that say nothing about the picture. */
const PLAIN_ZH = /图标|圖標|圖示|图形|圖形|图案|圖案|形状|形狀|样子|樣子|里面|裡面|里边|裡邊|中间|中間|当中|當中|之中|其中|一个|一個|一条|一條|一只|一隻|一根|一支|一张|一張|一把|一颗|一顆|带有|帶有|带着|帶著|[的有在和与與个個里裡内內中着著是像了把被形框圈状狀号號向朝]/g;
const PLAIN_EN = new Set([...FILLER, "in", "inside", "on", "at", "has", "that", "there", "looks", "like", "shape", "shaped", "one"]);
/** What a description is made of: the telling characters in Chinese and Japanese, the telling words elsewhere. */
const partsOf = (text: string) => new Set(UNSPACED.test(text)
  ? text.toLowerCase().replace(/小人|人物|人像/g, "人").replace(/矩|长方|長方/g, "方").replace(/双|雙|两|2/g, "兩").replace(/对勾|打勾|对号|打钩|对钩|對勾|對號|打鉤/g, "勾").replace(/圈|环|環|圆/g, "圓").replace(PLAIN_ZH, "").replace(/[\s\p{P}]/gu, "")
  : fold(text).split(/[\s-]+/).filter((w) => w && !PLAIN_EN.has(w)).map((w) => forms(w).at(-1)!));

type Pictures = { icons: { icon: Searchable; looks: Set<string>[] }[]; weight: (part: string) => number };
const pictures = new WeakMap<Searchable[], Pictures>();
/** What every icon's picture is made of. A part few pictures have says more than one that many have. */
function picturesOf(all: Searchable[]) {
  let made = pictures.get(all);
  if (!made) {
    const icons = all.filter((i) => !i.base && i.looks?.length).map((icon) => ({ icon, looks: icon.looks.map(partsOf) }));
    const seen = new Map<string, number>();
    for (const { looks } of icons) for (const part of new Set(looks.flatMap((l) => [...l]))) seen.set(part, (seen.get(part) ?? 0) + 1);
    made = { icons, weight: (part) => Math.log(1 + icons.length / (seen.get(part) ?? 0.5)) };
    pictures.set(all, made);
  }
  return made;
}

/** The icons whose picture a longer query describes (圆形里面有一个小人, "two arrows in a circle"), and how well: up to 1.3. */
function describedBy(all: Searchable[], query: string): Map<string, number> {
  const asked = partsOf(query.trim());
  if (asked.size < 2 || (UNSPACED.test(query) ? query.trim().length < 4 : termsOf(query).length < 3)) return new Map();
  const { icons, weight } = picturesOf(all);
  const sum = (parts: Iterable<string>) => [...parts].reduce((n, p) => n + weight(p), 0);
  const whole = sum(asked);
  return new Map(icons
    .map(({ icon, looks }) => [icon.name, Math.max(...looks.map((said) => {
      const shared = sum([...asked].filter((p) => said.has(p))) / whole;
      return shared < 0.75 ? 0 : shared + 0.3 * (asked.size / Math.max(asked.size, said.size));
    }))] as const)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 24));
}

/** The icons marked new. A new badged icon stands for itself, unless its object is new too. */
export function latestIn(all: Searchable[], query: string): Searchable[] {
  const byName = new Map(all.filter((i) => i.new).map((i) => [i.name, i]));
  const own = [...byName.values()].map((i) => (i.base && !byName.has(i.base) ? { ...i, base: undefined } : i));
  return searchObjects(own, query).flatMap((i) => byName.get(i.name) ?? []);
}

/**
 * Finds base objects only. A badged icon that matches counts for its base when the query
 * also names the base ("folder plus" finds folder), so a badge word alone ("lock") does not
 * list every object that takes a lock badge.
 */
function findObjects(all: Searchable[], query: string, category: string, pictured?: Map<string, number>): Searchable[] {
  const inCat = (i: Searchable) => !category || i.category === category;
  const q = fold(query.trim());
  if (!q) return all.filter((i) => !i.base && inCat(i));
  const terms = termsOf(q);
  const byName = new Map(all.map((i) => [i.name, i]));
  const seen = new Set<string>();
  const out: Searchable[] = [];
  for (const hit of search(all.filter(inCat), q, pictured)) {
    let item = hit;
    if (hit.base) {
      const base = byName.get(hit.base);
      if (!base || !terms.some((t) => termScore(base, t, prefixFromFor(terms)) > 0 && !hit.badge?.includes(t))) continue;
      item = base;
    }
    if (!seen.has(item.name)) { seen.add(item.name); out.push(item); }
  }
  return out;
}

/** The toggles a search finds, by either of their two icons. Several can share the icon they show while on, such as a check. */
export function togglesFor(toggles: LineToggle[], all: Searchable[], query: string) {
  if (!query.trim()) return toggles;
  const names = new Set(toggles.flatMap((t) => [t.off, t.on]));
  const hits = new Set(searchObjects(all.filter((i) => names.has(i.name)).map((i) => (i.base ? { ...i, base: undefined } : i)), query).map((i) => i.name));
  return toggles.filter((t) => hits.has(t.off) || hits.has(t.on));
}
