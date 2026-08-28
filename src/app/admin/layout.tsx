import type { Metadata } from "next";
import { ThemeScript } from "@/components/theme-script";

import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/cyrillic-300.css";
import "@fontsource/cormorant-garamond/cyrillic-400.css";
import "@fontsource-variable/manrope";
import "../globals.css";

export const metadata: Metadata = {
  title: "M-ART Admin",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
