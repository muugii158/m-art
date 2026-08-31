import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { getArtworks, getCategories, getSections } from "@/lib/content";
import { DEFAULT_HOME_SECTIONS } from "@/lib/default-sections";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  ArtistFeature,
  ArtworkGrid,
  CategoryStrip,
  CollectionGrid,
  Hero,
  Newsletter,
  TextBlock,
  TrustBand,
} from "@/components/home/sections";
import type { Locale, PageSection } from "@/lib/content";

export const dynamic = "force-dynamic";

/**
 * The live preview shown inside the Site editor.
 *
 * Unlike the public page, this one renders draft_content on top of the
 * published content, so an admin sees the edit they just saved before
 * anyone else does. It sits under /admin, so it is never indexed and
 * never reachable by a visitor.
 */
export default async function SitePreview({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await requireAdmin();

  const { locale: raw } = await params;
  if (raw !== "en" && raw !== "mn") notFound();
  const locale = raw as Locale;

  setRequestLocale(locale);
  const messages = (await import(`../../../../../../messages/${locale}.json`))
    .default;

  const [dbSections, categories, artworks] = await Promise.all([
    getSections("home", { drafts: true }),
    getCategories(8),
    getArtworks({ limit: 8 }),
  ]);

  const sections: PageSection[] = (
    dbSections.length ? dbSections : DEFAULT_HOME_SECTIONS
  )
    .filter((s) => s.is_visible)
    .map((s) => ({
      ...s,
      content: { ...s.content, ...(s.draft_content ?? {}) },
    }));

  let counter = 1;
  const nextIndex = () => String(counter++).padStart(2, "0");

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <SiteHeader />
      {sections.map((section) => {
        switch (section.section_type) {
          case "hero":
            return <Hero key={section.id} section={section} locale={locale} />;
          case "category_strip":
            return (
              <CategoryStrip
                key={section.id}
                section={section}
                locale={locale}
                categories={categories}
              />
            );
          case "artwork_grid":
            return (
              <ArtworkGrid
                key={section.id}
                section={section}
                locale={locale}
                artworks={artworks}
                index={nextIndex()}
              />
            );
          case "artist_feature":
            return (
              <ArtistFeature
                key={section.id}
                section={section}
                locale={locale}
                index={nextIndex()}
              />
            );
          case "collection_grid":
            return (
              <CollectionGrid
                key={section.id}
                section={section}
                locale={locale}
                index={nextIndex()}
              />
            );
          case "trust_band":
            return (
              <TrustBand key={section.id} section={section} locale={locale} />
            );
          case "newsletter":
            return (
              <Newsletter key={section.id} section={section} locale={locale} />
            );
          case "text_block":
            return (
              <TextBlock
                key={section.id}
                section={section}
                locale={locale}
                index={nextIndex()}
              />
            );
          default:
            return null;
        }
      })}
      <SiteFooter locale={locale} />
    </NextIntlClientProvider>
  );
}
