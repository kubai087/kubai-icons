"use client";
// What the empty search field says. Now and then it acts out the ways to search: a name, a colour with it, a drawing, a meaning.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BalloonIcon, CakeIcon, CloudIcon, GiftIcon } from "@/components/kit/ui-icons";
import { useTr } from "@/lib/use-locale";

/** How long the plain words and then each way to search stay, in ms. */
const STAY = [3600, 2800, 4400, 3600, 3400];
/** How long the plain words stay the first time. */
const FIRST = 1500;
/** How often all of it plays before the field keeps to its plain words. */
const ROUNDS = 2;
const TYPING = 95;
/** How long a colour stands as a word before it turns into its tag, in ms. */
const TAGGED = 380;
const ORANGE = "#F97316";

/** The characters as a reader counts them, so a letter never shows without its marks. */
const letters = (word: string) =>
  typeof Intl.Segmenter === "function" ? Array.from(new Intl.Segmenter().segment(word), (s) => s.segment) : Array.from(word);

/** What is typed of a word so far, and whether that is all of it. `on`: the typing has begun. */
function useTyped(word: string, on = true) {
  const [all] = useState(() => letters(word));
  const [n, setN] = useState(1);
  const done = n >= all.length;
  useEffect(() => {
    if (!on || done) return;
    const timer = setTimeout(() => setN(n + 1), TYPING);
    return () => clearTimeout(timer);
  }, [on, n, done]);
  return { text: on ? all.slice(0, n).join("") : "", done: on && done };
}

/** A word typed letter by letter, then the icons it finds. */
function Typed({ word, icons }: { word: string; icons: (typeof CloudIcon)[] }) {
  const { text, done } = useTyped(word);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="truncate">{text}</span>
      {done && icons.map((Icon, i) => <Icon key={i} className="swap-in size-5 shrink-0 text-muted-foreground" style={{ animationDelay: `${180 + i * 90}ms` }} />)}
    </span>
  );
}

/** A colour typed, which becomes its tag as it does in the field (color-tag.tsx), then a word, and the icon they find in that colour. */
function TypedColor({ color, word }: { color: string; word: string }) {
  const [tagged, setTagged] = useState(false);
  const name = useTyped(color), thing = useTyped(word, tagged);
  useEffect(() => {
    if (!name.done) return;
    const timer = setTimeout(() => setTagged(true), TAGGED);
    return () => clearTimeout(timer);
  }, [name.done]);
  if (!tagged) return <span className="truncate">{name.text}</span>;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span className="color-tag flex h-6 shrink-0 items-center gap-1.5 rounded-sm px-2 text-caption" style={{ "--c": ORANGE } as CSSProperties}>
        <span className="size-2 rounded-pill bg-(--c)" />{color}
      </span>
      <span className="truncate">{thing.text}</span>
      {thing.done && <CloudIcon className="swap-in size-5 shrink-0" style={{ color: ORANGE, animationDelay: "180ms" }} />}
    </span>
  );
}

/** A cloud drawn by hand, which then becomes the icon it finds. */
const Doodle = () => (
  <span className="relative size-5 shrink-0 text-muted-foreground">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="doodle absolute inset-0 size-5">
      <path pathLength={1} d="M7.4 18.5C4 18.9 1.9 16 2.5 12.7 3 9.3 5.9 5.6 9.9 6.2 12.7 6.5 14.6 7.7 15.7 10 18.3 8.3 21.6 10.9 22 13.7 22.3 17 19.9 19.6 16.3 19 13 18.3 10.2 19.8 6.2 18.2" />
    </svg>
    <CloudIcon className="swap-in absolute inset-0 size-5" style={{ animationDelay: "1.5s" }} />
  </span>
);

/** `off`: the field is in use, so it keeps to its plain words. `onDraw`: opens the drawing pad. */
export type Demo = { off: boolean; onDraw: () => void };

export function SearchHint({ hint, shortHint, demo }: { hint: string; shortHint: string; demo?: Demo }) {
  const tr = useTr();
  const ref = useRef<HTMLSpanElement>(null);
  const [focused, setFocused] = useState(false);
  const [at, setAt] = useState({ turn: 0 });
  useEffect(() => {
    const field = ref.current?.closest("[data-find]");
    if (!field) return;
    const update = () => setFocused(field.contains(document.activeElement));
    const leave = () => setFocused(false);
    update();
    field.addEventListener("focusin", update);
    field.addEventListener("focusout", leave);
    return () => { field.removeEventListener("focusin", update); field.removeEventListener("focusout", leave); };
  }, []);
  const plain = !demo || demo.off || focused;
  useEffect(() => {
    if (plain) { setAt((a) => (a.turn % STAY.length ? { turn: a.turn - (a.turn % STAY.length) } : a)); return; }
    if (at.turn >= ROUNDS * STAY.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The field stays in view while the page scrolls, and moves nothing beside icons being looked through.
    const timer = setTimeout(() => setAt(({ turn }) => ({ turn: document.hidden || window.scrollY > 80 ? turn - (turn % STAY.length) : turn + 1 })), at.turn ? STAY[at.turn % STAY.length] : FIRST);
    return () => clearTimeout(timer);
  }, [plain, at]);
  const step = plain ? 0 : at.turn % STAY.length;
  return (
    <span ref={ref} className="contents">
      {step === 0 && <><span className="truncate sm:hidden">{shortHint}</span><span className="truncate max-sm:hidden">{hint}</span></>}
      {step === 1 && <Typed key="name" word={tr("cloud", "云")} icons={[CloudIcon]} />}
      {step === 2 && <TypedColor key="color" color={tr("orange", "橙色")} word={tr("cloud", "云")} />}
      {step === 3 && (
        // The button at the field's end does the same, for the keyboard and screen readers too.
        <span key="draw" onClick={demo?.onDraw} className="page-in pointer-events-auto flex min-w-0 cursor-pointer items-center gap-2.5">
          <span className="truncate">{tr("Draw to search", "手绘搜索")}</span><Doodle />
        </span>
      )}
      {step === 4 && <Typed key="meaning" word={tr("celebrate", "庆祝")} icons={[BalloonIcon, CakeIcon, GiftIcon]} />}
    </span>
  );
}
