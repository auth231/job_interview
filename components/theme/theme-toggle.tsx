"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

function isDarkNow() {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
}
function setDark(dark: boolean) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // ignore write failures
  }
}

export function ThemeToggle({
  size = "sm" as const,
}: {
  size?: "sm" | "default" | "lg";
}) {
  const [dark, setDarkState] = useState(false);

  useEffect(() => {
    // sync with current theme
    const current = isDarkNow();
    setDarkState(current);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    setDarkState(next);
  }

  return (
    <Button
      variant="outline"
      size={size}
      onClick={toggle}
      aria-pressed={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {dark ? "Light" : "Dark"}
    </Button>
  );
}
