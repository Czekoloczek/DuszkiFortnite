-- Duszki Czekoloczka: kolekcje zapisane na kontach Discord.
-- Wklej całość w Supabase: SQL Editor, New query, Run. Można uruchomić ponownie, nic się nie zdubluje.

create table if not exists public.kolekcje (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nazwa text not null default '' check (char_length(nazwa) <= 32),
  dane jsonb not null default '{}'::jsonb check (pg_column_size(dane) <= 20000),
  publiczna boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.kolekcje enable row level security;

-- Każdy, kto ma klucz publiczny z konfiguracja.js, może czytać kolekcje oznaczone jako publiczne (do linków na żywo i drużyny),
-- także całą ich listę z nazwami. Właściciel wiersza widzi zawsze swój.
drop policy if exists "kolekcje_odczyt" on public.kolekcje;
create policy "kolekcje_odczyt" on public.kolekcje for select
  using (publiczna or (select auth.uid()) = user_id);

-- Zapisywać i usuwać można tylko własny wiersz.
drop policy if exists "kolekcje_dodanie" on public.kolekcje;
create policy "kolekcje_dodanie" on public.kolekcje for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "kolekcje_zmiana" on public.kolekcje;
create policy "kolekcje_zmiana" on public.kolekcje for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "kolekcje_usuniecie" on public.kolekcje;
create policy "kolekcje_usuniecie" on public.kolekcje for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.kolekcje to anon, authenticated;
grant insert, update, delete on public.kolekcje to authenticated;

-- Czas ostatniej zmiany ustawia baza, nie przeglądarka.
create or replace function public.kolekcje_czas() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists kolekcje_czas on public.kolekcje;
create trigger kolekcje_czas before insert or update on public.kolekcje
  for each row execute function public.kolekcje_czas();
