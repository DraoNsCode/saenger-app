-- Wer einem Sänger ein neues Passwort geben darf (Funktion passwort-setzen; Daniel, 25.12.2026).
-- Eintragen nur im SQL-Editor: insert into public.leitung (user_id) select id from auth.users where email = '…';
create table public.leitung (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.leitung enable row level security;
revoke all on public.leitung from anon, authenticated;
grant select on public.leitung to authenticated;
grant select on public.leitung to service_role;
-- Jeder sieht höchstens die eigene Zeile. Daran erkennt die App, ob sie den Knopf zeigt.
create policy "Eigene Zeile lesen" on public.leitung for select to authenticated using ((select auth.uid()) = user_id);
