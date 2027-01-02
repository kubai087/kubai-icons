"use client";
import { useState } from "react";
import { CodeBlock } from "@/components/code-block";
import { DocLink } from "@/components/doc-link";
import { SkillIcon } from "@/components/kit/ui-icons";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { track } from "@/lib/analytics";
import { installIsoSkillPrompt, installSkillPrompt } from "@/lib/site";
import { useLocale, useTr } from "@/lib/use-locale";

const SKILLS = {
  flat: { id: "kubai-icons", href: "/skill/", prompt: installSkillPrompt },
  isometric: { id: "isometric", href: "/skill/isometric/", prompt: installIsoSkillPrompt },
};

/** The last of an icon page's controls: the skill that draws the icons on show, with the prompt that installs it. */
export function SkillButton({ kind }: { kind: keyof typeof SKILLS }) {
  const tr = useTr(), locale = useLocale(), skill = SKILLS[kind];
  const title = kind === "flat" ? tr("Kubai Icons skill", "Kubai Icons Skill") : tr("Kubai Icons Isometric skill", "Kubai Icons Isometric Skill");
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="ghost" className="border-input-edge bg-input-fill px-2.5 font-normal shadow-(--control-field-shadow) pointer-coarse:h-10" />}>
        <SkillIcon className="size-4" />
        Skill
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 max-w-[calc(100vw-2rem)] gap-2 p-2">
        {/* As far in as the sample's own text and Copy button, border included. */}
        <div className="flex items-center justify-between gap-3 px-[17px] pt-2">
          <PopoverTitle className="flex items-center gap-1.5"><SkillIcon className="size-4 shrink-0" />{title}</PopoverTitle>
          <span className="shrink-0"><DocLink small href={skill.href} about={title} /></span>
        </div>
        <CodeBlock short lang="prompt" code={skill.prompt(locale)} className="rounded-(--radius-in-4)" onCopy={() => track("install_copy", { skill: skill.id, what: "prompt" })} />
      </PopoverContent>
    </Popover>
  );
}
