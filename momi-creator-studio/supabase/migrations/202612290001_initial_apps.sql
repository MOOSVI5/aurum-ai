-- MOMI | CREATOR | STUDIO
-- Initial app directory schema. Apply only to the dedicated Creator Studio Supabase project.

create table if not exists public.apps (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(name) between 2 and 70),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  public_url text not null check (public_url ~ '^https?://'),
  category text not null check (category in ('Productivity','Creative','Business','Education','Lifestyle')),
  description text not null check (char_length(description) between 10 and 220),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists apps_public_directory_idx
  on public.apps (category, created_at desc)
  where status = 'approved';

create index if not exists apps_owner_idx
  on public.apps (owner_id, created_at desc);

alter table public.apps alter column owner_id drop not null;

alter table public.apps enable row level security;

grant select on public.apps to anon, authenticated;
grant insert on public.apps to anon, authenticated;
grant update, delete on public.apps to authenticated;

drop policy if exists "Anyone can view approved apps" on public.apps;
create policy "Anyone can view approved apps"
  on public.apps for select
  to anon, authenticated
  using (status = 'approved');

drop policy if exists "Developers can view their own apps" on public.apps;
create policy "Developers can view their own apps"
  on public.apps for select
  to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Anyone can submit apps for review" on public.apps;
create policy "Anyone can submit apps for review"
  on public.apps for insert
  to anon, authenticated
  with check (owner_id is null and status = 'pending');

drop policy if exists "Developers can submit their own apps" on public.apps;
create policy "Developers can submit their own apps"
  on public.apps for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and status = 'pending'
  );

drop policy if exists "Developers can edit pending apps" on public.apps;
create policy "Developers can edit pending apps"
  on public.apps for update
  to authenticated
  using (
    (select auth.uid()) = owner_id
    and status = 'pending'
  )
  with check (
    (select auth.uid()) = owner_id
    and status = 'pending'
  );

drop policy if exists "Developers can delete pending apps" on public.apps;
create policy "Developers can delete pending apps"
  on public.apps for delete
  to authenticated
  using (
    (select auth.uid()) = owner_id
    and status = 'pending'
  );
