import type { PageSection } from "./content";

/**
 * What the home page shows before the database is filled in. These
 * mirror db/03_seed.sql, so the site looks the same whether or not
 * Supabase is connected yet. Once page_sections has rows, the database
 * wins and the admin can edit everything.
 */
export const DEFAULT_HOME_SECTIONS: PageSection[] = [
  {
    id: "default-hero",
    section_key: "hero",
    section_type: "hero",
    sort_order: 10,
    is_visible: true,
    draft_content: null,
    content: {
      eyebrow_en: "Autumn selection 2026",
      eyebrow_mn: "2026 оны намрын түүвэр",
      heading_en: "Art from the last great steppe.",
      heading_mn: "Сүүлчийн их талын урлаг.",
      body_en:
        "Original paintings, sculpture and textile work by living Mongolian artists. Bought directly from the studio, shipped worldwide, with 90% of the price going to the artist.",
      body_mn:
        "Монголын өнөө үеийн артистуудын эх бүтээлүүд. Артистын өөрөөс нь шууд, дэлхийн хаана ч хүргэнэ. Үнийн 90% нь артистад очно.",
      primary_cta_en: "Browse artworks",
      primary_cta_mn: "Бүтээлүүдийг үзэх",
      primary_cta_href: "/artworks",
      secondary_cta_en: "Meet the artists",
      secondary_cta_mn: "Артистуудтай танилцах",
      secondary_cta_href: "/artists",
    },
  },
  {
    id: "default-categories",
    section_key: "categories",
    section_type: "category_strip",
    sort_order: 20,
    is_visible: true,
    draft_content: null,
    content: {
      title_en: "Browse by category",
      title_mn: "Ангиллаар үзэх",
      limit: 8,
    },
  },
  {
    id: "default-new",
    section_key: "new_works",
    section_type: "artwork_grid",
    sort_order: 30,
    is_visible: true,
    draft_content: null,
    content: {
      eyebrow_en: "Just arrived",
      eyebrow_mn: "Шинээр ирсэн",
      title_en: "New this week",
      title_mn: "Энэ долоо хоногт",
      limit: 4,
    },
  },
  {
    id: "default-artist",
    section_key: "featured_artist",
    section_type: "artist_feature",
    sort_order: 40,
    is_visible: true,
    draft_content: null,
    content: {
      eyebrow_en: "Artist of the month",
      eyebrow_mn: "Сарын артист",
      quote_en:
        "I grew up watching my grandmother paint on silk. Every line I make still starts there.",
      quote_mn:
        "Би эмээгээ торгон дээр зурахыг хараад өссөн. Миний татсан зураас бүр л тэндээс эхэлдэг.",
      name_en: "",
      name_mn: "",
    },
  },
  {
    id: "default-trust",
    section_key: "trust",
    section_type: "trust_band",
    sort_order: 60,
    is_visible: true,
    draft_content: null,
    content: {
      items: [
        {
          key: "commission",
          title_en: "Artists keep 90%",
          title_mn: "Артист 90%-ийг авна",
          body_en:
            "A 10% commission — the lowest of any international art marketplace.",
          body_mn:
            "Ердөө 10% шимтгэл — олон улсын урлагийн зах зээл дээрх хамгийн бага нь.",
        },
        {
          key: "authenticity",
          title_en: "Certificate of authenticity",
          title_mn: "Жинхэнэ эсэхийн гэрчилгээ",
          body_en: "Signed by the artist and issued with every work.",
          body_mn: "Артистын гарын үсэгтэй, бүтээл бүрд хавсаргана.",
        },
        {
          key: "shipping",
          title_en: "Rolled, insured, worldwide",
          title_mn: "Даатгалтай, дэлхийн хаана ч",
          body_en:
            "Unframed canvases ship rolled in a hard tube. Tracked to your door.",
          body_mn:
            "Хүрээгүй зургийг хатуу хоолойд дүрж илгээнэ. Хаалга хүртэл хянана.",
        },
        {
          key: "returns",
          title_en: "14-day returns",
          title_mn: "14 хоногийн буцаалт",
          body_en: "Not right for the wall? Send it back within 14 days.",
          body_mn: "Ханандаа таарахгүй бол 14 хоногийн дотор буцаана.",
        },
      ],
    },
  },
  {
    id: "default-newsletter",
    section_key: "newsletter",
    section_type: "newsletter",
    sort_order: 70,
    is_visible: true,
    draft_content: null,
    content: {
      eyebrow_en: "Stay close to the studio",
      eyebrow_mn: "Уран бүтээлийн ойролцоо байгаарай",
      title_en: "New work, every Thursday.",
      title_mn: "Шинэ бүтээл, пүрэв бүр.",
      body_en:
        "One email a week — new arrivals, studio visits, and the stories behind the work.",
      body_mn:
        "Долоо хоногт нэг захидал — шинэ бүтээл, уран бүтээлчийн өрөө, бүтээлийн ард нуугдах түүх.",
    },
  },
];

/** Categories to show before the database is connected. */
export const DEFAULT_CATEGORIES = [
  { slug: "mongol-zurag", name_en: "Mongol Zurag", name_mn: "Монгол зураг" },
  { slug: "oil-painting", name_en: "Oil Painting", name_mn: "Тосон зураг" },
  { slug: "watercolour", name_en: "Watercolour", name_mn: "Усан будаг" },
  {
    slug: "graphics-print",
    name_en: "Graphics & Print",
    name_mn: "График, сийлбэр",
  },
  { slug: "sculpture", name_en: "Sculpture", name_mn: "Уран баримал" },
  { slug: "photography", name_en: "Photography", name_mn: "Гэрэл зураг" },
  { slug: "textile-felt", name_en: "Textile & Felt", name_mn: "Нэхмэл, эсгий" },
  { slug: "digital", name_en: "Digital Art", name_mn: "Дижитал урлаг" },
];
