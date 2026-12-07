-- Miss IndiaNZ (missindianz.co.nz) — initial schema
-- Shared Supabase project: every object here is prefixed `missindianz_` (tables, functions, policies)
-- or `missindianz-` (storage buckets). Nothing here reads, alters or drops another site's objects.
-- Safe to re-run: uses IF NOT EXISTS / ON CONFLICT / DROP POLICY IF EXISTS on our own names only.
-- Uses gen_random_uuid() (built into Postgres 13+), so no extension changes on the shared project.


-- ───────────────────────── Admin allow-list ─────────────────────────
create table if not exists public.missindianz_admins (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);

create or replace function public.missindianz_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.missindianz_admins a
    where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ───────────────────────── Site settings (key/value) ─────────────────────────
create table if not exists public.missindianz_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ───────────────────────── Season key dates & fees ─────────────────────────
create table if not exists public.missindianz_dates (
  id uuid primary key default gen_random_uuid(),
  season int not null,
  label text not null,
  date_text text not null,          -- free text so "TBC" / "Late September" work
  sort int not null default 0
);

create table if not exists public.missindianz_fees (
  id uuid primary key default gen_random_uuid(),
  season int not null,
  label text not null,
  amount_text text not null,
  note text,
  sort int not null default 0
);

-- ───────────────────────── Hall of Fame / archive ─────────────────────────
create table if not exists public.missindianz_events (
  year int primary key,
  title text not null,
  edition text,                     -- e.g. "22nd edition"
  date_text text,
  venue text,
  summary text,
  vimeo_ids text[] not null default '{}',
  cover_image text,
  published boolean not null default true
);

create table if not exists public.missindianz_winners (
  id uuid primary key default gen_random_uuid(),
  year int not null,
  title text not null,              -- "Miss IndiaNZ", "1st Runner-up", "Miss Talent" …
  name text not null,
  city text,
  photo text,
  story text,                       -- achievements since winning
  featured boolean not null default false,
  sort int not null default 0
);

create table if not exists public.missindianz_contestants (
  id uuid primary key default gen_random_uuid(),
  year int not null,
  name text not null,
  photo text,
  sort int not null default 0
);

create table if not exists public.missindianz_people (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('team','judge','alumni')),
  year int,
  name text not null,
  role text,
  bio text,
  photo text,
  sort int not null default 0
);

create table if not exists public.missindianz_gallery (
  id uuid primary key default gen_random_uuid(),
  year text not null,               -- '2025' … or 'archive'
  image_url text not null,
  caption text,
  width int, height int,
  sort int not null default 0
);

create table if not exists public.missindianz_sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tier text not null default 'Supporter',
  logo_url text,
  website text,
  season int,
  active boolean not null default true,
  sort int not null default 0
);

-- ───────────────────────── Submissions (private) ─────────────────────────
create table if not exists public.missindianz_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  season int not null,
  full_name text not null,
  email text not null,
  phone text not null,
  date_of_birth date,
  age int,
  city text not null,
  accomplishments text not null,
  goals text not null,
  motivation text not null,
  social_links text,
  heard_about text,
  photo_paths text[] not null,
  declarations jsonb not null,
  status text not null default 'new' check (status in ('new','shortlisted','audition','finalist','declined','withdrawn')),
  admin_notes text,
  ip_hash text
);
create index if not exists missindianz_applications_season_idx on public.missindianz_applications (season, created_at desc);

create table if not exists public.missindianz_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('contact','sponsorship','volunteer','fashion-forward','nomination')),
  name text not null,
  email text not null,
  phone text,
  organisation text,
  message text not null,
  handled boolean not null default false
);

-- ───────────────────────── Row level security ─────────────────────────
-- Public content: anyone may read; only Miss IndiaNZ admins may write.
-- Submissions: no public access at all. The site's server inserts with the service role key.
do $$
declare t text;
begin
  foreach t in array array['missindianz_settings','missindianz_dates','missindianz_fees','missindianz_events',
                           'missindianz_winners','missindianz_contestants','missindianz_people',
                           'missindianz_gallery','missindianz_sponsors']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_read', t);
    execute format('create policy %I on public.%I for select using (true)', t || '_read', t);
    execute format('drop policy if exists %I on public.%I', t || '_admin_write', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.missindianz_is_admin()) with check (public.missindianz_is_admin())', t || '_admin_write', t);
  end loop;

  foreach t in array array['missindianz_applications','missindianz_enquiries']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_admin_all', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.missindianz_is_admin()) with check (public.missindianz_is_admin())', t || '_admin_all', t);
  end loop;
end $$;

alter table public.missindianz_admins enable row level security;
drop policy if exists missindianz_admins_self on public.missindianz_admins;
create policy missindianz_admins_self on public.missindianz_admins for select to authenticated
  using (email = lower(coalesce(auth.jwt() ->> 'email', '')));

-- ───────────────────────── Storage buckets ─────────────────────────
-- Private: applicant photos (5 MB each, images only). Public: CMS uploads (logos, gallery, proposal PDF).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('missindianz-applications', 'missindianz-applications', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('missindianz-public', 'missindianz-public', true, 26214400, array['image/jpeg','image/png','image/webp','image/svg+xml','application/pdf'])
on conflict (id) do nothing;

drop policy if exists "missindianz_public_admin_write" on storage.objects;
create policy "missindianz_public_admin_write" on storage.objects for all to authenticated
  using (bucket_id = 'missindianz-public' and public.missindianz_is_admin())
  with check (bucket_id = 'missindianz-public' and public.missindianz_is_admin());

drop policy if exists "missindianz_applications_admin_read" on storage.objects;
create policy "missindianz_applications_admin_read" on storage.objects for select to authenticated
  using (bucket_id = 'missindianz-applications' and public.missindianz_is_admin());
-- Applicant uploads go through short-lived signed upload URLs created by the server (service role),
-- so no anon policy is needed on either bucket.
