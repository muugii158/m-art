import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { PlaceholderPortrait } from "@/lib/placeholder-art";
import { setArtistStatus } from "../actions";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "pending", label: "Requests" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

type Artist = {
  id: string;
  slug: string;
  name_en: string;
  name_mn: string;
  city_en: string | null;
  bio_en: string | null;
  commission_rate: number;
  status: string;
  created_at: string;
};

export default async function AdminArtists({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireAdmin();
  const { status = "pending" } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("artists")
    .select(
      "id, slug, name_en, name_mn, city_en, bio_en, commission_rate, status, created_at",
    )
    .eq("status", status)
    .order("created_at", { ascending: false });

  const artists = (data ?? []) as Artist[];

  return (
    <AdminShell user={user} active="Artists" title="Artists">
      <div className="p-7">
        <div className="flex gap-7 border-b border-line text-[12.5px] uppercase tracking-[0.14em]">
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={`/admin/artists?status=${tab.key}`}
              className={`-mb-px border-b pb-3.5 ${
                tab.key === status
                  ? "border-gold text-gold-soft"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        {artists.length === 0 ? (
          <p className="mt-10 text-[13.5px] text-dim">
            No artists with this status yet.
          </p>
        ) : (
          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            {artists.map((artist) => (
              <div
                key={artist.id}
                className="flex gap-5 border border-line bg-bg2 p-5"
              >
                <div className="frame h-24 w-20 flex-shrink-0">
                  <PlaceholderPortrait />
                </div>

                <div className="min-w-0 flex-grow">
                  <div className="text-[15px]">{artist.name_en}</div>
                  <div className="mt-0.5 text-[13px] text-muted">
                    {artist.name_mn}
                  </div>
                  <div className="mt-1.5 text-[11.5px] text-dim">
                    {artist.city_en || "—"} · commission{" "}
                    {artist.commission_rate}%
                  </div>
                  {artist.bio_en && (
                    <p className="mt-3 line-clamp-3 text-[12.5px] leading-relaxed text-muted">
                      {artist.bio_en}
                    </p>
                  )}

                  <div className="mt-4 flex gap-2">
                    {artist.status !== "approved" && (
                      <form action={setArtistStatus}>
                        <input type="hidden" name="id" value={artist.id} />
                        <input type="hidden" name="status" value="approved" />
                        <button className="border border-ok px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-ok">
                          Approve
                        </button>
                      </form>
                    )}
                    {artist.status !== "rejected" && (
                      <form action={setArtistStatus}>
                        <input type="hidden" name="id" value={artist.id} />
                        <input type="hidden" name="status" value="rejected" />
                        <button className="border border-line px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-muted hover:border-bad hover:text-bad">
                          Reject
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
