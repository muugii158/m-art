import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ThemeToggle } from "./theme-toggle";
import { LocaleSwitch } from "./locale-switch";
import { Fret } from "./fret";

function Logomark() {
  return (
    <svg
      viewBox="0 0 32 32"
      width="30"
      height="30"
      fill="none"
      stroke="var(--gold)"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="M11 4v9H4m0 6h9v9m6 0v-9h9m0-6h-9V4" />
      <rect x="11" y="11" width="10" height="10" />
    </svg>
  );
}

export function SiteHeader() {
  const t = useTranslations();

  const nav = [
    { href: "/artworks", label: t("nav.artworks") },
    { href: "/artists", label: t("nav.artists") },
    { href: "/collections", label: t("nav.collections") },
    { href: "/journal", label: t("nav.journal") },
    { href: "/about", label: t("nav.about") },
  ];

  return (
    <>
      <div className="border-b border-line bg-bg2">
        <div className="wrap flex h-[38px] items-center justify-between text-[10.5px] uppercase tracking-[0.2em] text-muted">
          <span className="hidden sm:inline">{t("topbar.notice")}</span>
          <div className="ml-auto flex items-center gap-4">
            <LocaleSwitch />
            <ThemeToggle />
          </div>
        </div>
      </div>

      <header className="wrap flex h-[92px] items-center justify-between">
        <Link href="/" className="flex items-center gap-4">
          <Logomark />
          <span>
            <span className="block font-display text-[27px] leading-none tracking-[0.3em]">
              {t("brand.name")}
            </span>
            <span className="mt-1 block text-[8.5px] tracking-[0.34em] text-muted">
              {t("brand.tagline")}
            </span>
          </span>
        </Link>

        <nav className="hidden gap-9 text-xs uppercase tracking-[0.2em] lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="border-b border-transparent pb-1 hover:border-gold hover:text-gold-soft"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <Fret />
    </>
  );
}
