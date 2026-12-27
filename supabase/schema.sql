-- Lingua v3 — Schéma Supabase (Auth + synchronisation de la progression)
-- À exécuter une seule fois dans : Supabase Dashboard -> SQL Editor -> New query

create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  schema_version integer not null default 3,
  progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Mise à jour automatique de updated_at
create or replace function public.set_user_progress_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_progress_updated_at on public.user_progress;
create trigger trg_user_progress_updated_at
  before update on public.user_progress
  for each row
  execute function public.set_user_progress_updated_at();

-- Accès Data API pour les utilisateurs connectés uniquement (principe du moindre privilège)
revoke all on public.user_progress from public, anon, authenticated;
grant select, insert, update, delete on public.user_progress to authenticated;

-- Limite de taille et validation de forme sur le JSONB stocké (512 Ko max)
alter table public.user_progress drop constraint if exists chk_user_progress_payload;
alter table public.user_progress
  add constraint chk_user_progress_payload
  check (jsonb_typeof(progress) = 'object' and pg_column_size(progress) <= 524288);

-- Row Level Security : chaque utilisateur n'accède qu'à sa propre progression
alter table public.user_progress enable row level security;

drop policy if exists "Users can read own progress" on public.user_progress;
create policy "Users can read own progress"
  on public.user_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own progress" on public.user_progress;
create policy "Users can insert own progress"
  on public.user_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own progress" on public.user_progress;
create policy "Users can update own progress"
  on public.user_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own progress" on public.user_progress;
create policy "Users can delete own progress"
  on public.user_progress
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
