"use client";
import { useState } from "react";
import Link from "next/link";
import { CopyButton } from "./copy-button";
import { track } from "@/lib/analytics";
import { localize } from "@/lib/i18n";
import { REPO, SWIFT_REPO } from "@/lib/site";
import { useLocale, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";
import { card } from "./kit/styles";
import { Glide } from "./kit/glide";
import { Segmented } from "./kit/segmented";

type Id = "react" | "vue" | "svelte" | "swift" | "solid" | "go" | "js" | "svg";
type Pkg = { id: Id; label: string; cmd: string; shown?: string; docs: string };

/** The Go modules' common path: github.com/kubai087/kubai-icons/packages. */
const GO_MODULE = `${REPO.replace(/^https:\/\//, "")}/packages`;

/** The Go tab's two packages, picked with a switch in its command row. */
const GO = { mygo: { label: "MyGo", cmd: `go get ${GO_MODULE}/mygo/kubai`, docs: "/docs/mygo/" }, nsgo: { label: "NSGo", cmd: `go get ${GO_MODULE}/nsgo/kubai`, docs: "/docs/nsgo/" } } as const;
type GoPkg = keyof typeof GO;

/** Where the icons run, each with what to install and where its docs are. */
const PKGS: Pkg[] = [
  { id: "react", label: "React", cmd: "npm i kubai-icons-react", docs: "/docs/react/" },
  { id: "vue", label: "Vue", cmd: "npm i kubai-icons-vue", docs: "/docs/vue/" },
  { id: "svelte", label: "Svelte", cmd: "npm i kubai-icons-svelte", docs: "/docs/svelte/" },
  { id: "swift", label: "SwiftUI", cmd: SWIFT_REPO, shown: SWIFT_REPO.replace(/^https:\/\//, ""), docs: "/docs/swift/" },
  { id: "solid", label: "Solid", cmd: "npm i kubai-icons-solid", docs: "/docs/solid/" },
  { id: "go", label: "Go", cmd: "", docs: "" },
  { id: "js", label: "JS", cmd: "npm i kubai-icons", docs: "/docs/javascript/" },
  { id: "svg", label: "SVG", cmd: "npm i kubai-icons-static", docs: "/docs/static/" },
];

export function InstallTabs() {
  const tr = useTr();
  const locale = useLocale();
  const [tab, setCur] = useState(PKGS[0]);
  const [goPkg, setGoPkg] = useState<GoPkg>("mygo");
  const cur = tab.id === "go" ? { ...tab, ...GO[goPkg] } : tab;
  const pkg = tab.id === "go" ? goPkg : tab.id;
  return (
    <div className={cn("overflow-hidden lg:max-w-md", card)}>
      <div className="relative isolate flex justify-between gap-0 overflow-x-auto border-b px-1.5 pt-2 [scrollbar-width:none] sm:justify-start sm:gap-1">
        {PKGS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={tab.id === p.id}
            onClick={() => setCur(p)}
            className={cn("-mb-px shrink-0 border-b-2 px-1.5 pb-1.5 sm:px-2.5 text-caption transition-colors pointer-coarse:pt-2 pointer-coarse:pb-3", tab.id === p.id ? "border-foreground text-foreground in-[[data-glide]]:border-transparent" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {p.label}
          </button>
        ))}
        <Glide line selector="[aria-pressed=true]" className="-bottom-px h-0.5 bg-foreground" />
      </div>
      {/* The Go switch is 4px taller than the copy button, so its row has less padding and keeps its height. */}
      <div className={cn("flex items-center gap-2 pe-1.5", tab.id === "go" ? "py-1 ps-1" : "py-1.5 ps-4")}>
        {tab.id === "go" && <Segmented dense value={goPkg} onChange={setGoPkg} label={tr("Go package", "Go 包")} options={(Object.keys(GO) as GoPkg[]).map((k) => ({ value: k, label: GO[k].label }))} />}
        <code key={pkg} className="min-w-0 flex-1 truncate font-mono text-control">{cur.shown ?? cur.cmd}</code>
        <Link href={localize(cur.docs, locale)} className="shrink-0 px-1 text-caption text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          {tr("Docs", "文档")}
        </Link>
        <CopyButton text={cur.cmd} onCopy={() => track("install_copy", { pkg })} />
      </div>
    </div>
  );
}
