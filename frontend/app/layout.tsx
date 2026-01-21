import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Quiz Builder",
  description: "Build custom quizzes with multiple question types.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="min-h-screen">
          {/* Background */}
          <div className="pointer-events-none fixed inset-0 -z-10">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.12),transparent_60%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(168,85,247,0.10),transparent_55%)]" />
          </div>

          {/* Top Navbar */}
          <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/70 backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/60">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
              {/* Brand (NOT clickable) */}
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white dark:bg-white dark:text-black">
                  QB
                </div>
                <div className="leading-tight">
                  <div className="font-semibold">Quiz Builder</div>
                  <div className="text-xs text-slate-500 dark:text-zinc-400">
                    Full-Stack assessment
                  </div>
                </div>
              </div>

              {/* Single, logical navigation */}
              <nav className="flex items-center gap-2">
                <Link
                  href="/quizzes"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
                >
                  Quizzes
                </Link>

                <Link
                  href="/create"
                  className="rounded-lg bg-black px-3 py-2 text-sm font-semibold text-white hover:opacity-90 dark:bg-white dark:text-black"
                >
                  + Create
                </Link>
              </nav>
            </div>
          </header>

          {/* Main content */}
          <main className="mx-auto max-w-6xl px-4 py-8">
            <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/40">
              {children}
            </div>
          </main>

          {/* Footer */}
          <footer className="pb-10">
            <div className="mx-auto max-w-6xl px-4 text-center text-xs text-slate-500 dark:text-zinc-500">
              Built with Next.js + Express + Prisma (SQLite)
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}