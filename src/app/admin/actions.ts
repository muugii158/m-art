"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin";
import { SECTION_TEMPLATES } from "@/lib/section-templates";

/**
 * Everything the admin panel changes goes through here.
 *
 * These run on the server as the signed-in admin, so the database's own
 * rules apply to every statement. requireAdmin() at the top of each one
 * keeps a non-admin from even reaching the attempt.
 */

async function client() {
  await requireAdmin();
  return createClient();
}

/** Refresh both language versions of the public site. */
function refreshSite() {
  revalidatePath("/en", "page");
  revalidatePath("/mn", "page");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/* ---------------- artworks ---------------- */

export async function setArtworkStatus(formData: FormData) {
  const supabase = await client();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  const note = formData.get("note");

  await supabase
    .from("artworks")
    .update({
      status,
      rejection_note: status === "rejected" ? String(note ?? "") : null,
    })
    .eq("id", id);

  revalidatePath("/admin/artworks");
  refreshSite();
}

export async function toggleArtworkFeatured(formData: FormData) {
  const supabase = await client();
  const id = String(formData.get("id"));
  const next = formData.get("featured") === "true";

  await supabase.from("artworks").update({ is_featured: next }).eq("id", id);

  revalidatePath("/admin/artworks");
  refreshSite();
}

/* ---------------- artists ---------------- */

export async function setArtistStatus(formData: FormData) {
  const supabase = await client();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));

  await supabase
    .from("artists")
    .update({
      status,
      joined_at: status === "approved" ? new Date().toISOString() : null,
    })
    .eq("id", id);

  revalidatePath("/admin/artists");
  refreshSite();
}

/* ---------------- categories ---------------- */

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createCategory(formData: FormData) {
  const supabase = await client();
  const nameEn = String(formData.get("name_en") ?? "").trim();
  const nameMn = String(formData.get("name_mn") ?? "").trim();
  if (!nameEn || !nameMn) return;

  const parent = String(formData.get("parent_id") ?? "");

  const { data: last } = await supabase
    .from("categories")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  await supabase.from("categories").insert({
    slug: slugify(nameEn) || slugify(nameMn),
    name_en: nameEn,
    name_mn: nameMn,
    description_en: String(formData.get("description_en") ?? "") || null,
    description_mn: String(formData.get("description_mn") ?? "") || null,
    parent_id: parent || null,
    sort_order: (last?.sort_order ?? 0) + 10,
  });

  revalidatePath("/admin/categories");
  refreshSite();
}

export async function updateCategory(formData: FormData) {
  const supabase = await client();
  const id = String(formData.get("id"));

  await supabase
    .from("categories")
    .update({
      name_en: String(formData.get("name_en") ?? ""),
      name_mn: String(formData.get("name_mn") ?? ""),
      description_en: String(formData.get("description_en") ?? "") || null,
      description_mn: String(formData.get("description_mn") ?? "") || null,
    })
    .eq("id", id);

  revalidatePath("/admin/categories");
  refreshSite();
}

export async function toggleCategoryActive(formData: FormData) {
  const supabase = await client();
  await supabase
    .from("categories")
    .update({ is_active: formData.get("active") === "true" })
    .eq("id", String(formData.get("id")));

  revalidatePath("/admin/categories");
  refreshSite();
}

export async function moveCategory(formData: FormData) {
  const supabase = await client();
  const id = String(formData.get("id"));
  const direction = String(formData.get("direction"));

  const { data: all } = await supabase
    .from("categories")
    .select("id, sort_order")
    .order("sort_order");

  if (!all) return;

  const index = all.findIndex((c) => c.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= all.length) return;

  const a = all[index];
  const b = all[swapWith];

  await supabase
    .from("categories")
    .update({ sort_order: b.sort_order })
    .eq("id", a.id);
  await supabase
    .from("categories")
    .update({ sort_order: a.sort_order })
    .eq("id", b.id);

  revalidatePath("/admin/categories");
  refreshSite();
}

/**
 * Deleting a category is only allowed once its artworks have somewhere
 * else to go — the database refuses otherwise, and so do we, with a
 * clearer explanation.
 */
export async function deleteCategory(formData: FormData) {
  const supabase = await client();
  const id = String(formData.get("id"));
  const moveTo = String(formData.get("move_to") ?? "");

  const { count } = await supabase
    .from("artworks")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);

  if (count && count > 0) {
    if (!moveTo) return;
    await supabase
      .from("artworks")
      .update({ category_id: moveTo })
      .eq("category_id", id);
  }

  await supabase.from("categories").delete().eq("id", id);

  revalidatePath("/admin/categories");
  refreshSite();
}

/* ---------------- site editor ---------------- */

/**
 * Saving writes to draft_content only. Visitors keep seeing `content`
 * until Publish is pressed, so a half-finished edit never reaches them.
 */
export async function saveSectionDraft(formData: FormData) {
  const supabase = await client();
  const id = String(formData.get("id"));

  const { data: section } = await supabase
    .from("page_sections")
    .select("content, draft_content")
    .eq("id", id)
    .single();

  if (!section) return;

  const draft: Record<string, unknown> = {
    ...(section.content ?? {}),
    ...(section.draft_content ?? {}),
  };

  for (const [key, value] of formData.entries()) {
    if (key === "id") continue;
    draft[key] = typeof value === "string" ? value : String(value);
  }

  await supabase
    .from("page_sections")
    .update({ draft_content: draft })
    .eq("id", id);

  revalidatePath("/admin/site");
}

export async function discardSectionDraft(formData: FormData) {
  const supabase = await client();
  await supabase
    .from("page_sections")
    .update({ draft_content: null })
    .eq("id", String(formData.get("id")));

  revalidatePath("/admin/site");
}

export async function toggleSectionVisible(formData: FormData) {
  const supabase = await client();
  await supabase
    .from("page_sections")
    .update({ is_visible: formData.get("visible") === "true" })
    .eq("id", String(formData.get("id")));

  revalidatePath("/admin/site");
  refreshSite();
}

export async function moveSection(formData: FormData) {
  const supabase = await client();
  const id = String(formData.get("id"));
  const direction = String(formData.get("direction"));

  const { data: all } = await supabase
    .from("page_sections")
    .select("id, sort_order")
    .eq("page_slug", "home")
    .order("sort_order");

  if (!all) return;

  const index = all.findIndex((s) => s.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= all.length) return;

  const a = all[index];
  const b = all[swapWith];

  await supabase
    .from("page_sections")
    .update({ sort_order: b.sort_order })
    .eq("id", a.id);
  await supabase
    .from("page_sections")
    .update({ sort_order: a.sort_order })
    .eq("id", b.id);

  revalidatePath("/admin/site");
  refreshSite();
}

/**
 * Add a block to the page. It starts hidden, so nothing appears on the
 * live site until it has been filled in and made visible.
 */
export async function addSection(formData: FormData) {
  const supabase = await client();
  const type = String(formData.get("type"));
  const template = SECTION_TEMPLATES.find((t) => t.type === type);
  if (!template) return;

  const { data: existing } = await supabase
    .from("page_sections")
    .select("section_key, sort_order")
    .eq("page_slug", "home");

  const keys = new Set((existing ?? []).map((s) => s.section_key));
  let key = type;
  let n = 2;
  while (keys.has(key)) key = `${type}_${n++}`;

  const lastOrder = Math.max(
    0,
    ...(existing ?? []).map((s) => s.sort_order ?? 0),
  );

  await supabase.from("page_sections").insert({
    page_slug: "home",
    section_key: key,
    section_type: type,
    sort_order: lastOrder + 10,
    is_visible: false,
    content: template.content,
  });

  revalidatePath("/admin/site");
}

/** Remove a block from the page for good. */
export async function deleteSection(formData: FormData) {
  const supabase = await client();
  await supabase
    .from("page_sections")
    .delete()
    .eq("id", String(formData.get("id")));

  revalidatePath("/admin/site");
  refreshSite();
}

/** Everything that has a draft goes live at once. */
export async function publishSite() {
  const supabase = await client();

  const { data: pending } = await supabase
    .from("page_sections")
    .select("id, draft_content")
    .not("draft_content", "is", null);

  for (const section of pending ?? []) {
    await supabase
      .from("page_sections")
      .update({
        content: section.draft_content,
        draft_content: null,
        published_at: new Date().toISOString(),
      })
      .eq("id", section.id);
  }

  revalidatePath("/admin/site");
  refreshSite();
}
