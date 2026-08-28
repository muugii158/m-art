import { Link } from "@/i18n/navigation";
import { PlaceholderArt } from "@/lib/placeholder-art";
import {
  caption,
  imageUrl,
  money,
  pick,
  type Artwork,
  type Locale,
} from "@/lib/content";

export function ArtworkCard({
  artwork,
  locale,
  height = "h-[420px]",
  seed = 0,
}: {
  artwork: Artwork;
  locale: Locale;
  height?: string;
  seed?: number;
}) {
  const src = imageUrl(artwork.image?.storage_path);
  const title = pick(locale, artwork.title_en, artwork.title_mn);
  const artist = artwork.artist
    ? pick(locale, artwork.artist.name_en, artwork.artist.name_mn)
    : "";

  return (
    <Link href={`/artworks/${artwork.slug}`} className="tile block">
      <div className={`frame ${height}`}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={title}
            className="h-full w-full object-cover"
            style={{ objectPosition: artwork.image?.focal_point ?? "50% 50%" }}
          />
        ) : (
          <PlaceholderArt seed={artwork.slug || seed} />
        )}
      </div>

      <div className="tile-meta">
        <h3 className="tile-title mt-4 font-display text-xl leading-snug">
          {title}
        </h3>
        {artist && (
          <p className="mt-1.5 text-[12.5px] tracking-wide text-muted">
            {artist}
          </p>
        )}
        <p className="mt-2 text-[11.5px] text-dim">{caption(artwork, locale)}</p>
        {artwork.availability === "sold" ? (
          <p className="mt-2.5 text-sm tracking-wide text-dim">
            {locale === "mn" ? "Зарагдсан" : "Sold"}
          </p>
        ) : (
          <p className="mt-2.5 text-sm tracking-wide text-gold-soft">
            {money(artwork.price_usd)}
          </p>
        )}
      </div>
    </Link>
  );
}

/** Shown while the gallery has no artworks yet, so the grid still reads. */
export function ArtworkCardSkeleton({
  seed,
  height = "h-[420px]",
  locale,
}: {
  seed: number;
  height?: string;
  locale: Locale;
}) {
  return (
    <div className="tile">
      <div className={`frame ${height}`}>
        <PlaceholderArt seed={seed} />
      </div>
      <div className="tile-meta">
        <h3 className="mt-4 font-display text-xl text-dim">
          {locale === "mn" ? "Удахгүй" : "Coming soon"}
        </h3>
        <p className="mt-1.5 text-[12.5px] text-dim">
          {locale === "mn"
            ? "Энэ байранд бодит бүтээл орно"
            : "A real work will sit here"}
        </p>
      </div>
    </div>
  );
}
