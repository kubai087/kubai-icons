"use client";
import { useState } from "react";
import Link from "next/link";
import { CopyButton } from "./copy-button";
import { track } from "@/lib/analytics";
import { localize } from "@/lib/i18n";
import { SWIFT_REPO } from "@/lib/site";
import { useLocale, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";
import { card } from "./kit/styles";
import { Glide } from "./kit/glide";

type Id = "react" | "vue" | "svelte" | "swift" | "solid" | "js" | "svg";

/** Where the icons run, each with what to install and where its docs are. Solid has no
 * package of its own: it uses the web component from kubai-icons. */
const PKGS: { id: Id; label: string; cmd: string; shown?: string; docs: string }[] = [
  { id: "react", label: "React", cmd: "npm i kubai-icons-react", docs: "/docs/react/" },
  { id: "vue", label: "Vue", cmd: "npm i kubai-icons-vue", docs: "/docs/vue/" },
  { id: "svelte", label: "Svelte", cmd: "npm i kubai-icons-svelte", docs: "/docs/svelte/" },
  { id: "swift", label: "SwiftUI", cmd: SWIFT_REPO, shown: SWIFT_REPO.replace(/^https:\/\//, ""), docs: "/docs/swift/" },
  { id: "solid", label: "Solid", cmd: "npm i kubai-icons", docs: "/docs/guides/no-build/#solid" },
  { id: "js", label: "JS", cmd: "npm i kubai-icons", docs: "/docs/javascript/" },
  { id: "svg", label: "SVG", cmd: "npm i kubai-icons-static", docs: "/docs/static/" },
];

export function InstallTabs() {
  const tr = useTr();
  const locale = useLocale();
  const [cur, setCur] = useState(PKGS[0]);
  const notes: Record<Id, string> = {
    react: tr("Components for React 18+ and Next.js.", "React 18+ 与 Next.js 组件。"),
    vue: tr("Components for Vue 3 and Nuxt.", "Vue 3 与 Nuxt 组件。"),
    svelte: tr("Components for Svelte 5.20+ and SvelteKit.", "Svelte 5.20+ 与 SvelteKit 组件。"),
    swift: tr("In Xcode: File › Add Package Dependencies.", "在 Xcode 中选择 File › Add Package Dependencies。"),
    solid: tr("No Solid package yet: use the <kubai-icon> web component.", "暂无 Solid 包，请使用 <kubai-icon> Web Component。"),
    js: tr("Any page: the API and the <kubai-icon> web component.", "任意页面：API 与 <kubai-icon> Web Component。"),
    svg: tr("SVG files for <img>, design tools and CDNs.", "用于 <img>、设计工具和 CDN 的 SVG 文件。"),
  };
  return (
    <div className={cn("overflow-hidden lg:max-w-md", card)}>
      <div className="relative isolate flex gap-1 overflow-x-auto border-b px-1.5 pt-2 [scrollbar-width:none]">
        {PKGS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={cur.id === p.id}
            onClick={() => setCur(p)}
            className={cn("-mb-px shrink-0 border-b-2 px-2.5 pb-1.5 text-caption transition-colors pointer-coarse:pt-2 pointer-coarse:pb-3", cur.id === p.id ? "border-foreground text-foreground in-[[data-glide]]:border-transparent" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {p.label}
          </button>
        ))}
        <Glide line selector="[aria-pressed=true]" className="-bottom-px h-0.5 bg-foreground" />
      </div>
      <div className="flex items-center justify-between gap-2 py-1.5 pe-1.5 ps-4">
        <code key={cur.id} className="truncate font-mono text-control">{cur.shown ?? cur.cmd}</code>
        <CopyButton text={cur.cmd} onCopy={() => track("install_copy", { pkg: cur.id })} />
      </div>
      <div className="flex items-baseline justify-between gap-3 border-t px-4 py-2 text-caption text-muted-foreground">
        <span className="min-w-0">{notes[cur.id]}</span>
        <Link href={localize(cur.docs, locale)} className="shrink-0 font-medium text-foreground underline-offset-4 hover:underline">
          {tr("Docs", "文档")}
        </Link>
      </div>
    </div>
  );
}
