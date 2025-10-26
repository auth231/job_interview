"use client";

import { useEffect } from "react";

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
}

export function ThemeInit() {
  useEffect(() => {
    try {
      const saved =
        typeof window !== "undefined"
          ? window.localStorage.getItem("theme")
          : null;
      const prefersDark =
        typeof window !== "undefined" && window.matchMedia
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
          : false;
      const wantDark = saved ? saved === "dark" : prefersDark;
      applyTheme(wantDark);
    } catch {
      // ignore
    }
  }, []);
  return null;
}
