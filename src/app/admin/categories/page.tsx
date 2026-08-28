import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import {
  createCategory,
  deleteCategory,
  moveCategory,
  toggleCategoryActive,
  updateCategory,
} from "../actions";

export const dynamic = "force-dynamic";

type Cat = {
  id: string;
  slug: string;
  name_en: string;
  name_mn: string;
  description_en: string | null;
  description_mn: string | null;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
};

export default async function AdminCategories() {
  const user = await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("categories")
    .select(
      "id, slug, name_en, name_mn, description_en, description_mn, parent_id, sort_order, is_active",
    )
    .order("sort_order");

  const cats = (data ?? []) as Cat[];

  // How many works sit in each category, so deleting one can warn.
  const usage = await Promise.all(
    cats.map(async (c) => {
      const { count } = await supabase
        .from("artworks")
        .select("id", { count: "exact", head: true })
        .eq("category_id", c.id);
      return [c.id, count ?? 0] as const;
    }),
  );
  const countBy = Object.fromEntries(usage);

  return (
    <AdminShell user={user} active="Categories" title="Categories">
      <div className="grid gap-7 p-7 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <p className="max-w-[620px] text-[13px] leading-relaxed text-muted">
            Every artwork belongs to exactly one category. Reorder them to
            change how they appear on the site. Hiding one removes it from the
            menu without touching the works inside it — deleting one asks where
            those works should go first.
          </p>

          <div className="mt-6 border border-line bg-bg2">
            <div className="grid grid-cols-[60px_1.3fr_1.3fr_70px_90px_130px] gap-3 px-5 py-3.5 text-[10px] uppercase tracking-[0.2em] text-dim">
              <span>Order</span>
              <span>English</span>
              <span>Монгол</span>
              <span>Works</span>
              <span>Visible</span>
              <span />
            </div>

            {cats.length === 0 && (
              <p className="border-t border-line px-5 py-6 text-[13px] text-dim">
                No categories yet. Run db/03_seed.sql, or create one on the
                right.
              </p>
            )}

            {cats.map((cat, i) => (
              <form
                key={cat.id}
                action={updateCategory}
                className="grid grid-cols-[60px_1.3fr_1.3fr_70px_90px_130px] items-center gap-3 border-t border-line px-5 py-2.5 text-[13px]"
              >
                <input type="hidden" name="id" value={cat.id} />

                <div className="flex gap-1">
                  {i > 0 && (
                    <button
                      formAction={moveCategory}
                      name="direction"
                      value="up"
                      aria-label="Move up"
                      className="border border-line px-1.5 py-1 text-dim hover:border-gold hover:text-gold-soft"
                    >
                      ↑
                    </button>
                  )}
                  {i < cats.length - 1 && (
                    <button
                      formAction={moveCategory}
                      name="direction"
                      value="down"
                      aria-label="Move down"
                      className="border border-line px-1.5 py-1 text-dim hover:border-gold hover:text-gold-soft"
                    >
                      ↓
                    </button>
                  )}
                </div>

                <input
                  name="name_en"
                  defaultValue={cat.name_en}
                  className="h-9 border border-transparent bg-transparent px-2 text-ink outline-none hover:border-line focus:border-gold"
                />
                <input
                  name="name_mn"
                  defaultValue={cat.name_mn}
                  className="h-9 border border-transparent bg-transparent px-2 text-muted outline-none hover:border-line focus:border-gold"
                />

                <span className="text-muted">{countBy[cat.id] ?? 0}</span>

                <button
                  formAction={toggleCategoryActive}
                  name="active"
                  value={String(!cat.is_active)}
                  className={cat.is_active ? "text-ok" : "text-dim"}
                >
                  {cat.is_active ? "Visible" : "Hidden"}
                </button>

                <div className="flex gap-2">
                  <button className="border border-line px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] text-muted hover:border-gold hover:text-gold-soft">
                    Save
                  </button>
                  <button
                    formAction={deleteCategory}
                    name="move_to"
                    value={cats.find((c) => c.id !== cat.id)?.id ?? ""}
                    className="border border-line px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] text-muted hover:border-bad hover:text-bad"
                  >
                    Delete
                  </button>
                </div>
              </form>
            ))}
          </div>

          <p className="mt-4 text-[12px] text-dim">
            Deleting a category moves its works into the first other category,
            so nothing is ever left uncategorised.
          </p>
        </div>

        <form
          action={createCategory}
          className="h-fit border border-gold bg-bg2 p-6"
        >
          <h2 className="font-display text-[23px]">New category</h2>

          <label className="mt-5 block">
            <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-dim">
              Name — English
            </span>
            <input
              name="name_en"
              required
              placeholder="Bronze sculpture"
              className="h-[42px] w-full border border-line bg-surface px-3 text-[13px] text-ink outline-none focus:border-gold"
            />
          </label>

          <label className="mt-4 block">
            <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-dim">
              Нэр — Монгол
            </span>
            <input
              name="name_mn"
              required
              placeholder="Хүрэл баримал"
              className="h-[42px] w-full border border-line bg-surface px-3 text-[13px] text-ink outline-none focus:border-gold"
            />
          </label>

          <label className="mt-4 block">
            <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-dim">
              Parent category
            </span>
            <select
              name="parent_id"
              defaultValue=""
              className="h-[42px] w-full border border-line bg-surface px-3 text-[13px] text-ink outline-none focus:border-gold"
            >
              <option value="">None — top level</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_en}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 block">
            <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-dim">
              Short description — English
            </span>
            <textarea
              name="description_en"
              rows={3}
              className="w-full border border-line bg-surface p-3 text-[13px] text-ink outline-none focus:border-gold"
            />
          </label>

          <label className="mt-4 block">
            <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-dim">
              Тайлбар — Монгол
            </span>
            <textarea
              name="description_mn"
              rows={3}
              className="w-full border border-line bg-surface p-3 text-[13px] text-ink outline-none focus:border-gold"
            />
          </label>

          <button className="btn mt-6 w-full">Create</button>
        </form>
      </div>
    </AdminShell>
  );
}
