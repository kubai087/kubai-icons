"use client";
import { useLayoutEffect, useState } from "react";

/** False in the page's HTML and in React's first pass over it, then true, before that is painted. From then on the page
 *  follows React, so the rules of first-look.ts go. Call it after the hooks that read what the browser remembers. */
export function useSettled() {
  const [settled, setSettled] = useState(false);
  useLayoutEffect(() => {
    document.getElementById("first-look")?.remove();
    setSettled(true);
  }, []);
  return settled;
}
