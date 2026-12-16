"use client";

import { useEffect, useState } from "react";
import { PREVIEW } from "./data";

/**
 * Static preview build only: the hosted page is a single screen, so links to
 * other IceStream sections show a note instead of leaving the page.
 */
export function PreviewGuard() {
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (!PREVIEW) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='/']");
      if (!a) return;
      e.preventDefault();
      const href = a.getAttribute("href") ?? "/";
      if (href === "/") window.scrollTo({ top: 0, behavior: "smooth" });
      else setNote("That section opens in the full IceStream app. This preview shows the home page.");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 2800);
    return () => window.clearTimeout(t);
  }, [note]);

  return note ? (
    <div className="egg-toast" role="status">
      {note}
    </div>
  ) : null;
}
