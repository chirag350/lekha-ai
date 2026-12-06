import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Devanagari, Noto_Sans_Kannada } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/MotionProvider";
import { PwaClient } from "@/components/PwaClient";
import "./globals.css";

// Geist for Latin and numerals; Noto Sans for Devanagari and Kannada (the same scripts the PDFs use); Geist Mono for IDs.
const latin = Geist({ subsets: ["latin", "latin-ext"], variable: "--f-latin", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: "variable", variable: "--f-deva", display: "swap" });
const kann = Noto_Sans_Kannada({ subsets: ["kannada"], weight: "variable", variable: "--f-kann", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    title: t("title"), description: t("description"),
    metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
    applicationName: "Lekha.ai",
    openGraph: { title: t("title"), description: t("description"), type: "website", siteName: "Lekha.ai", locale: "en_IN" },
    twitter: { card: "summary_large_image", title: t("title"), description: t("description") },
    appleWebApp: { capable: true, title: "Lekha", statusBarStyle: "default" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = { themeColor: "#111512", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} suppressHydrationWarning className={`${latin.variable} ${mono.variable} ${deva.variable} ${kann.variable}`} data-lang={locale}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <NextIntlClientProvider><MotionProvider>{children}</MotionProvider></NextIntlClientProvider>
        <PwaClient />
        <Toaster position="top-center" toastOptions={{ className: "lk-toast" }} />
      </body>
    </html>
  );
}
