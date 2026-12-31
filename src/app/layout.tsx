import type { Metadata } from "next";
import { Google_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreContext";
import { StoreHeader } from "@/components/StoreHeader";
import { StoreFooter } from "@/components/StoreFooter";

const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin"],
  weight: "variable",
  adjustFontFallback: false,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Chrome Web Store — Extensions & Themes",
  description:
    "Discover great apps, games, extensions and themes for Google Chrome. Browse curated collections, inspect privacy practices, and publish in the Developer Dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${googleSans.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#1f1f1f] selection:bg-[#c2e7ff] selection:text-[#001d35]">
        <StoreProvider>
          <StoreHeader />
          <main className="flex-1">{children}</main>
          <StoreFooter />
        </StoreProvider>
      </body>
    </html>
  );
}
