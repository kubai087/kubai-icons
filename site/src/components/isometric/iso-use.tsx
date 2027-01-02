"use client";
import { ApplyStyle } from "@/components/browser/apply-style";
import { CodeBlock } from "@/components/code-block";
import { DocLink } from "@/components/doc-link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { track } from "@/lib/analytics";
import { highlightSnippet } from "@/lib/highlight-snippet";
import { isoAddress, isoExportOptions, type IsoIcon, type IsoOptions, type IsoStyle } from "@/lib/isometric";
import { exportIsoSkillPrompt } from "@/lib/site";
import { useLocale, useTr } from "@/lib/use-locale";

/** How to use the icons as they are set above the grid: one of them as an image, and a prompt that has the skill export them. */
export function IsoUse({ icon, style, options }: { icon: IsoIcon; style: IsoStyle; options: Omit<IsoOptions, "id"> }) {
  const tr = useTr(), locale = useLocale();
  const html = `<img src="${isoAddress(style, icon.name, options)}" width="${options.size}" height="${options.size}" alt="${icon.label}">`;
  const samples = [
    { name: "HTML", code: html, html: highlightSnippet(html) },
    { name: "Prompt", code: exportIsoSkillPrompt(isoExportOptions(style, options), locale) },
  ];
  return (
    <ApplyStyle
      guide={<DocLink small href="/docs/guides/isometric/" about={tr("Isometric icons", "2.5D 图标")} />}
    >
      <Tabs defaultValue="HTML" className="min-w-0 gap-0">
        <TabsList>{samples.map(({ name }) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}</TabsList>
        {/* Both take the height of the taller, so the panel stays as it is from one to the other. */}
        <div className="grid">
          {samples.map(({ name, code }) => <CodeBlock key={name} joined code={code} className="invisible [grid-area:1/1]" />)}
          {samples.map(({ name, code, html }) => (
            <TabsContent key={name} value={name} className="[grid-area:1/1] inert:hidden">
              <CodeBlock joined code={code} html={html} className="h-full" onCopy={() => track("shape_copy", { via: "controls", shape: `isometric/${style}`, format: name.toLowerCase() })} />
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </ApplyStyle>
  );
}
