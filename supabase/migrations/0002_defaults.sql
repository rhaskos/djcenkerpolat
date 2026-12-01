-- =====================================================================
-- Default brand settings and the three music series.
-- Everything here is editable from the admin panel.
-- No releases, events, achievements or statistics are seeded.
-- =====================================================================

with defaults(key, value) as (values
('brand', $json${
  "artist_name": "CENK ERPOLAT",
  "logos": {
    "primary":   {"url": "/brand/wordmark.svg",   "alt": {"en": "Cenk Erpolat", "tr": "Cenk Erpolat"}},
    "alternate": {"url": "/brand/horizontal.svg", "alt": {"en": "Cenk Erpolat", "tr": "Cenk Erpolat"}},
    "monogram":  {"url": "/brand/monogram.svg",   "alt": {"en": "CE monogram", "tr": "CE monogramı"}},
    "mobile":    {"url": "/brand/compact.svg",    "alt": {"en": "Cenk Erpolat", "tr": "Cenk Erpolat"}},
    "favicon":   {"url": "/brand/favicon.svg"},
    "avatar":    {"url": "/brand/avatar.svg"},
    "watermark": {"url": "/brand/watermark.svg"}
  },
  "nav_logo": "monogram",
  "nav_logo_height": {"desktop": 34, "mobile": 30},
  "nav_logo_placement": "left",
  "show_name_in_nav": true
}$json$::jsonb),

('theme', $json${
  "colors": {
    "black": "#0A0A0A", "charcoal": "#141414", "graphite": "#2A2A2A",
    "offwhite": "#EDEBE6", "silver": "#A8A9AD", "accent": "#A9805B", "muted": "#8E8E8E"
  },
  "fonts": {"display": "Archivo", "body": "Manrope", "mono": "JetBrains Mono"},
  "display_width": 125,
  "sizes": {"hero_max": 168, "h2_max": 96, "body": 16},
  "weights": {"display": 800, "body": 400},
  "align": {"hero": "left", "headings": "left"}
}$json$::jsonb),

('homepage', $json${
  "hero": {
    "eyebrow":  {"en": "DJ — ISTANBUL", "tr": "DJ — İSTANBUL"},
    "headline": {"en": "CENK ERPOLAT", "tr": "CENK ERPOLAT"},
    "subtitle": {"en": "Deep House · Afro House · Turkish Reimagined", "tr": "Deep House · Afro House · Turkish Reimagined"},
    "tagline":  {"en": "Curating emotions through sound.", "tr": "Curating emotions through sound."},
    "image": {"url": "/media/hero-cenk-poster.webp", "fx": 50, "fy": 35, "width": 720, "height": 1000,
              "alt": {"en": "Cenk Erpolat performing on Pioneer DJ decks under a single spotlight",
                      "tr": "Cenk Erpolat, tek bir spot ışığı altında Pioneer DJ ekipmanı başında"}},
    "mobile_image": null,
    "video": {"url": "/media/hero-cenk.mp4", "youtube_url": null, "autoplay": true, "fit": "portrait"},
    "overlay": 0.6,
    "cta_primary":   {"label": {"en": "LISTEN NOW", "tr": "ŞİMDİ DİNLE"}, "href": "/music"},
    "cta_secondary": {"label": {"en": "BOOKING", "tr": "BOOKING"}, "href": "/booking"},
    "show_latest_mix": true
  },
  "featured_mix_id": null,
  "sections": [
    {"id": "featured", "visible": true, "title": {"en": "Now playing", "tr": "Şimdi çalıyor"}, "background": null},
    {"id": "music",    "visible": true, "title": {"en": "Music", "tr": "Müzik"}, "background": null,
     "button": {"label": {"en": "FULL LIBRARY", "tr": "TÜM KÜTÜPHANE"}, "href": "/music"}},
    {"id": "video",    "visible": true, "title": {"en": "Video", "tr": "Video"}, "background": null},
    {"id": "about",    "visible": true, "title": {"en": "About", "tr": "Hakkında"}, "background": null,
     "button": {"label": {"en": "READ MORE", "tr": "DEVAMINI OKU"}, "href": "/about"}},
    {"id": "events",   "visible": true, "title": {"en": "Events", "tr": "Etkinlikler"}, "background": null},
    {"id": "booking",  "visible": true, "title": {"en": "Book Cenk Erpolat", "tr": "Cenk Erpolat'ı rezerve edin"}, "background": null,
     "button": {"label": {"en": "SEND AN INQUIRY", "tr": "TALEP GÖNDER"}, "href": "/booking"}}
  ]
}$json$::jsonb),

('navigation', $json${
  "items": [
    {"key": "music",   "label": {"en": "Music",   "tr": "Müzik"},       "href": "/music",   "visible": true},
    {"key": "video",   "label": {"en": "Video",   "tr": "Video"},       "href": "/video",   "visible": true},
    {"key": "about",   "label": {"en": "About",   "tr": "Hakkında"},    "href": "/about",   "visible": true},
    {"key": "events",  "label": {"en": "Events",  "tr": "Etkinlikler"}, "href": "/events",  "visible": true},
    {"key": "booking", "label": {"en": "Booking", "tr": "Booking"},     "href": "/booking", "visible": true},
    {"key": "contact", "label": {"en": "Contact", "tr": "İletişim"},    "href": "/contact", "visible": true}
  ],
  "social": [
    {"platform": "instagram",  "url": ""},
    {"platform": "soundcloud", "url": ""},
    {"platform": "mixcloud",   "url": ""},
    {"platform": "youtube",    "url": ""},
    {"platform": "spotify",    "url": ""},
    {"platform": "tiktok",     "url": ""}
  ],
  "footer": {
    "tagline": {"en": "CURATING EMOTIONS THROUGH SOUND.", "tr": "CURATING EMOTIONS THROUGH SOUND."},
    "copyright": "© {year} CENK ERPOLAT"
  }
}$json$::jsonb),

('about', $json${
  "quote": {"en": "Recognized by the music.\nRemembered for the sound.", "tr": "Müziğiyle tanınan.\nSesiyle hatırlanan."},
  "short_bio": {
    "en": "Istanbul-based selector working across deep house, afro house and reimagined Turkish sounds. Every set is built on one discipline: the right record, at the right moment, in the right flow.",
    "tr": "Deep house, afro house ve yeniden yorumlanmış Türk sesleri arasında çalışan İstanbul merkezli bir seçici. Her set tek bir disipline dayanır: doğru plak, doğru anda, doğru akışta."
  },
  "long_bio": {"en": "", "tr": ""},
  "image": null,
  "gallery": []
}$json$::jsonb),

('contact', $json${
  "booking_email": "",
  "general_email": "",
  "phone": "",
  "location": {"en": "Istanbul, Türkiye", "tr": "İstanbul, Türkiye"},
  "booking_intro": {
    "en": "Clubs, festivals, private events and brand experiences. Share the date, city and venue — the management team replies personally.",
    "tr": "Kulüpler, festivaller, özel etkinlikler ve marka deneyimleri. Tarih, şehir ve mekânı paylaşın; yönetim ekibi size kişisel olarak dönüş yapar."
  }
}$json$::jsonb),

('seo', $json${
  "title": {"en": "Cenk Erpolat — Electronic Music Artist", "tr": "Cenk Erpolat — Elektronik Müzik Sanatçısı"},
  "description": {
    "en": "Official website of Cenk Erpolat, Istanbul-based electronic music artist. Deep house, afro house and Turkish reimagined mixes.",
    "tr": "İstanbul merkezli elektronik müzik sanatçısı Cenk Erpolat'ın resmi web sitesi. Deep house, afro house ve Turkish Reimagined mixleri."
  },
  "og_image": null
}$json$::jsonb)
)
, ins as (
  insert into public.site_settings (key, value) select key, value from defaults
  on conflict (key) do nothing
)
insert into public.site_settings_draft (key, value) select key, value from defaults
on conflict (key) do nothing;

insert into public.genres (slug, name, tagline, genre_label, sort) values
 ('deep-frequency',
  '{"en":"DEEP FREQUENCY","tr":"DEEP FREQUENCY"}',
  '{"en":"Deep house mixes","tr":"Deep house mixleri"}',
  '{"en":"Deep House","tr":"Deep House"}', 1),
 ('afro-journey',
  '{"en":"AFRO JOURNEY","tr":"AFRO JOURNEY"}',
  '{"en":"Afro house mixes","tr":"Afro house mixleri"}',
  '{"en":"Afro House","tr":"Afro House"}', 2),
 ('turkish-reimagined',
  '{"en":"TURKISH REIMAGINED","tr":"TURKISH REIMAGINED"}',
  '{"en":"Electronic reinterpretations & authorized remixes","tr":"Elektronik yeniden yorumlar ve lisanslı remixler"}',
  '{"en":"Turkish Remix","tr":"Türkçe Remix"}', 3)
on conflict (slug) do nothing;
