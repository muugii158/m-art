import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import {
  addSection,
  deleteSection,
  discardSectionDraft,
  moveSection,
  publishSite,
  saveSectionDraft,
  toggleSectionVisible,
} from "../actions";
import {
  SECTION_LABELS,
  SECTION_TEMPLATES,
} from "@/lib/section-templates";
import type { PageSection } from "@/lib/content";

export const dynamic = "force-dynamic";

const DEVICES = [
  { key: "desktop", label: "Desktop", width: "100%" },
  { key: "tablet", label: "Tablet", width: "820px" },
  { key: "mobile", label: "Mobile", width: "390px" },
];

function labelFor(key: string) {
  return key
    .replace(/_(en|mn)$/, "")
    .replace(/_/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
}

function isLong(key: string) {
  return /body|description|quote|intro/.test(key);
}

/** Pair up the _en / _mn columns so both languages sit side by side. */
function fieldGroups(content: Record<string, unknown>) {
  const groups = new Map<string, { en?: string; mn?: string; plain?: string }>();

  for (const [key, value] of Object.entries(content)) {
    if (typeof value !== "string") continue;

    if (key.endsWith("_en")) {
      const base = key.slice(0, -3);
      groups.set(base, { ...groups.get(base), en: key });
    } else if (key.endsWith("_mn")) {
      const base = key.slice(0, -3);
      groups.set(base, { ...groups.get(base), mn: key });
    } else {
      groups.set(key, { ...groups.get(key), plain: key });
    }
  }

  return [...groups.entries()];
}

export default async function SiteEditor({
  searchParams,
}: {
  searchParams: Promise<{ section?: string; device?: string; lang?: string }>;
}) {
  const user = await requireAdmin();
  const { section: selectedKey, device = "desktop", lang = "en" } =
    await searchParams;

  const supabase = await createClient();
  const { data } = await supabase
    .from("page_sections")
    .select(
      "id, section_key, section_type, sort_order, is_visible, content, draft_content",
    )
    .eq("page_slug", "home")
    .order("sort_order");

  const sections = (data ?? []) as PageSection[];
  const selected =
    sections.find((s) => s.section_key === selectedKey) ?? sections[0];

  const unsaved = sections.filter((s) => s.draft_content).length;
  const merged = selected
    ? { ...selected.content, ...(selected.draft_content ?? {}) }
    : {};

  const deviceWidth =
    DEVICES.find((d) => d.key === device)?.width ?? "100%";

  const link = (patch: Record<string, string>) => {
    const params = new URLSearchParams({
      section: selected?.section_key ?? "",
      device,
      lang,
      ...patch,
    });
    return `/admin/site?${params.toString()}`;
  };

  return (
    <AdminShell
      user={user}
      active="Site editor"
      title="Site editor"
      actions={
        <div className="flex items-center gap-3">
          <div className="flex gap-0.5 border border-line p-0.5">
            {DEVICES.map((d) => (
              <Link
                key={d.key}
                href={link({ device: d.key })}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] ${
                  d.key === device
                    ? "bg-gold text-on-gold"
                    : "text-muted hover:text-ink"
                }`}
              >
                {d.label}
              </Link>
            ))}
          </div>

          <div className="flex gap-0.5 border border-line p-0.5">
            {["en", "mn"].map((l) => (
              <Link
                key={l}
                href={link({ lang: l })}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] ${
                  l === lang ? "bg-gold text-on-gold" : "text-muted hover:text-ink"
                }`}
              >
                {l}
              </Link>
            ))}
          </div>

          {unsaved > 0 && (
            <span className="text-[11.5px] text-gold-soft">
              {unsaved} unpublished {unsaved === 1 ? "change" : "changes"}
            </span>
          )}

          <form action={publishSite}>
            <button
              disabled={unsaved === 0}
              className="btn !h-[38px] !px-5 !text-[11px] disabled:opacity-40"
            >
              Publish
            </button>
          </form>
        </div>
      }
    >
      {sections.length === 0 ? (
        <div className="max-w-[560px] p-7 text-[13.5px] leading-relaxed text-muted">
          The home page blocks are not in the database yet. Run{" "}
          <code className="text-gold-soft">db/03_seed.sql</code> in the Supabase
          SQL editor and reload — the site is running on built-in defaults until
          then, which cannot be edited.
        </div>
      ) : (
        <div className="flex h-[calc(100vh-66px)]">
          {/* Live preview */}
          <div className="flex-grow overflow-hidden bg-bg p-6">
            <div className="mx-auto h-full border border-line" style={{ width: deviceWidth, maxWidth: "100%" }}>
              <iframe
                key={`${lang}-${device}-${unsaved}`}
                src={`/admin/site/preview/${lang}`}
                title="Site preview"
                className="h-full w-full bg-bg"
              />
            </div>
            <p className="mt-3 text-center text-[11.5px] text-dim">
              This preview shows your unpublished edits. Visitors keep seeing
              the published version until you press Publish.
            </p>
          </div>

          {/* Panel */}
          <div className="w-[360px] flex-shrink-0 overflow-y-auto border-l border-line bg-bg2 p-6">
            <div className="text-[10px] uppercase tracking-[0.2em] text-dim">
              Sections
            </div>

            <div className="mt-4 flex flex-col">
              {sections.map((s, i) => {
                const on = s.id === selected?.id;
                return (
                  <div
                    key={s.id}
                    className={`flex items-center gap-2 border px-2.5 py-2 text-[12.5px] ${
                      on
                        ? "border-gold bg-gold/10"
                        : "border-transparent hover:bg-surface"
                    }`}
                  >
                    <div className="flex flex-col">
                      <form action={moveSection}>
                        <input type="hidden" name="id" value={s.id} />
                        <button
                          name="direction"
                          value="up"
                          disabled={i === 0}
                          aria-label="Move up"
                          className="text-[10px] leading-none text-dim hover:text-gold-soft disabled:opacity-20"
                        >
                          ▲
                        </button>
                      </form>
                      <form action={moveSection}>
                        <input type="hidden" name="id" value={s.id} />
                        <button
                          name="direction"
                          value="down"
                          disabled={i === sections.length - 1}
                          aria-label="Move down"
                          className="text-[10px] leading-none text-dim hover:text-gold-soft disabled:opacity-20"
                        >
                          ▼
                        </button>
                      </form>
                    </div>

                    <Link
                      href={link({ section: s.section_key })}
                      className={`flex-grow ${
                        s.is_visible ? "text-ink" : "text-dim line-through"
                      }`}
                    >
                      {SECTION_LABELS[s.section_key] ?? s.section_key}
                      {s.draft_content && (
                        <span className="ml-2 text-[10px] text-gold-soft">
                          edited
                        </span>
                      )}
                    </Link>

                    <form action={toggleSectionVisible}>
                      <input type="hidden" name="id" value={s.id} />
                      <button
                        name="visible"
                        value={String(!s.is_visible)}
                        aria-label={s.is_visible ? "Hide section" : "Show section"}
                        className={s.is_visible ? "text-muted" : "text-dim"}
                      >
                        {s.is_visible ? (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.6" /></svg>
                        ) : (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M4 4l16 16M9.5 5.5A9.6 9.6 0 0 1 12 5c6.2 0 10 6 10 6a17 17 0 0 1-3.4 3.9M6.3 7.2A17 17 0 0 0 2 11s3.8 6 10 6a9.8 9.8 0 0 0 3.6-.7" /></svg>
                        )}
                      </button>
                    </form>

                    <form action={deleteSection}>
                      <input type="hidden" name="id" value={s.id} />
                      <button
                        aria-label="Remove block"
                        title="Remove this block from the page"
                        className="text-dim hover:text-bad"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 6l12 12M18 6 6 18" /></svg>
                      </button>
                    </form>
                  </div>
                );
              })}
            </div>

            {/* Add a new block. It arrives hidden, so the live page is
                never changed by accident. */}
            <form
              action={addSection}
              className="mt-5 border border-dashed border-line p-4"
            >
              <div className="text-[10px] uppercase tracking-[0.2em] text-dim">
                Add a block
              </div>
              <select
                name="type"
                defaultValue="text_block"
                className="mt-3 h-[38px] w-full border border-line bg-surface px-2 text-[12.5px] text-ink outline-none focus:border-gold"
              >
                {SECTION_TEMPLATES.map((t) => (
                  <option key={t.type} value={t.type}>
                    {t.label}
                  </option>
                ))}
              </select>
              <button className="btn-ghost mt-3 !h-[38px] w-full !px-3 !text-[11px]">
                Add
              </button>
              <p className="mt-2.5 text-[11px] leading-relaxed text-dim">
                New blocks start hidden at the bottom. Fill them in, then
                switch them on with the eye.
              </p>
            </form>

            {selected && (
              <form
                action={saveSectionDraft}
                className="mt-7 border-t border-line pt-6"
              >
                <input type="hidden" name="id" value={selected.id} />

                <div className="flex items-center justify-between">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-dim">
                    {SECTION_LABELS[selected.section_key] ??
                      selected.section_key}
                  </div>
                  {selected.draft_content && (
                    <button
                      formAction={discardSectionDraft}
                      className="text-[11px] text-gold-soft"
                    >
                      Discard edits
                    </button>
                  )}
                </div>

                {fieldGroups(merged).map(([base, group]) => {
                  const key =
                    lang === "mn" ? (group.mn ?? group.en) : (group.en ?? group.mn);
                  const target = group.plain ?? key;
                  if (!target) return null;

                  const value = String(merged[target] ?? "");

                  return (
                    // The language is part of the key so the inputs are
                    // rebuilt when EN/MN is switched. Without it React
                    // reuses the same boxes and the old text stays.
                    <label key={`${base}-${lang}`} className="mt-5 block">
                      <span className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-dim">
                        {labelFor(base)}
                        {!group.plain && (
                          <span className="ml-2 text-gold-soft">
                            {lang === "mn" ? "МН" : "EN"}
                          </span>
                        )}
                      </span>
                      {isLong(base) ? (
                        <textarea
                          name={target}
                          defaultValue={value}
                          rows={4}
                          className="w-full border border-line bg-surface p-3 text-[13px] leading-relaxed text-ink outline-none focus:border-gold"
                        />
                      ) : (
                        <input
                          name={target}
                          defaultValue={value}
                          className="h-[42px] w-full border border-line bg-surface px-3 text-[13px] text-ink outline-none focus:border-gold"
                        />
                      )}
                    </label>
                  );
                })}

                {Object.values(merged).some((v) => typeof v === "object") && (
                  <p className="mt-5 text-[11.5px] leading-relaxed text-dim">
                    This block also holds a list of items that is edited in a
                    later phase.
                  </p>
                )}

                <button className="btn mt-6 w-full !h-[44px] !text-[11px]">
                  Save draft
                </button>
                <p className="mt-3 text-[11px] leading-relaxed text-dim">
                  Saving is private to you. Press Publish at the top when the
                  page is ready for visitors.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
