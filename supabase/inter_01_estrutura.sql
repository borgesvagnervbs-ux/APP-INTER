-- =====================================================================
-- Inter 360 · Estrutura do banco (no projeto Supabase "GRÊMIO APP", compartilhado com o app do Grêmio)
-- Tudo do Inter tem o prefixo inter_. As tabelas do Grêmio (sem prefixo) só servem de molde e NÃO são alteradas.
-- Pode ser rodado de novo sem estragar nada (só cria o que falta).
-- =====================================================================
do $$
declare t text;
begin
  foreach t in array array['sources','items','matches','user_prefs','live_reminders','standings','standings_groups',
                           'standings_live','br_round','match_notes','alerts','push_subs','busca_cache','app_config'] loop
    if to_regclass('public.inter_' || t) is null then
      -- mesmas colunas, padrões, checagens e índices da tabela do Grêmio (sem os dados)
      execute format('create table public.%I (like public.%I including all)', 'inter_' || t, t);
      execute format('alter table public.%I enable row level security', 'inter_' || t);
    end if;
  end loop;
end $$;

-- nomes neutros (o código do Inter usa is_club e club_only)
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='inter_sources' and column_name='gremio_only') then
    alter table public.inter_sources rename column gremio_only to club_only; end if;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='inter_standings' and column_name='is_gremio') then
    alter table public.inter_standings rename column is_gremio to is_club; end if;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='inter_standings_groups' and column_name='is_gremio') then
    alter table public.inter_standings_groups rename column is_gremio to is_club; end if;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='inter_standings_live' and column_name='is_gremio') then
    alter table public.inter_standings_live rename column is_gremio to is_club; end if;
end $$;

-- numeração própria (não usar as sequências do Grêmio)
create sequence if not exists public.inter_alerts_id_seq owned by public.inter_alerts.id;
alter table public.inter_alerts alter column id set default nextval('public.inter_alerts_id_seq');
create sequence if not exists public.inter_match_notes_id_seq owned by public.inter_match_notes.id;
alter table public.inter_match_notes alter column id set default nextval('public.inter_match_notes_id_seq');

-- ligações entre tabelas
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'inter_items_source_id_fkey') then
    alter table public.inter_items add constraint inter_items_source_id_fkey foreign key (source_id) references public.inter_sources(id) on delete cascade; end if;
  if not exists (select 1 from pg_constraint where conname = 'inter_live_reminders_item_id_fkey') then
    alter table public.inter_live_reminders add constraint inter_live_reminders_item_id_fkey foreign key (item_id) references public.inter_items(id) on delete cascade; end if;
  if not exists (select 1 from pg_constraint where conname = 'inter_live_reminders_user_id_fkey') then
    alter table public.inter_live_reminders add constraint inter_live_reminders_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade; end if;
  if not exists (select 1 from pg_constraint where conname = 'inter_user_prefs_user_id_fkey') then
    alter table public.inter_user_prefs add constraint inter_user_prefs_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade; end if;
end $$;

-- regras de acesso (iguais às do Grêmio): leitura pública do conteúdo; preferências e avisos só do próprio usuário.
-- alerts, push_subs, busca_cache e app_config ficam sem regra = só o servidor acessa.
drop policy if exists "ler fontes" on public.inter_sources;            create policy "ler fontes" on public.inter_sources for select to anon, authenticated using (active);
drop policy if exists "ler itens" on public.inter_items;               create policy "ler itens" on public.inter_items for select to anon, authenticated using (true);
drop policy if exists "ler jogos" on public.inter_matches;             create policy "ler jogos" on public.inter_matches for select to anon, authenticated using (true);
drop policy if exists "ler tabela" on public.inter_standings;          create policy "ler tabela" on public.inter_standings for select to anon, authenticated using (true);
drop policy if exists "ler classificacao" on public.inter_standings_groups; create policy "ler classificacao" on public.inter_standings_groups for select to anon, authenticated using (true);
drop policy if exists "ler tabela ao vivo" on public.inter_standings_live; create policy "ler tabela ao vivo" on public.inter_standings_live for select to anon, authenticated using (true);
drop policy if exists "ler jogos do dia" on public.inter_br_round;     create policy "ler jogos do dia" on public.inter_br_round for select to anon, authenticated using (true);
drop policy if exists "ler comentarios" on public.inter_match_notes;   create policy "ler comentarios" on public.inter_match_notes for select to anon, authenticated using (true);
drop policy if exists "minhas prefs" on public.inter_user_prefs;
create policy "minhas prefs" on public.inter_user_prefs for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "meus avisos" on public.inter_live_reminders;
create policy "meus avisos" on public.inter_live_reminders for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- a chave das notificações é a mesma do Grêmio (mesmo projeto): copia para a configuração do Inter
insert into public.inter_app_config (key, value)
  select key, value from public.app_config where key = 'vapid_private_jwk'
on conflict (key) do nothing;
