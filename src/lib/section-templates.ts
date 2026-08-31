/**
 * The blocks an admin can add to a page from the Site editor.
 *
 * Each template is the starting content for a new block. Everything in
 * here is editable afterwards; this is only what appears the moment it
 * is added, so a new block is never an empty rectangle.
 */
export type SectionTemplate = {
  type: string;
  label: string;
  description: string;
  content: Record<string, unknown>;
};

export const SECTION_TEMPLATES: SectionTemplate[] = [
  {
    type: "text_block",
    label: "Text block",
    description: "A heading and a paragraph. Use it for anything else.",
    content: {
      eyebrow_en: "",
      eyebrow_mn: "",
      heading_en: "A heading",
      heading_mn: "Гарчиг",
      body_en: "Write what visitors should read here.",
      body_mn: "Зочдод уншуулах зүйлээ энд бичнэ.",
      align: "left",
    },
  },
  {
    type: "artwork_grid",
    label: "Artwork grid",
    description: "A row of works, newest first.",
    content: {
      eyebrow_en: "Selected",
      eyebrow_mn: "Түүвэр",
      title_en: "Works",
      title_mn: "Бүтээлүүд",
      limit: 4,
    },
  },
  {
    type: "category_strip",
    label: "Category strip",
    description: "The row of category pills.",
    content: {
      title_en: "Browse by category",
      title_mn: "Ангиллаар үзэх",
      limit: 8,
    },
  },
  {
    type: "artist_feature",
    label: "Artist feature",
    description: "A portrait beside a quote.",
    content: {
      eyebrow_en: "Artist of the month",
      eyebrow_mn: "Сарын артист",
      quote_en: "",
      quote_mn: "",
      name_en: "",
      name_mn: "",
    },
  },
  {
    type: "collection_grid",
    label: "Collections",
    description: "Three curated collection cards.",
    content: {
      eyebrow_en: "Curated",
      eyebrow_mn: "Түүвэр",
      title_en: "Collections",
      title_mn: "Цуглуулга",
      limit: 3,
    },
  },
  {
    type: "newsletter",
    label: "Newsletter",
    description: "Email sign-up band.",
    content: {
      eyebrow_en: "Stay close to the studio",
      eyebrow_mn: "Уран бүтээлийн ойролцоо байгаарай",
      title_en: "New work, every Thursday.",
      title_mn: "Шинэ бүтээл, пүрэв бүр.",
      body_en: "One email a week.",
      body_mn: "Долоо хоногт нэг захидал.",
    },
  },
];

export const SECTION_LABELS: Record<string, string> = {
  hero: "Hero banner",
  categories: "Category strip",
  new_works: "New this week",
  featured_artist: "Artist of the month",
  collections: "Collections",
  trust: "Why buy from us",
  newsletter: "Newsletter",
  ...Object.fromEntries(SECTION_TEMPLATES.map((t) => [t.type, t.label])),
};
