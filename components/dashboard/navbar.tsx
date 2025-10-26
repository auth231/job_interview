"use client";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/components/state/app-state";
import { ThemeToggle } from "../theme/theme-toggle";

export default function Navbar() {
  const { currentUser, signOut } = useAppState();
  const firstName = currentUser?.name?.split(" ")?.[0] || "User";
  return (
    <header className="w-full border-b bg-card/80 backdrop-blur">
      <div className="container mx-auto flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div
            aria-hidden
            className="h-8 w-8 rounded-md bg-primary text-primary-foreground grid place-items-center font-semibold"
          >
            W
          </div>
          <span className="font-semibold tracking-tight">WorkMate</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Hi, {firstName}</span>
          <ThemeToggle />
          <Button size="sm" variant="outline" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
