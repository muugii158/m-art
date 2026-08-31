import { setRequestLocale } from "next-intl/server";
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
import { getArtworks, getCategories, getSections } from "@/lib/content";
import { DEFAULT_HOME_SECTIONS } from "@/lib/default-sections";
import type { Locale } from "@/lib/content";

// Revalidate hourly; publishing from the admin panel also revalidates.
export const revalidate = 3600;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = raw as Locale;

  const [dbSections, categories, artworks] = await Promise.all([
    getSections("home"),
    getCategories(8),
    getArtworks({ limit: 8 }),
  ]);

  const sections = dbSections.length ? dbSections : DEFAULT_HOME_SECTIONS;

  // Section numbers are assigned in reading order, skipping the ones
  // that carry no heading of their own.
  let counter = 1;
  const nextIndex = () => String(counter++).padStart(2, "0");

  return (
    <>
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
    </>
  );
}
