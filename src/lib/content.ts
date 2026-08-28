import { createClient } from "@/lib/supabase/server";

/**
 * Reading layer for the public site.
 *
 * Every function here is written to fail soft: if Supabase is not
 * configured yet, or a query errors, the page still renders with
 * sensible defaults instead of a crash. That matters because the site
 * is deployed before the database is filled.
 */

export const hasSupabase = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

export type Locale = "en" | "mn";

export type PageSection = {
  id: string;
  section_key: string;
  section_type: string;
  sort_order: number;
  is_visible: boolean;
  content: Record<string, unknown>;
  draft_content: Record<string, unknown> | null;
};

export type Category = {
  id: string;
  slug: string;
  name_en: string;
  name_mn: string;
  description_en: string | null;
  description_mn: string | null;
  sort_order: number;
  is_active: boolean;
  artwork_count?: number;
};

export type Artwork = {
  id: string;
  slug: string;
  title_en: string;
  title_mn: string | null;
  year: number | null;
  medium_en: string | null;
  medium_mn: string | null;
  width_cm: number | null;
  height_cm: number | null;
  price_usd: number | null;
  status: string;
  availability: string;
  artist: { slug: string; name_en: string; name_mn: string } | null;
  category: { slug: string; name_en: string; name_mn: string } | null;
  image: { storage_path: string; focal_point: string } | null;
};

/** Pick the right language out of a pair of columns. */
export function pick(
  locale: Locale,
  en: string | null | undefined,
  mn: string | null | undefined,
): string {
  const value = locale === "mn" ? mn || en : en || mn;
  return value ?? "";
}

/** Pull a translated field out of a section's JSON content. */
export function field(
  content: Record<string, unknown>,
  key: string,
  locale: Locale,
): string {
  const localised = content[`${key}_${locale}`];
  if (typeof localised === "string" && localised.trim()) return localised;
  const fallback = content[`${key}_en`] ?? content[`${key}_mn`] ?? content[key];
  return typeof fallback === "string" ? fallback : "";
}

export async function getSections(
  pageSlug: string,
  { drafts = false } = {},
): Promise<PageSection[]> {
  if (!hasSupabase) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("page_sections")
      .select(
        "id, section_key, section_type, sort_order, is_visible, content, draft_content",
      )
      .eq("page_slug", pageSlug)
      .order("sort_order");

    if (error || !data) return [];
    return (drafts ? data : data.filter((s) => s.is_visible)) as PageSection[];
  } catch {
    return [];
  }
}

export async function getCategories(limit?: number): Promise<Category[]> {
  if (!hasSupabase) return [];
  try {
    const supabase = await createClient();
    let query = supabase
      .from("categories")
      .select(
        "id, slug, name_en, name_mn, description_en, description_mn, sort_order, is_active",
      )
      .eq("is_active", true)
      .order("sort_order");

    if (limit) query = query.limit(limit);

    const { data, error } = await query;
    if (error || !data) return [];
    return data as Category[];
  } catch {
    return [];
  }
}

const ARTWORK_FIELDS = `
  id, slug, title_en, title_mn, year, medium_en, medium_mn,
  width_cm, height_cm, price_usd, status, availability,
  artist:artists ( slug, name_en, name_mn ),
  category:categories ( slug, name_en, name_mn ),
  images:artwork_images ( storage_path, focal_point, is_primary, sort_order )
`;

type RawArtwork = Omit<Artwork, "artist" | "category" | "image"> & {
  artist: Artwork["artist"] | Artwork["artist"][] | null;
  category: Artwork["category"] | Artwork["category"][] | null;
  images:
    | { storage_path: string; focal_point: string; is_primary: boolean }[]
    | null;
};

function one<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function shape(row: RawArtwork): Artwork {
  const images = row.images ?? [];
  const primary = images.find((i) => i.is_primary) ?? images[0] ?? null;
  return {
    ...row,
    artist: one(row.artist),
    category: one(row.category),
    image: primary
      ? { storage_path: primary.storage_path, focal_point: primary.focal_point }
      : null,
  };
}

export async function getArtworks({
  limit = 12,
  categorySlug,
  artistSlug,
  featuredOnly = false,
}: {
  limit?: number;
  categorySlug?: string;
  artistSlug?: string;
  featuredOnly?: boolean;
} = {}): Promise<Artwork[]> {
  if (!hasSupabase) return [];
  try {
    const supabase = await createClient();
    let query = supabase
      .from("artworks")
      .select(ARTWORK_FIELDS)
      .eq("status", "live")
      .order("published_at", { ascending: false })
      .limit(limit);

    if (featuredOnly) query = query.eq("is_featured", true);
    if (categorySlug) query = query.eq("categories.slug", categorySlug);
    if (artistSlug) query = query.eq("artists.slug", artistSlug);

    const { data, error } = await query;
    if (error || !data) return [];
    return (data as unknown as RawArtwork[]).map(shape);
  } catch {
    return [];
  }
}

/** Public URL for an image stored in Supabase Storage. */
export function imageUrl(path: string | null | undefined): string | null {
  if (!path || !process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  if (path.startsWith("http")) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/artworks/${path}`;
}

/** Format a USD price the way the gallery shows it. */
export function money(usd: number | null): string {
  if (usd == null) return "";
  return `$${usd.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

/** "Oil on canvas · 120 × 90 cm" */
export function caption(
  artwork: Artwork,
  locale: Locale,
): string {
  const medium = pick(locale, artwork.medium_en, artwork.medium_mn);
  const size =
    artwork.width_cm && artwork.height_cm
      ? `${artwork.width_cm} × ${artwork.height_cm} cm`
      : "";
  return [medium, size].filter(Boolean).join(" · ");
}
