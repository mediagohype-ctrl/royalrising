"use client";
// Fires once the preloader has lifted, so intro animations play in view.
const EVENT = "rr:ready";

export function hasSeenPreloader() {
  // Keep this document-scoped so refreshing always starts the preloader again.
  return typeof window !== "undefined" && window.__rrReady === true;
}

declare global {
  interface Window {
    __rrReady?: boolean;
  }
}

export function markReady() {
  if (window.__rrReady) return;
  window.__rrReady = true;
  window.dispatchEvent(new Event(EVENT));
}

export function onReady(cb: () => void) {
  if (window.__rrReady) {
    cb();
    return () => {};
  }
  window.addEventListener(EVENT, cb, { once: true });
  return () => window.removeEventListener(EVENT, cb);
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
