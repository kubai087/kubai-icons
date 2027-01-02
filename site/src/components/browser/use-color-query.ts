"use client";
import { startTransition, useCallback, useDeferredValue, useLayoutEffect, useState, type KeyboardEvent } from "react";
import { colorNamed, readColor, type NamedColor } from "@/lib/color-query";
import type { Locale } from "@/lib/i18n";
import { beginsPhrase, type Searchable } from "@/lib/icons";

/**
 * The colour in the search field. With the space after it, it leaves the text and becomes a tag before it. The icons wear it while
 * it stands there, and it is never remembered. `ready`: the words icons are known by are here, which a name beside others is checked against.
 */
export function useColorQuery({ q, setQ, locale, list, ready }: { q: string; setQ: (q: string) => void; locale: Locale; list: Searchable[]; ready: boolean }) {
  const [tag, setTag] = useState<NamedColor | null>(null), [worn, setWorn] = useState<NamedColor | null>(null), [composing, setComposing] = useState(false);
  const query = useDeferredValue(q);
  // The tag shows at once. Drawing every icon in its colour takes longer and follows, without holding up the field.
  const show = useCallback((next: NamedColor | null) => { setTag(next); startTransition(() => setWorn(next)); }, []);
  // Before the browser paints, so the word and the tag are never there together.
  useLayoutEffect(() => {
    if (composing) return;
    let { text, found } = readColor(q, locale, (whole) => beginsPhrase(list, whole));
    // The next word may belong to the name, as in "xanh lá cây" after "xanh lá".
    if (!found && tag && !tag.exact) {
      const more = readColor(`${tag.name} ${q}`, locale);
      if (more.found && more.found.name.length > tag.name.length) ({ text, found } = more);
    }
    if (!found || (!found.exact && text && !ready)) return;
    const field = document.activeElement, after = field instanceof HTMLInputElement && field.value === q ? q.length - (field.selectionEnd ?? q.length) : 0;
    show(found);
    setQ(text);
    // The caret stays before what it stood before.
    if (after) requestAnimationFrame(() => { const at = Math.max(0, text.length - after); (field as HTMLInputElement).setSelectionRange(at, at); });
  }, [q, setQ, locale, list, ready, composing, tag, show]);

  const untag = useCallback(() => show(null), [show]);
  return {
    query,
    asked: worn?.color,
    exact: worn?.exact,
    tag,
    untag,
    /** Drops the colour together with the change it is part of, such as another colour being picked. */
    overrule: useCallback(() => { setTag(null); setWorn(null); }, []),
    /** Takes the colour from the page's address. */
    open: useCallback((name: string) => { const named = colorNamed(name, locale); setTag(named); setWorn(named); }, [locale]),
    /** For the search field. */
    field: {
      onCompositionStart: () => setComposing(true),
      onCompositionEnd: () => setComposing(false),
      onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
        const { selectionStart, selectionEnd } = e.currentTarget;
        if (e.key === "Backspace" && !composing && tag && !selectionStart && !selectionEnd) { e.preventDefault(); untag(); }
      },
    },
  };
}
