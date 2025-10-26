import type React from "react";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { AppStateProvider } from "@/components/state/app-state";
import { Suspense } from "react";
import { ThemeInit } from "@/components/theme/theme-init";

export const metadata: Metadata = {
  title: "v0 App",
  description: "Created with v0",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}
    >
      <body className={`font-sans`}>
        <Suspense fallback={<div>Loading...</div>}>
          <ThemeInit />
          <AppStateProvider>{children}</AppStateProvider>
        </Suspense>
        <Analytics />
      </body>
    </html>
  );
}
