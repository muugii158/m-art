import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { PlaceholderArt } from "@/lib/placeholder-art";
import { imageUrl, money } from "@/lib/content";
import { setArtworkStatus, toggleArtworkFeatured } from "../actions";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "pending", label: "Pending review" },
  { key: "live", label: "Live" },
  { key: "draft", label: "Drafts" },
  { key: "rejected", label: "Rejected" },
  { key: "archived", label: "Archived" },
];

const CHIP: Record<string, string> = {
  pending: "border-warn text-warn",
  live: "border-ok text-ok",
  draft: "border-line text-dim",
  rejected: "border-bad text-bad",
  archived: "border-line text-dim",
};

type Row = {
  id: string;
  slug: string;
  title_en: string;
  year: number | null;
  medium_en: string | null;
  width_cm: number | null;
  height_cm: number | null;
  price_usd: number | null;
  status: string;
  is_featured: boolean;
  artists: { name_en: string } | { name_en: string }[] | null;
  categories: { name_en: string } | { name_en: string }[] | null;
  artwork_images: { storage_path: string; is_primary: boolean }[] | null;
};

function first<T>(v: T | T[] | null): T | null {
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

export default async function AdminArtworks({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireAdmin();
  const { status = "pending" } = await searchParams;
  const supabase = await createClient();

  const [{ data }, counts] = await Promise.all([
    supabase
      .from("artworks")
      .select(
        "id, slug, title_en, year, medium_en, width_cm, height_cm, price_usd, status, is_featured, artists(name_en), categories(name_en), artwork_images(storage_path, is_primary)",
      )
      .eq("status", status)
      .order("created_at", { ascending: false })
      .limit(100),
    Promise.all(
      TABS.map(async (t) => {
        const { count } = await supabase
          .from("artworks")
          .select("id", { count: "exact", head: true })
          .eq("status", t.key);
        return [t.key, count ?? 0] as const;
      }),
    ),
  ]);

  const countBy = Object.fromEntries(counts);
  const rows = (data ?? []) as unknown as Row[];

  return (
    <AdminShell user={user} active="Artworks" title="Artworks">
      <div className="p-7">
        <div className="flex flex-wrap gap-7 border-b border-line text-[12.5px] uppercase tracking-[0.14em]">
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={`/admin/artworks?status=${tab.key}`}
              className={`-mb-px border-b pb-3.5 ${
                tab.key === status
                  ? "border-gold text-gold-soft"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {tab.label}{" "}
              <span className="text-dim">{countBy[tab.key] ?? 0}</span>
            </Link>
          ))}
        </div>

        {rows.length === 0 ? (
          <p className="mt-10 text-[13.5px] text-dim">
            Nothing here. When an artist submits work it lands in{" "}
            <Link href="/admin/artworks?status=pending" className="text-gold-soft">
              Pending review
            </Link>
            .
          </p>
        ) : (
          <div className="mt-7">
            <div className="grid grid-cols-[64px_2fr_1.1fr_1fr_1fr_0.8fr_auto] gap-4 pb-3 text-[10px] uppercase tracking-[0.2em] text-dim">
              <span />
              <span>Work</span>
              <span>Artist</span>
              <span>Category</span>
              <span>Size</span>
              <span>Price</span>
              <span />
            </div>

            {rows.map((row) => {
              const src = imageUrl(
                (row.artwork_images ?? []).find((i) => i.is_primary)
                  ?.storage_path ??
                  row.artwork_images?.[0]?.storage_path,
              );
              return (
                <div
                  key={row.id}
                  className="grid grid-cols-[64px_2fr_1.1fr_1fr_1fr_0.8fr_auto] items-center gap-4 border-t border-line py-3 text-[12.5px]"
                >
                  <div className="frame h-12 w-12">
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <PlaceholderArt seed={row.slug} />
                    )}
                  </div>

                  <div>
                    <div>{row.title_en}</div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className={`chip border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] ${CHIP[row.status]}`}>
                        {row.status}
                      </span>
                      {row.is_featured && (
                        <span className="border border-gold px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-gold-soft">
                          featured
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="text-muted">
                    {first(row.artists)?.name_en ?? "—"}
                  </span>
                  <span className="text-muted">
                    {first(row.categories)?.name_en ?? "—"}
                  </span>
                  <span className="text-muted">
                    {row.width_cm && row.height_cm
                      ? `${row.width_cm} × ${row.height_cm} cm`
                      : "—"}
                  </span>
                  <span>{money(row.price_usd)}</span>

                  <div className="flex gap-2">
                    {row.status !== "live" && (
                      <form action={setArtworkStatus}>
                        <input type="hidden" name="id" value={row.id} />
                        <input type="hidden" name="status" value="live" />
                        <button className="border border-ok px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-ok">
                          Publish
                        </button>
                      </form>
                    )}
                    {row.status === "pending" && (
                      <form action={setArtworkStatus}>
                        <input type="hidden" name="id" value={row.id} />
                        <input type="hidden" name="status" value="rejected" />
                        <button className="border border-bad px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-bad">
                          Reject
                        </button>
                      </form>
                    )}
                    {row.status === "live" && (
                      <>
                        <form action={toggleArtworkFeatured}>
                          <input type="hidden" name="id" value={row.id} />
                          <input
                            type="hidden"
                            name="featured"
                            value={String(!row.is_featured)}
                          />
                          <button className="border border-line px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-muted hover:border-gold hover:text-gold-soft">
                            {row.is_featured ? "Unfeature" : "Feature"}
                          </button>
                        </form>
                        <form action={setArtworkStatus}>
                          <input type="hidden" name="id" value={row.id} />
                          <input type="hidden" name="status" value="archived" />
                          <button className="border border-line px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-muted hover:border-bad hover:text-bad">
                            Archive
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
