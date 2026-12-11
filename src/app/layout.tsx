import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { FeedbackButton } from "@/components/feedback/feedback-button";
import { PageViewTracker } from "@/components/page-view-tracker";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Termius · Know the queue before you go",
    template: "%s · Termius",
  },
  description:
    "See the live queue and free time slots at Public Services Centres in Tashkent before you go.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F5F8" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1220" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: next-themes sets the theme class on <html> before React hydrates.
    <html lang="en" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <Providers>
          <SiteHeader />
          <main className="flex flex-1 flex-col">{children}</main>
          <SiteFooter />
          <Toaster position="top-center" richColors />
          {/* usePathname needs Suspense on routes with dynamic params */}
          <Suspense fallback={null}>
            <PageViewTracker />
          </Suspense>
          <Suspense fallback={null}>
            <FeedbackButton />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
