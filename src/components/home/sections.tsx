import { Link } from "@/i18n/navigation";
import { ArtworkCard, ArtworkCardSkeleton } from "@/components/artwork-card";
import { PlaceholderArt, PlaceholderPortrait } from "@/lib/placeholder-art";
import { DEFAULT_CATEGORIES } from "@/lib/default-sections";
import {
  field,
  type Artwork,
  type Category,
  type Locale,
  type PageSection,
} from "@/lib/content";

const Arrow = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden
  >
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

function SectionHead({
  index,
  eyebrow,
  title,
  href,
  more,
}: {
  index: string;
  eyebrow?: string;
  title: string;
  href?: string;
  more?: string;
}) {
  return (
    <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
      <div>
        <div className="flex items-center gap-4">
          <span className="index">{index}</span>
          <span className="h-px w-12 bg-line" />
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        </div>
        <h2 className="mt-5 text-4xl sm:text-5xl">{title}</h2>
      </div>
      {href && more && (
        <Link href={href} className="link-quiet">
          {more} <Arrow />
        </Link>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function Hero({
  section,
  locale,
}: {
  section: PageSection;
  locale: Locale;
}) {
  const c = section.content;
  return (
    <section className="wrap grid items-center gap-16 py-20 lg:grid-cols-[0.92fr_1.08fr] lg:py-28">
      <div className="rise rise-1">
        <p className="eyebrow">{field(c, "eyebrow", locale)}</p>
        <h1 className="mt-7 text-[clamp(2.75rem,6.5vw,5.25rem)] tracking-[-0.015em]">
          {field(c, "heading", locale)}
        </h1>
        <p className="mt-8 max-w-[460px] text-[17px] leading-[1.75] text-muted">
          {field(c, "body", locale)}
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href={(c.primary_cta_href as string) || "/artworks"}
            className="btn"
          >
            {field(c, "primary_cta", locale)}
          </Link>
          <Link
            href={(c.secondary_cta_href as string) || "/artists"}
            className="btn-ghost"
          >
            {field(c, "secondary_cta", locale)}
          </Link>
        </div>
      </div>

      <div className="rise rise-2">
        <div className="frame h-[440px] lg:h-[600px]">
          <PlaceholderArt seed={0} />
        </div>
        <div className="mt-5 flex items-baseline justify-between gap-6">
          <p className="text-[12.5px] text-dim">
            {locale === "mn"
              ? "Бодит бүтээлийн зураг энд орно"
              : "Real artwork photography sits here"}
          </p>
          <span className="index">01</span>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function CategoryStrip({
  section,
  locale,
  categories,
}: {
  section: PageSection;
  locale: Locale;
  categories: Category[];
}) {
  const list = categories.length
    ? categories.map((c) => ({
        slug: c.slug,
        label: locale === "mn" ? c.name_mn : c.name_en,
      }))
    : DEFAULT_CATEGORIES.map((c) => ({
        slug: c.slug,
        label: locale === "mn" ? c.name_mn : c.name_en,
      }));

  return (
    <section className="border-y border-line bg-bg2">
      <div className="wrap flex flex-wrap items-center gap-3 py-7">
        <span className="label mr-4">
          {field(section.content, "title", locale)}
        </span>
        {list.map((c, i) => (
          <Link
            key={c.slug}
            href={`/artworks?category=${c.slug}`}
            className={`pill hover:border-gold ${i === 0 ? "pill-on" : ""}`}
          >
            {c.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function ArtworkGrid({
  section,
  locale,
  artworks,
  index,
}: {
  section: PageSection;
  locale: Locale;
  artworks: Artwork[];
  index: string;
}) {
  const limit = Number(section.content.limit ?? 4);
  const filled = artworks.slice(0, limit);
  const gaps = Math.max(0, limit - filled.length);

  return (
    <section className="wrap py-24">
      <SectionHead
        index={index}
        eyebrow={field(section.content, "eyebrow", locale)}
        title={field(section.content, "title", locale)}
        href="/artworks"
        more={locale === "mn" ? "Бүгдийг үзэх" : "View all"}
      />
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {filled.map((a, i) => (
          <ArtworkCard
            key={a.id}
            artwork={a}
            locale={locale}
            height="h-[430px]"
            seed={i}
          />
        ))}
        {Array.from({ length: gaps }).map((_, i) => (
          <ArtworkCardSkeleton
            key={`gap-${i}`}
            seed={filled.length + i}
            height="h-[430px]"
            locale={locale}
          />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function ArtistFeature({
  section,
  locale,
  index,
}: {
  section: PageSection;
  locale: Locale;
  index: string;
}) {
  const c = section.content;
  const quote = field(c, "quote", locale);
  const name = field(c, "name", locale);

  return (
    <section className="border-y border-line bg-bg2">
      <div className="wrap grid items-center gap-16 py-24 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="frame h-[420px] lg:h-[480px]">
          <PlaceholderPortrait />
        </div>
        <div>
          <div className="flex items-center gap-4">
            <span className="index">{index}</span>
            <span className="h-px w-12 bg-line" />
            <span className="eyebrow">{field(c, "eyebrow", locale)}</span>
          </div>
          {quote && (
            <blockquote className="mt-8 font-display text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.35] italic">
              “{quote}”
            </blockquote>
          )}
          <p className="mt-9 text-[15px] tracking-[0.16em]">
            {name ||
              (locale === "mn"
                ? "АРТИСТ СОНГОГДООГҮЙ БАЙНА"
                : "NO ARTIST SELECTED YET")}
          </p>
          <p className="mt-2 text-[12.5px] text-dim">
            {locale === "mn"
              ? "Админ хэсгээс сарын артистаа сонгоно"
              : "Choose the artist of the month in the admin panel"}
          </p>
          <div className="mt-9">
            <Link href="/artists" className="btn-ghost">
              {locale === "mn" ? "Артистууд" : "All artists"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function CollectionGrid({
  section,
  locale,
  index,
}: {
  section: PageSection;
  locale: Locale;
  index: string;
}) {
  const items = [
    { seed: 5, en: "Felt & Fibre", mn: "Эсгий, ширхэг" },
    { seed: 4, en: "The Gobi at Night", mn: "Шөнийн Говь" },
    { seed: 3, en: "Ink and Silence", mn: "Бэх ба чимээгүй байдал" },
  ];

  return (
    <section className="wrap py-24">
      <SectionHead
        index={index}
        eyebrow={field(section.content, "eyebrow", locale)}
        title={field(section.content, "title", locale)}
      />
      <div className="grid gap-8 md:grid-cols-3">
        {items.map((item) => (
          <div key={item.en} className="tile">
            <div className="frame h-[360px]">
              <PlaceholderArt seed={item.seed} />
              <div className="absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/85 to-transparent p-7">
                <h3 className="font-display text-2xl text-[#F2ECE1]">
                  {locale === "mn" ? item.mn : item.en}
                </h3>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

const TRUST_ICONS: Record<string, React.ReactNode> = {
  commission: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
      <path d="M2.5 10h19" />
    </svg>
  ),
  authenticity: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <circle cx="12" cy="9" r="5.5" />
      <path d="M8.5 13.5 7 22l5-2.4L17 22l-1.5-8.5" />
    </svg>
  ),
  shipping: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <path d="M3 8h11v9H3zM14 11h4l3 3v3h-7z" />
      <circle cx="7" cy="19" r="1.6" />
      <circle cx="17" cy="19" r="1.6" />
    </svg>
  ),
  returns: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <path d="M3 12a9 9 0 1 1 3 6.7" />
      <path d="M3 6v6h6" />
    </svg>
  ),
};

type TrustItem = {
  key: string;
  title_en: string;
  title_mn: string;
  body_en: string;
  body_mn: string;
};

export function TrustBand({
  section,
  locale,
}: {
  section: PageSection;
  locale: Locale;
}) {
  const items = (section.content.items as TrustItem[]) ?? [];

  return (
    <section className="border-y border-line bg-bg2">
      <div className="wrap grid gap-11 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.key}>
            <div className="text-gold">{TRUST_ICONS[item.key]}</div>
            <h3 className="mt-4 text-[13.5px] tracking-[0.08em]">
              {locale === "mn" ? item.title_mn : item.title_en}
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-dim">
              {locale === "mn" ? item.body_mn : item.body_en}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

/** A free heading-and-paragraph block the admin can add anywhere. */
export function TextBlock({
  section,
  locale,
  index,
}: {
  section: PageSection;
  locale: Locale;
  index: string;
}) {
  const c = section.content;
  const centred = c.align === "center";
  const eyebrow = field(c, "eyebrow", locale);
  const heading = field(c, "heading", locale);
  const body = field(c, "body", locale);

  return (
    <section className={`wrap py-20 ${centred ? "text-center" : ""}`}>
      {!centred && (
        <div className="mb-6 flex items-center gap-4">
          <span className="index">{index}</span>
          <span className="h-px w-12 bg-line" />
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        </div>
      )}
      {centred && eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {heading && (
        <h2 className={`text-4xl sm:text-5xl ${centred ? "mt-5" : ""}`}>
          {heading}
        </h2>
      )}
      {body && (
        <p
          className={`mt-6 max-w-[680px] text-[15.5px] leading-[1.8] text-muted ${
            centred ? "mx-auto" : ""
          }`}
        >
          {body}
        </p>
      )}
    </section>
  );
}

export function Newsletter({
  section,
  locale,
}: {
  section: PageSection;
  locale: Locale;
}) {
  const c = section.content;
  return (
    <section className="wrap py-24 text-center">
      <p className="eyebrow">{field(c, "eyebrow", locale)}</p>
      <h2 className="mt-5 text-4xl sm:text-5xl">{field(c, "title", locale)}</h2>
      <p className="mx-auto mt-5 max-w-[520px] text-sm leading-relaxed text-muted">
        {field(c, "body", locale)}
      </p>
      <form className="mx-auto mt-9 flex max-w-[520px] flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          placeholder="your@email.com"
          aria-label="Email"
          className="h-[52px] flex-grow border border-line bg-bg2 px-4 text-sm text-ink outline-none placeholder:text-dim focus:border-gold"
        />
        <button type="submit" className="btn">
          {locale === "mn" ? "Бүртгүүлэх" : "Subscribe"}
        </button>
      </form>
    </section>
  );
}
