-- =============================================================
-- M-ART — starting data
-- Run this LAST. Safe to run more than once.
-- =============================================================

-- -------------------------------------------------------------
-- Categories. These are only a starting point — add, rename,
-- reorder or hide them from the admin panel afterwards.
-- -------------------------------------------------------------
insert into public.categories (slug, name_en, name_mn, sort_order) values
  ('mongol-zurag',   'Mongol Zurag',      'Монгол зураг',     10),
  ('oil-painting',   'Oil Painting',      'Тосон зураг',      20),
  ('watercolour',    'Watercolour',       'Усан будаг',       30),
  ('graphics-print', 'Graphics & Print',  'График, сийлбэр',  40),
  ('sculpture',      'Sculpture',         'Уран баримал',     50),
  ('photography',    'Photography',       'Гэрэл зураг',      60),
  ('textile-felt',   'Textile & Felt',    'Нэхмэл, эсгий',    70),
  ('digital',        'Digital Art',       'Дижитал урлаг',    80)
on conflict (slug) do nothing;

-- -------------------------------------------------------------
-- Tags used by the filters on the artworks page.
-- -------------------------------------------------------------
insert into public.tags (slug, name_en, name_mn, kind) values
  ('oil',            'Oil',              'Тос',              'medium'),
  ('acrylic',        'Acrylic',          'Акрил',            'medium'),
  ('mineral-pigment','Mineral pigment',  'Эрдэс будаг',      'medium'),
  ('ink',            'Ink',              'Бэх',              'medium'),
  ('bronze',         'Bronze',           'Хүрэл',            'medium'),
  ('portrait',       'Portrait',         'Хөрөг',            'orientation'),
  ('landscape',      'Landscape',        'Хэвтээ',           'orientation'),
  ('square',         'Square',           'Дөрвөлжин',        'orientation'),
  ('nomadic-life',   'Nomadic life',     'Нүүдлийн амьдрал', 'theme'),
  ('horses',         'Horses',           'Морь',             'theme'),
  ('steppe',         'Steppe',           'Тал нутаг',        'theme'),
  ('abstract',       'Abstract',         'Хийсвэр',          'style')
on conflict (slug) do nothing;

-- -------------------------------------------------------------
-- Settings.
-- Keys beginning with "public." are readable by everyone; the rest
-- only by an admin.
-- -------------------------------------------------------------
insert into public.settings (key, value) values
  ('commission_rate_default', '10'::jsonb),
  ('public.currency_default',  '"USD"'::jsonb),
  ('public.fx_usd_to_mnt',     '3500'::jsonb),
  ('public.contact_email',     '"hello@m-art.mn"'::jsonb),
  ('public.instagram',         '"m.art.mn"'::jsonb),
  ('public.return_days',       '14'::jsonb),
  ('shipping_bands', '{
     "mongolia":      {"label": "Mongolia",      "usd": 15},
     "asia":          {"label": "Asia",          "usd": 90},
     "europe":        {"label": "Europe",        "usd": 130},
     "north_america": {"label": "North America", "usd": 145},
     "rest":          {"label": "Rest of world", "usd": 165}
   }'::jsonb)
on conflict (key) do nothing;

-- -------------------------------------------------------------
-- Home page blocks. This is what the admin Site editor edits:
-- one row per block, in the order they appear, each holding its own
-- English and Mongolian text.
-- -------------------------------------------------------------
insert into public.page_sections
  (page_slug, section_key, section_type, sort_order, is_visible, content)
values
  ('home', 'hero', 'hero', 10, true, '{
     "eyebrow_en": "Autumn selection 2026",
     "eyebrow_mn": "2026 оны намрын түүвэр",
     "heading_en": "Art from the last great steppe.",
     "heading_mn": "Сүүлчийн их талын урлаг.",
     "body_en": "Original paintings, sculpture and textile work by 40 living Mongolian artists. Bought directly from the studio, shipped worldwide, with 90% of the price going to the artist.",
     "body_mn": "Монголын өнөө үеийн 40 артистын эх бүтээлүүд. Артистын өөрөөс нь шууд, дэлхийн хаана ч хүргэнэ. Үнийн 90% нь артистад очно.",
     "primary_cta_en": "Browse artworks",
     "primary_cta_mn": "Бүтээлүүдийг үзэх",
     "primary_cta_href": "/artworks",
     "secondary_cta_en": "Meet the artists",
     "secondary_cta_mn": "Артистуудтай танилцах",
     "secondary_cta_href": "/artists",
     "artwork_slug": null,
     "focal_point": "50% 50%"
   }'::jsonb),

  ('home', 'categories', 'category_strip', 20, true, '{
     "title_en": "Browse by category",
     "title_mn": "Ангиллаар үзэх",
     "limit": 8
   }'::jsonb),

  ('home', 'new_works', 'artwork_grid', 30, true, '{
     "eyebrow_en": "Just arrived",
     "eyebrow_mn": "Шинээр ирсэн",
     "title_en": "New this week",
     "title_mn": "Энэ долоо хоногт",
     "source": "newest",
     "limit": 4
   }'::jsonb),

  ('home', 'featured_artist', 'artist_feature', 40, true, '{
     "eyebrow_en": "Artist of the month",
     "eyebrow_mn": "Сарын артист",
     "artist_slug": null,
     "quote_en": "",
     "quote_mn": ""
   }'::jsonb),

  ('home', 'collections', 'collection_grid', 50, true, '{
     "eyebrow_en": "Curated",
     "eyebrow_mn": "Түүвэр",
     "title_en": "Collections",
     "title_mn": "Цуглуулга",
     "limit": 3
   }'::jsonb),

  ('home', 'trust', 'trust_band', 60, true, '{
     "items": [
       {"key": "commission", "title_en": "Artists keep 90%",
        "title_mn": "Артист 90%-ийг авна",
        "body_en": "A 10% commission — the lowest of any international art marketplace.",
        "body_mn": "Ердөө 10% шимтгэл — олон улсын урлагийн зах зээл дээрх хамгийн бага нь."},
       {"key": "authenticity", "title_en": "Certificate of authenticity",
        "title_mn": "Жинхэнэ эсэхийн гэрчилгээ",
        "body_en": "Signed by the artist and issued with every work.",
        "body_mn": "Артистын гарын үсэгтэй, бүтээл бүрд хавсаргана."},
       {"key": "shipping", "title_en": "Rolled, insured, worldwide",
        "title_mn": "Даатгалтай, дэлхийн хаана ч",
        "body_en": "Unframed canvases ship rolled in a hard tube. Tracked to your door.",
        "body_mn": "Хүрээгүй зургийг хатуу хоолойд дүрж илгээнэ. Хаалга хүртэл хянана."},
       {"key": "returns", "title_en": "14-day returns",
        "title_mn": "14 хоногийн буцаалт",
        "body_en": "Not right for the wall? Send it back within 14 days.",
        "body_mn": "Ханандаа таарахгүй бол 14 хоногийн дотор буцаана."}
     ]
   }'::jsonb),

  ('home', 'newsletter', 'newsletter', 70, true, '{
     "eyebrow_en": "Stay close to the studio",
     "eyebrow_mn": "Уран бүтээлийн ойролцоо байгаарай",
     "title_en": "New work, every Thursday.",
     "title_mn": "Шинэ бүтээл, пүрэв бүр.",
     "body_en": "One email a week — new arrivals, studio visits, and the stories behind the work.",
     "body_mn": "Долоо хоногт нэг захидал — шинэ бүтээл, уран бүтээлчийн өрөө, бүтээлийн ард нуугдах түүх."
   }'::jsonb)
on conflict (page_slug, section_key) do nothing;

-- -------------------------------------------------------------
-- Make yourself an admin.
--
-- 1. Sign up on the site first (or in Supabase → Authentication →
--    Users → Add user) with your own email address.
-- 2. Then run the line below with that email address.
-- -------------------------------------------------------------
-- update public.profiles
--    set role = 'admin'
--  where email = 'munkhbaatar216@gmail.com';
