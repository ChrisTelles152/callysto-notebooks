import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AuthButtons from "@/components/AuthButtons";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Callysto",
    template: "%s · Callysto",
  },
  description: "An open platform for publishing, reviewing, and collaborating on Jupyter notebooks.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:border-zinc-800 dark:bg-zinc-950/95">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
            <div className="flex items-center gap-8">
              <a href="/" className="flex items-center gap-2 font-semibold tracking-tight text-xl">
                <span className="inline-block h-6 w-6 rounded-full bg-black dark:bg-white" aria-hidden />
                <span>Callysto</span>
              </a>
              <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400 md:flex">
                <a href="/explore" className="hover:text-zinc-900 dark:hover:text-zinc-200">Explore</a>
                <a href="/topics" className="hover:text-zinc-900 dark:hover:text-zinc-200">Topics</a>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <a
                href="/submit"
                className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
              >
                Submit
              </a>
              {/* Auth buttons — static for Phase 0 scaffold */}
              <AuthButtons />
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-zinc-200 py-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
          <div className="mx-auto max-w-6xl px-6">
            Callysto — reproducible science, together. ·{' '}
            <a href="https://github.com/Chris-Side-Projects/callysto-notebooks" className="hover:underline">GitHub</a> ·{' '}
            <a href="/INTENT.md" className="hover:underline">About</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
