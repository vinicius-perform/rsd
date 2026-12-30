import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist, Geist_Mono } from "next/font/google";
import { BRAND_PRESETS, getDefaultBrandPreset } from "@/config/brand";
import { PlatformProvider } from "@/lib/store/PlatformProvider";
import { EntradaRSD } from "@/components/entrada/EntradaRSD";
import "@/styles/tokens.css";
import "@/styles/motion.css";
import "@/styles/globals.css";

const sfProDisplay = localFont({
  src: [
    {
      path: "../fonts/sf-pro-display/sfprodisplayregular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/sf-pro-display/sfprodisplaymedium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/sf-pro-display/sfprodisplaybold.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../fonts/sf-pro-display/sfprodisplayultralightitalic.otf",
      weight: "100",
      style: "italic",
    },
    {
      path: "../fonts/sf-pro-display/sfprodisplaythinitalic.otf",
      weight: "200",
      style: "italic",
    },
    {
      path: "../fonts/sf-pro-display/sfprodisplaylightitalic.otf",
      weight: "300",
      style: "italic",
    },
    {
      path: "../fonts/sf-pro-display/sfprodisplaysemibolditalic.otf",
      weight: "600",
      style: "italic",
    },
    {
      path: "../fonts/sf-pro-display/sfprodisplayheavyitalic.otf",
      weight: "800",
      style: "italic",
    },
    {
      path: "../fonts/sf-pro-display/sfprodisplayblackitalic.otf",
      weight: "900",
      style: "italic",
    },
  ],
  variable: "--font-sf-pro",
  display: "swap",
});

const geistSans = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const activeBrand = BRAND_PRESETS[getDefaultBrandPreset()];

export const metadata: Metadata = {
  title: `${activeBrand.name} — Do zero ao primeiro cliente de IA`,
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
      className={`${sfProDisplay.variable} ${geistSans.variable} ${geistMono.variable}`}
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
