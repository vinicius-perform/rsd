import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { BRAND_PRESETS, getDefaultBrandPreset } from "@/config/brand";
import { PlatformProvider } from "@/lib/store/PlatformProvider";
import { EntradaRSD } from "@/components/entrada/EntradaRSD";
import "@/styles/tokens.css";
import "@/styles/motion.css";
import "@/styles/globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
});

const activeBrand = BRAND_PRESETS[getDefaultBrandPreset()];

export const metadata: Metadata = {
  title: activeBrand.name,
  description: activeBrand.tagline,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      data-tema="claro"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <PlatformProvider>
          <EntradaRSD>{children}</EntradaRSD>
        </PlatformProvider>
      </body>
    </html>
  );
}
