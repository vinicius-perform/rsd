"use client";

import { flushSync } from "react-dom";

export function startSmartTransition(fn: () => void, type?: string): void {
  if (
    typeof document === "undefined" ||
    document.documentElement.hasAttribute("data-entrada-sem-vt")
  ) {
    fn();
    return;
  }

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced) {
    fn();
    return;
  }

  const doc = document as Document & {
    startViewTransition?: (
      cbOrOptions:
        | (() => void)
        | { update: () => void; types?: string[] }
    ) => unknown;
  };

  if (typeof doc.startViewTransition === "function") {
    const syncUpdate = () => {
      try {
        flushSync(fn);
      } catch {
        fn();
      }
    };
    try {
      if (type) {
        doc.startViewTransition({ update: syncUpdate, types: [type] });
      } else {
        doc.startViewTransition(syncUpdate);
      }
      return;
    } catch {
      try {
        doc.startViewTransition(syncUpdate);
        return;
      } catch {
        // Fallback síncrono
      }
    }
  }

  fn();
}
