"use client";
import type { ReactNode } from "react";
import { textLink } from "@/components/kit/styles";
import { InfoIcon } from "@/components/kit/ui-icons";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger, drawerEnd } from "@/components/ui/drawer";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { useTr } from "@/lib/use-locale";
import { usePhone } from "@/lib/use-phone";
import { cn } from "@/lib/utils";

/** How to use the look set beside it: the code (`children`), a link to the guide and, where the code needs one, a note, in a popover, or in a drawer on phones. */
export function ApplyStyle({ guide, note, children }: { guide: ReactNode; note?: ReactNode; children: ReactNode }) {
  const tr = useTr(), phone = usePhone();
  const look = "group/use tap relative inline-flex shrink-0 items-center gap-1 text-control";
  const name = <><span className={cn(textLink, "group-hover/use:decoration-foreground/70")}>{tr("Use in project", "应用风格")}</span><InfoIcon className="size-3.5 text-muted-foreground transition-colors group-hover/use:text-foreground group-aria-expanded/use:text-foreground" /></>;
  const title = tr("Use this style in a project", "把当前风格应用到项目");
  if (phone) {
    return (
      <Drawer>
        <DrawerTrigger className={look}>{name}</DrawerTrigger>
        <DrawerContent>
          <DrawerBody className={cn("flex flex-col gap-4 px-panel pt-5", drawerEnd)}>
            <DrawerTitle className="pe-10">{title}</DrawerTitle>
            {children}
            {note && <DrawerDescription>{note}</DrawerDescription>}
            {guide}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Popover>
      <PopoverTrigger className={look}>{name}</PopoverTrigger>
      <PopoverContent align="start" className="w-96 max-w-[calc(100vw-2rem)] gap-3 p-4">
        <div className="flex items-baseline justify-between gap-3">
          <PopoverTitle>{title}</PopoverTitle>
          <span className="shrink-0">{guide}</span>
        </div>
        {children}
        {note && <PopoverDescription>{note}</PopoverDescription>}
      </PopoverContent>
    </Popover>
  );
}
