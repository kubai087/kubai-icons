"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Empty } from "@/components/kit/empty";
import { buttonVariants } from "@/components/ui/button";
import { browserLocale, loadMessages, localize, pick, type Locale } from "@/lib/i18n";

/** The 404 message. A static host serves one file for every missing page, so the language is read from the address after loading. */
export function NotFoundBody() {
  const [locale, setLocale] = useState<Locale>("en");
  useEffect(() => {
    const locale = browserLocale();
    loadMessages(locale).then(() => setLocale(locale)).catch(() => { /* English still reads */ });
  }, []);
  return (
    <Empty mark={<p className="text-display font-semibold text-foreground">404</p>} title={pick(locale, "Page not found.", "页面不存在")} className="py-32">
      <Link href={localize("/icons/", locale)} className={buttonVariants({ variant: "outline" })}>{pick(locale, "Browse icons", "浏览图标")}</Link>
    </Empty>
  );
}
