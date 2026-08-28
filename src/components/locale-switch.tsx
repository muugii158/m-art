"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { useParams } from "next/navigation";

const LABELS: Record<Locale, string> = { en: "EN", mn: "MN" };

export function LocaleSwitch() {
  const active = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  function go(next: Locale) {
    if (next === active) return;
    // Keep the visitor on the same page, in the other language.
    router.replace(
      // @ts-expect-error — params are carried through unchanged.
      { pathname, params },
      { locale: next },
    );
  }

  return (
    <span className="flex items-center gap-3">
      {routing.locales.map((locale) => (
        <button
          key={locale}
          type="button"
          onClick={() => go(locale)}
          className={locale === active ? "text-ink" : "text-muted"}
        >
          {LABELS[locale]}
        </button>
      ))}
    </span>
  );
}
