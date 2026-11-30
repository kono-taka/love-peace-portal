import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans_JP, IBM_Plex_Mono } from "next/font/google";
import { dirOf, isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import "../tokens.css";
import "../globals.css";

const sans = IBM_Plex_Sans_JP({ weight: ["500", "700"], subsets: ["latin"], variable: "--font-plex-sans", display: "swap" });
const mono = IBM_Plex_Mono({ weight: ["500", "700"], subsets: ["latin"], variable: "--font-plex-mono", display: "swap" });

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const description = isLocale(locale) ? getDictionary(locale).catch : getDictionary("ja").catch;
  return {
    metadataBase: new URL("https://lovepeace.hinoharahiro.com"),
    title: "LOVE & PEACE PORTAL",
    description,
    openGraph: { title: "LOVE & PEACE PORTAL", description, siteName: "LOVE & PEACE PORTAL", type: "website", locale, url: `/${locale}` },
    twitter: { card: "summary", title: "LOVE & PEACE PORTAL", description },
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} dir={dirOf(locale)} className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
