import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";

export const dynamic = "force-dynamic";

async function counts() {
  const supabase = await createClient();

  const [live, pending, sold, artists, artistsPending, orders, drafts] =
    await Promise.all([
      supabase.from("artworks").select("id", { count: "exact", head: true }).eq("status", "live"),
      supabase.from("artworks").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("artworks").select("id", { count: "exact", head: true }).eq("availability", "sold"),
      supabase.from("artists").select("id", { count: "exact", head: true }).eq("status", "approved"),
      supabase.from("artists").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("page_sections").select("id", { count: "exact", head: true }).not("draft_content", "is", null),
    ]);

  return {
    live: live.count ?? 0,
    pending: pending.count ?? 0,
    sold: sold.count ?? 0,
    artists: artists.count ?? 0,
    artistsPending: artistsPending.count ?? 0,
    orders: orders.count ?? 0,
    drafts: drafts.count ?? 0,
  };
}

function Stat({
  label,
  value,
  note,
  href,
}: {
  label: string;
  value: string | number;
  note?: string;
  href?: string;
}) {
  const body = (
    <div className="border border-line bg-bg2 p-6 transition-colors hover:border-gold">
      <div className="text-[10px] uppercase tracking-[0.2em] text-dim">
        {label}
      </div>
      <div className="mt-3 font-display text-4xl">{value}</div>
      {note && <div className="mt-2 text-[11.5px] text-gold-soft">{note}</div>}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export default async function AdminDashboard() {
  const user = await requireAdmin();
  const c = await counts();

  const queue = [
    {
      href: "/admin/artists",
      count: c.artistsPending,
      label: "artists",
      tail: "waiting to join",
    },
    {
      href: "/admin/artworks",
      count: c.pending,
      label: "artworks",
      tail: "submitted for review",
    },
    {
      href: "/admin/site",
      count: c.drafts,
      label: "site edits",
      tail: "saved but not published",
    },
  ];

  return (
    <AdminShell
      user={user}
      active="Dashboard"
      title="Dashboard"
      actions={
        <Link href="/en" className="btn-ghost !h-[38px] !px-4 !text-[11.5px]">
          View site
        </Link>
      }
    >
      <div className="p-7">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="Artworks live"
            value={c.live}
            note={c.pending ? `${c.pending} awaiting review` : "nothing waiting"}
            href="/admin/artworks"
          />
          <Stat
            label="Artists"
            value={c.artists}
            note={
              c.artistsPending
                ? `${c.artistsPending} pending approval`
                : "all approved"
            }
            href="/admin/artists"
          />
          <Stat label="Works sold" value={c.sold} />
          <Stat label="Orders" value={c.orders} href="/admin/orders" />
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          <div className="border border-line bg-bg2 p-6">
            <h2 className="text-[14px] tracking-[0.1em]">Waiting for you</h2>
            {queue.every((q) => q.count === 0) ? (
              <p className="mt-5 text-[13px] text-dim">
                Nothing needs your attention right now.
              </p>
            ) : (
              queue
                .filter((q) => q.count > 0)
                .map((q) => (
                  <Link
                    key={q.href}
                    href={q.href}
                    className="mt-0 flex items-center justify-between border-t border-line py-4 text-[13px] hover:text-gold-soft"
                  >
                    <span>
                      {q.count} {q.label}{" "}
                      <span className="text-dim">{q.tail}</span>
                    </span>
                    <span className="text-gold-soft">→</span>
                  </Link>
                ))
            )}
          </div>

          <div className="border border-line bg-bg2 p-6">
            <h2 className="text-[14px] tracking-[0.1em]">Getting started</h2>
            <ol className="mt-5 flex flex-col gap-3 text-[13px] text-muted">
              {[
                ["Add your categories", "/admin/categories"],
                ["Approve your first artists", "/admin/artists"],
                ["Review and publish their work", "/admin/artworks"],
                ["Edit the home page", "/admin/site"],
              ].map(([label, href], i) => (
                <li key={href} className="flex gap-4 border-t border-line pt-3">
                  <span className="text-gold-soft">{i + 1}</span>
                  <Link href={href} className="hover:text-gold-soft">
                    {label}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
