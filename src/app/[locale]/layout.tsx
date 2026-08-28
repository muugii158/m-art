import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { ThemeScript } from "@/components/theme-script";

// Fonts are served from our own domain, not Google. Faster for
// visitors, works in any country, and no third-party request.
// Cyrillic is included so Mongolian text renders in the same faces.
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/300-italic.css";
import "@fontsource/cormorant-garamond/cyrillic-300.css";
import "@fontsource/cormorant-garamond/cyrillic-400.css";
import "@fontsource-variable/manrope";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://m-art.mn"),
  title: {
    default: "M-ART — Mongolian Art Gallery",
    template: "%s · M-ART",
  },
  description:
    "Original paintings, sculpture and textile work by living Mongolian artists. Bought directly from the studio, shipped worldwide.",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
