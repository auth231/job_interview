"use client";

import type React from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppState } from "@/components/state/app-state";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { ThemeToggle } from "@/components/theme/theme-toggle";

function capitalize(name: string) {
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
}
function firstNameFromEmail(email: string) {
  const local = email.split("@")[0] || "";
  const first = local.split(/[.\-_]/)[0] || local;
  return capitalize(first);
}

export default function LoginPage() {
  const router = useRouter();
  const {
    currentUser,
    signInWithGoogle,
    signUpWithPassword,
    signInWithPassword,
  } = useAppState();
  const [loading, setLoading] = useState(false);

  // Auto-redirect if already logged in
  useEffect(() => {
    if (currentUser) {
      router.replace("/dashboard");
    }
  }, [currentUser, router]);

  async function handleGoogle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("googleEmail") || "").trim();
    if (!email || !email.includes("@")) return;
    setLoading(true);
    try {
      await signInWithGoogle({ email, name: firstNameFromEmail(email) });
      router.replace("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "").trim();
    if (!name || !email || !password) return;
    setLoading(true);
    try {
      await signUpWithPassword({ name, email, password });
      router.replace("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "").trim();
    if (!email || !password) return;
    setLoading(true);
    try {
      const ok = await signInWithPassword({ email, password });
      if (ok) router.replace("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-dvh grid items-center md:grid-cols-2">
      {/* Hero side */}
      <section className="hidden md:block h-full bg-secondary">
        <div className="h-full flex items-center justify-center p-8">
          <div className="max-w-md space-y-4">
            <h1 className="text-3xl font-semibold text-pretty">
              Find work or hire talent—faster with{" "}
              <span className="text-primary">WorkMate</span>.
            </h1>
            <p className="text-muted-foreground">
              Join with Google or email. Post jobs as a provider or take and
              complete jobs as a student.
            </p>
            <img
              src="/illustration-for-job-matching.jpg"
              alt="Job matching illustration"
              className="rounded-lg border"
            />
          </div>
        </div>
      </section>

      {/* Auth card */}
      <section className="p-4 flex items-center justify-center">
        <Card className="w-full max-w-md border-t-4 border-primary shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-balance">Welcome to WorkMate</CardTitle>
            <ThemeToggle size="sm" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Tabs defaultValue="google" className="w-full">
              <TabsList className="grid grid-cols-3">
                <TabsTrigger value="google">Google</TabsTrigger>
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="google" className="mt-4">
                <form onSubmit={handleGoogle} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="googleEmail">Gmail address</Label>
                    <Input
                      id="googleEmail"
                      name="googleEmail"
                      type="email"
                      placeholder="you@gmail.com"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Signing in..." : "Continue with Google"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signin" className="mt-4">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@email.com"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Your password"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-4">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Your name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email2">Email</Label>
                    <Input
                      id="email2"
                      name="email"
                      type="email"
                      placeholder="you@email.com"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password2">Password</Label>
                    <Input
                      id="password2"
                      name="password"
                      type="password"
                      placeholder="Create a strong password"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Creating account..." : "Create account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
