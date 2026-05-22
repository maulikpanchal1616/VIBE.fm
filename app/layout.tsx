import type { Metadata } from "next";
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
  title: "Vibe.fm - Decipher Your Spotify Listening Footprint",
  description: "Generate and export custom-designed sharing cards, plot temporal listening matrices, and precompute musical DNA aura gradients using real Spotify metrics.",
  openGraph: {
    title: "Vibe.fm - Decipher Your Spotify Listening Footprint",
    description: "Generate and export custom-designed sharing cards, plot temporal listening matrices, and precompute musical DNA aura gradients using real Spotify metrics.",
    url: "https://vibe.fm",
    siteName: "Vibe.fm",
    images: [
      {
        url: "https://vibe.fm/og-preview.png",
        width: 1200,
        height: 630,
        alt: "Vibe.fm Spotify Listening Statistics Preview Card",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vibe.fm - Decipher Your Spotify Listening Footprint",
    description: "Generate and export custom-designed sharing cards, plot temporal listening matrices, and precompute musical DNA aura gradients using real Spotify metrics.",
    images: ["https://vibe.fm/og-preview.png"],
  },
  metadataBase: new URL("https://vibe.fm"),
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
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>{children}</body>
    </html>
  );
}
