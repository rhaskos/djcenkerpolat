-- =====================================================================
-- CENK ERPOLAT — database schema, security and storage
-- Run once on a fresh Supabase project (SQL editor or `supabase db push`).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. PROFILES, ROLES AND PERMISSIONS
-- ---------------------------------------------------------------------
-- role: manager  = career manager, full access
--       artist   = simplified access, controlled by `permissions`
--       pending  = signed up / invited but not yet given access
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  role        text not null default 'pending' check (role in ('manager','artist','pending')),
  permissions jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Permission keys (artist only; managers implicitly have all):
--   music, publish, videos, events, media, profile, stats, calendar, bookings, site
create or replace function public.app_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_manager() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.app_role() = 'manager', false)
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.app_role() in ('manager','artist'), false)
$$;

create or replace function public.has_perm(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_manager() or exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'artist'
      and coalesce((permissions ->> p)::boolean, false)
  )
$$;

-- New auth user → profile. The very first user becomes manager;
-- everybody else starts as `pending` until a manager grants a role.
-- User-supplied signup metadata is NEVER trusted for the role.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role, permissions)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    case when exists (select 1 from public.profiles where role = 'manager') then 'pending' else 'manager' end,
    '{}'::jsonb
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- Only managers (or the service role) may change roles/permissions,
-- and the last manager can never be demoted.
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.role is distinct from old.role or new.permissions is distinct from old.permissions) then
    if auth.uid() is not null and not public.is_manager() then
      raise exception 'Only a manager can change roles or permissions';
    end if;
    if old.role = 'manager' and new.role <> 'manager'
       and (select count(*) from public.profiles where role = 'manager') <= 1 then
      raise exception 'At least one manager must remain';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

alter table public.profiles enable row level security;
create policy "profiles: read own or staff reads all" on public.profiles
  for select using (id = auth.uid() or public.is_staff());
create policy "profiles: update own or manager" on public.profiles
  for update using (id = auth.uid() or public.is_manager())
  with check (id = auth.uid() or public.is_manager());
create policy "profiles: manager deletes" on public.profiles
  for delete using (public.is_manager() and id <> auth.uid());

-- ---------------------------------------------------------------------
-- 2. SITE SETTINGS (central brand system) — draft + published
-- ---------------------------------------------------------------------
-- keys: brand, theme, homepage, navigation, about, contact, seo
create table public.site_settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.site_settings_draft (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);

alter table public.site_settings enable row level security;
alter table public.site_settings_draft enable row level security;

create policy "settings: public read" on public.site_settings for select using (true);
-- writes to the live table only happen through publish_settings()

create policy "draft: staff read" on public.site_settings_draft
  for select using (public.is_staff());
create policy "draft: write" on public.site_settings_draft
  for insert with check (public.has_perm('site') or (key = 'about' and public.has_perm('profile')));
create policy "draft: update" on public.site_settings_draft
  for update using (public.has_perm('site') or (key = 'about' and public.has_perm('profile')))
  with check (public.has_perm('site') or (key = 'about' and public.has_perm('profile')));

-- Publish draft → live. Managers publish anything; an artist with
-- `publish` may publish the keys he is allowed to edit.
create or replace function public.publish_settings(p_keys text[]) returns void
language plpgsql security definer set search_path = public as $$
declare k text;
begin
  foreach k in array p_keys loop
    if not (public.is_manager()
            or (public.has_perm('publish') and (public.has_perm('site') or (k = 'about' and public.has_perm('profile'))))) then
      raise exception 'Not allowed to publish %', k;
    end if;
    insert into public.site_settings (key, value, updated_at)
      select key, value, now() from public.site_settings_draft where key = k
    on conflict (key) do update set value = excluded.value, updated_at = now();
  end loop;
end $$;

-- Throw away unpublished changes
create or replace function public.discard_settings_draft(p_keys text[]) returns void
language plpgsql security definer set search_path = public as $$
declare k text;
begin
  if not public.has_perm('site') and not public.has_perm('profile') then
    raise exception 'Not allowed';
  end if;
  foreach k in array p_keys loop
    if not (public.has_perm('site') or (k = 'about' and public.has_perm('profile'))) then
      raise exception 'Not allowed to discard %', k;
    end if;
    update public.site_settings_draft d set value = s.value, updated_at = now(), updated_by = auth.uid()
      from public.site_settings s where s.key = d.key and d.key = k;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 3. MEDIA LIBRARY
-- ---------------------------------------------------------------------
create table public.media_assets (
  id          uuid primary key default gen_random_uuid(),
  path        text not null unique,            -- path inside the `media` bucket
  public_url  text not null,
  kind        text not null check (kind in ('image','video','document')),
  mime        text,
  size_bytes  bigint,
  width       int,
  height      int,
  title       text,
  alt         jsonb not null default '{}'::jsonb,   -- {en, tr}
  category    text not null default 'general' check (category in
                ('artist','performance','short_video','cover','promo','press','event','brand','background','general')),
  focal_x     numeric not null default 50 check (focal_x between 0 and 100),
  focal_y     numeric not null default 50 check (focal_y between 0 and 100),
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index media_assets_category_idx on public.media_assets (category, created_at desc);

alter table public.media_assets enable row level security;
create policy "media: public read" on public.media_assets for select using (true);
create policy "media: insert" on public.media_assets for insert
  with check (public.has_perm('media') or public.has_perm('music'));
create policy "media: update" on public.media_assets for update
  using (public.has_perm('media') or (public.has_perm('music') and created_by = auth.uid()));
create policy "media: delete" on public.media_assets for delete
  using (public.has_perm('media'));

-- Storage bucket (public read, staff write)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 209715200,
        array['image/jpeg','image/png','image/webp','image/avif','image/svg+xml','image/gif',
              'image/x-icon','image/vnd.microsoft.icon','video/mp4','video/webm','application/pdf'])
on conflict (id) do nothing;

create policy "media bucket: public read" on storage.objects
  for select using (bucket_id = 'media');
create policy "media bucket: staff upload" on storage.objects
  for insert with check (bucket_id = 'media' and (public.has_perm('media') or public.has_perm('music')));
create policy "media bucket: staff update" on storage.objects
  for update using (bucket_id = 'media' and public.has_perm('media'));
create policy "media bucket: staff delete" on storage.objects
  for delete using (bucket_id = 'media' and public.has_perm('media'));

-- ---------------------------------------------------------------------
-- 4. MUSIC
-- ---------------------------------------------------------------------
create table public.genres (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name        jsonb not null,                  -- {en, tr}  e.g. DEEP FREQUENCY
  tagline     jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  genre_label jsonb not null default '{}'::jsonb, -- {en: 'Deep House'}
  cover_url   text,
  cover_media_id uuid references public.media_assets(id) on delete set null,
  sort        int not null default 0,
  visible     boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.mixes (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title            jsonb not null,               -- {en, tr}
  description      jsonb not null default '{}'::jsonb,
  genre_id         uuid references public.genres(id) on delete set null,
  artwork_url      text,
  artwork_media_id uuid references public.media_assets(id) on delete set null,
  artwork_alt      jsonb not null default '{}'::jsonb,
  duration_seconds int check (duration_seconds is null or duration_seconds between 0 and 86400),
  release_date     date,
  is_featured      boolean not null default false,
  status           text not null default 'draft' check (status in ('draft','published')),
  links            jsonb not null default '{}'::jsonb,
  -- {spotify, soundcloud, youtube, apple_music, mixcloud, beatport}
  owner_id         uuid references public.profiles(id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index mixes_public_idx on public.mixes (status, release_date desc);

-- Publishing / featuring needs the `publish` permission
create or replace function public.guard_mix_publish() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.has_perm('publish') then
    if tg_op = 'INSERT' and (new.status = 'published' or new.is_featured) then
      raise exception 'Publishing requires approval from the manager';
    end if;
    if tg_op = 'UPDATE' and (new.status is distinct from old.status or new.is_featured is distinct from old.is_featured) then
      raise exception 'Publishing requires approval from the manager';
    end if;
  end if;
  if tg_op = 'INSERT' and new.owner_id is null then new.owner_id := auth.uid(); end if;
  new.updated_at := now();
  return new;
end $$;
create trigger mixes_guard before insert or update on public.mixes
  for each row execute function public.guard_mix_publish();

alter table public.genres enable row level security;
alter table public.mixes enable row level security;

create policy "genres: public read" on public.genres for select using (visible or public.is_staff());
create policy "genres: manage" on public.genres for all
  using (public.has_perm('site')) with check (public.has_perm('site'));

create policy "mixes: public read published" on public.mixes for select
  using ((status = 'published' and (release_date is null or release_date <= current_date)) or public.has_perm('music'));
create policy "mixes: insert" on public.mixes for insert with check (public.has_perm('music'));
create policy "mixes: update" on public.mixes for update
  using (public.is_manager() or (public.has_perm('music') and (owner_id = auth.uid() or owner_id is null)))
  with check (public.has_perm('music'));
create policy "mixes: delete" on public.mixes for delete
  using (public.is_manager() or (public.has_perm('music') and owner_id = auth.uid() and status = 'draft'));

-- ---------------------------------------------------------------------
-- 5. VIDEOS
-- ---------------------------------------------------------------------
create table public.videos (
  id             uuid primary key default gen_random_uuid(),
  title          jsonb not null,
  description    jsonb not null default '{}'::jsonb,
  category       text not null default 'performance' check (category in
                   ('performance','studio','promo','music_video','short')),
  youtube_url    text,
  video_url      text,                -- uploaded file (media bucket)
  thumbnail_url  text,
  thumbnail_media_id uuid references public.media_assets(id) on delete set null,
  status         text not null default 'draft' check (status in ('draft','published')),
  is_featured    boolean not null default false,
  sort           int not null default 0,
  published_at   date,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (youtube_url is not null or video_url is not null)
);
alter table public.videos enable row level security;
create policy "videos: public read" on public.videos for select
  using (status = 'published' or public.has_perm('videos'));
create policy "videos: write" on public.videos for all
  using (public.has_perm('videos')) with check (public.has_perm('videos'));

-- ---------------------------------------------------------------------
-- 6. EVENTS — real records only
-- ---------------------------------------------------------------------
create table public.events (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  starts_at   timestamptz not null,
  venue       text not null,
  city        text not null,
  country     text not null,
  poster_url  text,
  poster_media_id uuid references public.media_assets(id) on delete set null,
  ticket_url  text,
  status      text not null default 'announced' check (status in ('announced','sold_out','cancelled','postponed')),
  published   boolean not null default false,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index events_starts_idx on public.events (starts_at);
alter table public.events enable row level security;
create policy "events: public read" on public.events for select
  using (published or public.has_perm('events'));
create policy "events: write" on public.events for all
  using (public.has_perm('events')) with check (public.has_perm('events'));

-- ---------------------------------------------------------------------
-- 7. BOOKING INQUIRIES
-- ---------------------------------------------------------------------
create table public.bookings (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 120),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  phone       text check (phone is null or char_length(phone) <= 40),
  organization text check (organization is null or char_length(organization) <= 160),
  event_type  text check (event_type is null or char_length(event_type) <= 80),
  event_date  date,
  venue       text check (venue is null or char_length(venue) <= 160),
  city        text check (city is null or char_length(city) <= 120),
  country     text check (country is null or char_length(country) <= 120),
  budget      text check (budget is null or char_length(budget) <= 80),
  message     text not null check (char_length(message) between 10 and 5000),
  locale      text,
  status      text not null default 'new' check (status in ('new','in_review','negotiating','confirmed','declined','archived')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create table public.booking_notes (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references public.bookings(id) on delete cascade,
  author_id   uuid references public.profiles(id) on delete set null,
  body        text not null check (char_length(body) between 1 and 5000),
  created_at  timestamptz not null default now()
);
alter table public.bookings enable row level security;
alter table public.booking_notes enable row level security;
-- Anyone may submit an inquiry (status is forced to 'new')
create policy "bookings: public insert" on public.bookings for insert
  with check (status = 'new');
create policy "bookings: staff read" on public.bookings for select using (public.has_perm('bookings'));
create policy "bookings: staff update" on public.bookings for update
  using (public.has_perm('bookings')) with check (public.has_perm('bookings'));
create policy "bookings: manager delete" on public.bookings for delete using (public.is_manager());
create policy "booking_notes: staff" on public.booking_notes for all
  using (public.has_perm('bookings')) with check (public.has_perm('bookings') and author_id = auth.uid());

-- ---------------------------------------------------------------------
-- 8. ANALYTICS (first-party, anonymous; never fabricated)
-- ---------------------------------------------------------------------
create table public.page_views (
  id           bigserial primary key,
  path         text not null check (char_length(path) <= 300),
  locale       text check (locale in ('en','tr')),
  visitor_hash text check (char_length(visitor_hash) <= 64),
  referrer_host text check (char_length(referrer_host) <= 200),
  created_at   timestamptz not null default now()
);
create index page_views_created_idx on public.page_views (created_at);
create index page_views_path_idx on public.page_views (path, created_at);

create table public.link_clicks (
  id           bigserial primary key,
  mix_id       uuid references public.mixes(id) on delete set null,
  platform     text not null check (platform in
                 ('spotify','soundcloud','youtube','apple_music','mixcloud','beatport','instagram','tiktok','facebook','x','other')),
  source_path  text check (char_length(source_path) <= 300),
  visitor_hash text check (char_length(visitor_hash) <= 64),
  created_at   timestamptz not null default now()
);
create index link_clicks_created_idx on public.link_clicks (created_at);

alter table public.page_views enable row level security;
alter table public.link_clicks enable row level security;
create policy "page_views: public insert" on public.page_views for insert with check (true);
create policy "page_views: stats read" on public.page_views for select using (public.has_perm('stats'));
create policy "link_clicks: public insert" on public.link_clicks for insert with check (true);
create policy "link_clicks: stats read" on public.link_clicks for select using (public.has_perm('stats'));

-- Manually entered social statistics (only real numbers from the platforms)
create table public.social_stats (
  id         uuid primary key default gen_random_uuid(),
  month      date not null,                       -- first day of month
  platform   text not null,
  followers  int check (followers is null or followers >= 0),
  posts      int check (posts is null or posts >= 0),
  reach      int check (reach is null or reach >= 0),
  notes      text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (month, platform)
);
alter table public.social_stats enable row level security;
create policy "social_stats: read" on public.social_stats for select using (public.has_perm('stats'));
create policy "social_stats: manager write" on public.social_stats for all
  using (public.is_manager()) with check (public.is_manager());

-- Dashboard / report numbers, computed from real rows only
create or replace function public.stats_overview(p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.has_perm('stats') then raise exception 'Not allowed'; end if;
  select jsonb_build_object(
    'visits', (select count(*) from page_views where created_at >= p_from and created_at < p_to),
    'unique_visitors', (select count(distinct visitor_hash) from page_views
                          where created_at >= p_from and created_at < p_to and visitor_hash is not null),
    'clicks_total', (select count(*) from link_clicks where created_at >= p_from and created_at < p_to),
    'clicks_by_platform', coalesce((select jsonb_object_agg(platform, n) from (
        select platform, count(*) n from link_clicks
        where created_at >= p_from and created_at < p_to group by platform) t), '{}'::jsonb),
    'top_pages', coalesce((select jsonb_agg(t) from (
        select path, count(*) as views from page_views
        where created_at >= p_from and created_at < p_to
        group by path order by views desc limit 8) t), '[]'::jsonb),
    'top_mixes', coalesce((select jsonb_agg(t) from (
        select m.id, m.slug, m.title,
          (select count(*) from page_views pv where pv.path in ('/en/music/' || m.slug, '/tr/music/' || m.slug)
             and pv.created_at >= p_from and pv.created_at < p_to) as views,
          (select count(*) from link_clicks lc where lc.mix_id = m.id
             and lc.created_at >= p_from and lc.created_at < p_to) as clicks
        from mixes m
        order by views desc, clicks desc limit 6) t where t.views > 0 or t.clicks > 0), '[]'::jsonb),
    'daily', coalesce((select jsonb_agg(t order by t.day) from (
        select d::date as day,
          (select count(*) from page_views pv where pv.created_at >= d and pv.created_at < d + interval '1 day') as visits
        from generate_series(date_trunc('day', p_from), date_trunc('day', p_to - interval '1 second'), interval '1 day') d) t), '[]'::jsonb),
    'referrers', coalesce((select jsonb_agg(t) from (
        select referrer_host, count(*) n from page_views
        where created_at >= p_from and created_at < p_to and referrer_host is not null
        group by referrer_host order by n desc limit 8) t), '[]'::jsonb)
  ) into result;
  return result;
end $$;

-- ---------------------------------------------------------------------
-- 9. ARTIST MANAGEMENT CENTER
-- ---------------------------------------------------------------------
create table public.content_items (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  kind         text not null default 'video' check (kind in ('video','short','photo','release','post','other')),
  status       text not null default 'IDEA' check (status in ('IDEA','IN_PRODUCTION','READY','PUBLISHED')),
  planned_date date,
  platform     text,
  caption      text,
  notes        text,
  assignee_id  uuid references public.profiles(id) on delete set null,
  created_by   uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
alter table public.content_items enable row level security;
create policy "content: manager all" on public.content_items for all
  using (public.is_manager()) with check (public.is_manager());
create policy "content: artist read assigned" on public.content_items for select
  using (public.has_perm('calendar') and assignee_id = auth.uid());
create policy "content: artist update assigned" on public.content_items for update
  using (public.has_perm('calendar') and assignee_id = auth.uid())
  with check (public.has_perm('calendar') and assignee_id = auth.uid());

create table public.releases (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  genre_id     uuid references public.genres(id) on delete set null,
  cover_url    text,
  planned_date date,
  links        jsonb not null default '{}'::jsonb,
  description  text,
  status       text not null default 'PLANNED' check (status in ('PLANNED','IN_PRODUCTION','READY','RELEASED')),
  mix_id       uuid references public.mixes(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
alter table public.releases enable row level security;
create policy "releases: manager all" on public.releases for all
  using (public.is_manager()) with check (public.is_manager());
create policy "releases: artist read" on public.releases for select using (public.has_perm('music'));

create table public.goals (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text,
  category     text not null default 'career',
  target_date  date,
  progress     int not null default 0 check (progress between 0 and 100),
  milestones   jsonb not null default '[]'::jsonb,   -- [{title, done}]
  completed_at timestamptz,
  sort         int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
alter table public.goals enable row level security;
create policy "goals: manager all" on public.goals for all
  using (public.is_manager()) with check (public.is_manager());
create policy "goals: artist read" on public.goals for select using (public.has_perm('stats'));

-- updated_at maintenance
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
create trigger t_videos before update on public.videos for each row execute function public.touch_updated_at();
create trigger t_events before update on public.events for each row execute function public.touch_updated_at();
create trigger t_bookings before update on public.bookings for each row execute function public.touch_updated_at();
create trigger t_content before update on public.content_items for each row execute function public.touch_updated_at();
create trigger t_releases before update on public.releases for each row execute function public.touch_updated_at();
create trigger t_goals before update on public.goals for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- 10. ACTIVITY LOG ("recent content updates")
-- ---------------------------------------------------------------------
create table public.activity_log (
  id         bigserial primary key,
  actor_id   uuid references public.profiles(id) on delete set null,
  entity     text not null,
  entity_id  text,
  action     text not null,
  label      text,
  created_at timestamptz not null default now()
);
alter table public.activity_log enable row level security;
create policy "activity: staff read" on public.activity_log for select using (public.is_staff());

create or replace function public.log_activity() returns trigger
language plpgsql security definer set search_path = public as $$
declare j jsonb; lbl text;
begin
  j := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  lbl := coalesce(j -> 'title' ->> 'en', j ->> 'title', j -> 'name' ->> 'en', j ->> 'name', j ->> 'key', j ->> 'path');
  insert into public.activity_log (actor_id, entity, entity_id, action, label)
  values (auth.uid(), tg_table_name, coalesce(j ->> 'id', j ->> 'key'), lower(tg_op), left(lbl, 200));
  return null;
end $$;

create trigger a_mixes after insert or update or delete on public.mixes for each row execute function public.log_activity();
create trigger a_videos after insert or update or delete on public.videos for each row execute function public.log_activity();
create trigger a_events after insert or update or delete on public.events for each row execute function public.log_activity();
create trigger a_media after insert or delete on public.media_assets for each row execute function public.log_activity();
create trigger a_settings after insert or update on public.site_settings for each row execute function public.log_activity();
create trigger a_releases after insert or update or delete on public.releases for each row execute function public.log_activity();
create trigger a_content after insert or update or delete on public.content_items for each row execute function public.log_activity();
