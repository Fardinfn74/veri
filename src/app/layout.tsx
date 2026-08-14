import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import Navbar from "@/components/Navbar";
import { LanguageProvider } from "@/context/LanguageContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Veri — Trust Copilot for the AI Internet",
    template: "%s | Veri",
  },
  description: "Paste anything you're about to believe, share, or post. Get a clear, sourced, jargon-free verdict in seconds — on any device. Grammarly, but for truth.",
  keywords: ["fact check", "misinformation", "media literacy", "AI trust", "UNESCO", "fake news", "claim verification"],
  authors: [{ name: "Veri Team" }],
  creator: "Veri",
  manifest: "/manifest.json",
  openGraph: {
    title: "Veri — Trust Copilot for the AI Internet",
    description: "Paste anything you're about to share. Get a clear, sourced verdict in seconds.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Veri — Trust Copilot for the AI Internet",
    description: "Paste anything you're about to share. Get a clear, sourced verdict in seconds.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Veri",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#8b5cf6",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-dark-bg text-gray-200">
        <LanguageProvider>
          <Navbar />
          <main className="flex-grow" id="main-content" role="main">
            {children}
          </main>
          <footer className="border-t border-border-glass py-6 bg-black/40" role="contentinfo">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
                <p>© {new Date().getFullYear()} VERI. Built for the UNESCO Global Youth Hackathon 2026.</p>
                <div className="flex items-center gap-4">
                  <a href="/training" className="hover:text-gray-300 transition-colors">Training</a>
                  <a href="/trending" className="hover:text-gray-300 transition-colors">Trending</a>
                  <a href="/villains" className="hover:text-gray-300 transition-colors">Villains</a>
                  <a href="/pricing" className="hover:text-gray-300 transition-colors">Pricing</a>
                </div>
              </div>
            </div>
          </footer>
        </LanguageProvider>
        <Script
          id="sw-register"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js');
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
