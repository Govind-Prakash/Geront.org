import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/Header";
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
  title: {
    default: "Geront — The aging research intelligence layer",
    template: "%s · Geront",
  },
  description:
    "A map of every researcher, lab, institute, paper, grant, trial, and conference in the aging field — with an LLM that answers questions by citing the field's own literature.",
  manifest: "/manifest.webmanifest",
  metadataBase: new URL("https://geront.org"),
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-zinc-900 dark:bg-black dark:text-zinc-100">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-zinc-200 dark:border-zinc-800 mt-24">
          <div className="mx-auto max-w-7xl px-6 py-8 text-sm text-zinc-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <span>© 2026 Geront</span>
            <span>The aging research intelligence layer</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
