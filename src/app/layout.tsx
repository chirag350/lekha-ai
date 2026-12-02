import type { Metadata, Viewport } from "next";
import { Anek_Latin, Anek_Devanagari, Anek_Kannada } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/MotionProvider";
import "./globals.css";

const latin = Anek_Latin({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--f-latin", display: "swap" });
const deva = Anek_Devanagari({ subsets: ["devanagari"], axes: ["wdth"], variable: "--f-deva", display: "swap" });
const kann = Anek_Kannada({ subsets: ["kannada"], axes: ["wdth"], variable: "--f-kann", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    title: t("title"), description: t("description"),
    metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
    openGraph: { title: t("title"), description: t("description"), type: "website" },
  };
}

export const viewport: Viewport = { themeColor: "#f6f1e6", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} suppressHydrationWarning className={`${latin.variable} ${deva.variable} ${kann.variable}`} data-lang={locale}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <NextIntlClientProvider><MotionProvider>{children}</MotionProvider></NextIntlClientProvider>
        <Toaster position="top-center" toastOptions={{ className: "lk-toast" }} />
      </body>
    </html>
  );
}
