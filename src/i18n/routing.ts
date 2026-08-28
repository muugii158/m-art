import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // English first: the site is aimed at international collectors.
  locales: ["en", "mn"],
  defaultLocale: "en",
  // Always show the locale in the URL — /en/... and /mn/... — so both
  // language versions are separately indexable by search engines.
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
