import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { SiteHeader } from "@/components/site-header";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Home />;
}

function Home() {
  const t = useTranslations("home");
  const s = useTranslations("setup");

  const stats = [
    ["612", t("statWorks")],
    ["40", t("statArtists")],
    ["31", t("statCountries")],
  ];

  const todo = [
    "npm install",
    "Copy .env.local.example to .env.local and paste the Supabase anon key",
    "Run db/01_schema.sql, db/02_rls.sql, db/03_seed.sql in the Supabase SQL editor",
    "npm run dev",
  ];

  return (
    <>
      <SiteHeader />

      <section className="wrap grid items-center gap-14 py-16 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1 className="mt-6 text-5xl lg:text-7xl">{t("headline")}</h1>
          <p className="mt-6 max-w-[440px] text-base leading-relaxed text-muted">
            {t("intro")}
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <span className="btn">{t("browse")}</span>
            <span className="btn-ghost">{t("meetArtists")}</span>
          </div>
          <div className="mt-12 flex gap-12">
            {stats.map(([value, label]) => (
              <div key={label}>
                <div className="font-display text-4xl text-gold-soft">
                  {value}
                </div>
                <div className="label mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          {/* Placeholder until real artwork photography is loaded. */}
          <div className="frame h-[420px] lg:h-[560px]">
            <svg
              className="h-full w-full"
              viewBox="0 0 400 500"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden
            >
              <rect width="400" height="500" fill="#2C2218" />
              <circle cx="208" cy="166" r="60" fill="#E9C263" />
              <path
                d="M0 322 118 240 214 316 302 252 400 322 400 500 0 500Z"
                fill="#1B1510"
              />
              <path
                d="M0 388 96 332 190 392 288 336 400 400 400 500 0 500Z"
                fill="#0E0B08"
              />
            </svg>
          </div>
        </div>
      </section>

      <section className="wrap border-t border-line py-16">
        <h2 className="text-3xl">{s("title")}</h2>
        <p className="mt-4 max-w-[620px] text-sm leading-relaxed text-muted">
          {s("body")}
        </p>
        <p className="label mt-10">{s("checklist")}</p>
        <ol className="mt-4 flex max-w-[620px] flex-col gap-3 text-sm text-muted">
          {todo.map((step, i) => (
            <li key={step} className="flex gap-4 border-t border-line pt-3">
              <span className="text-gold-soft">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
