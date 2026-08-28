import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Fret } from "./fret";

const COLUMNS = [
  {
    heading: { en: "Discover", mn: "Судлах" },
    links: [
      { href: "/artworks", en: "All artworks", mn: "Бүх бүтээл" },
      { href: "/artists", en: "Artists", mn: "Артистууд" },
      { href: "/collections", en: "Collections", mn: "Цуглуулга" },
      { href: "/artworks", en: "New this week", mn: "Шинэ бүтээл" },
    ],
  },
  {
    heading: { en: "For collectors", mn: "Худалдан авагчид" },
    links: [
      { href: "/about", en: "How it works", mn: "Хэрхэн ажилладаг вэ" },
      { href: "/about", en: "Shipping & customs", mn: "Хүргэлт, гааль" },
      { href: "/about", en: "Returns", mn: "Буцаалт" },
      { href: "/about", en: "Authenticity", mn: "Жинхэнэ эсэх" },
    ],
  },
  {
    heading: { en: "For artists", mn: "Артистуудад" },
    links: [
      { href: "/about", en: "Sell with us", mn: "Бидэнтэй хамт зарах" },
      { href: "/about", en: "10% commission", mn: "10% шимтгэл" },
      { href: "/about", en: "Guidelines", mn: "Заавар" },
    ],
  },
];

export async function SiteFooter({ locale }: { locale: "en" | "mn" }) {
  const t = await getTranslations();

  return (
    <>
      <Fret />
      <footer className="border-t border-line bg-bg2">
        <div className="wrap grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <div className="font-display text-2xl tracking-[0.3em]">
              {t("brand.name")}
            </div>
            <p className="mt-5 max-w-[280px] text-[12.5px] leading-relaxed text-dim">
              {locale === "mn"
                ? "Монголын өнөө үеийн болон уламжлалт урлагийн онлайн галерей — Улаанбаатараас дэлхийн цуглуулагчид хүртэл."
                : "An online gallery for contemporary and traditional art from Mongolia — shipping from Ulaanbaatar to collectors worldwide."}
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.heading.en}>
              <div className="label mb-5">
                {locale === "mn" ? col.heading.mn : col.heading.en}
              </div>
              {col.links.map((link) => (
                <div key={link.en} className="mb-3">
                  <Link
                    href={link.href}
                    className="text-[13px] text-muted hover:text-gold-soft"
                  >
                    {locale === "mn" ? link.mn : link.en}
                  </Link>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="border-t border-line">
          <div className="wrap flex h-[62px] flex-wrap items-center justify-between text-[11px] tracking-[0.14em] text-dim">
            <span>© 2026 M-ART · m-art.mn · Ulaanbaatar, Mongolia</span>
          </div>
        </div>
      </footer>
    </>
  );
}
