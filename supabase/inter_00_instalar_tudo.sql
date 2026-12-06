-- Inter 360 · INSTALAÇÃO DO BANCO EM UM PASSO (estrutura + 40 fontes). Cole tudo no SQL Editor do Supabase e clique em Run.
-- Só cria coisas novas com o nome inter_. Não altera nada do Grêmio.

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

-- Inter 360 · Cadastro inicial: 20 sites e 20 canais.
-- Mesmos critérios do app do Grêmio: portais nacionais e gaúchos (o app filtra só o que fala do Inter)
-- + o site e o canal oficiais do clube + os maiores canais de torcedores colorados (tudo deles vale).
-- Os canais já vêm com o id do YouTube: não gasta a cota de busca para localizar.
insert into public.inter_sources (id, kind, name, rank, domain, feed_url) values
  ('ge',         'site', 'ge.globo',               1, 'ge.globo.com',            'https://ge.globo.com/rss/ge/rs/'),
  ('gzh',        'site', 'GZH',                    2, 'gauchazh.clicrbs.com.br', null),
  ('oficial',    'site', 'Site oficial do Inter',  3, 'internacional.com.br',    null),
  ('cpovo',      'site', 'Correio do Povo',        4, 'correiodopovo.com.br',    null),
  ('guaiba',     'site', 'Rádio Guaíba',           5, 'guaiba.com.br',           null),
  ('torcedores', 'site', 'Torcedores.com',         6, 'torcedores.com',          null),
  ('bandrs',     'site', 'Band RS',                7, 'band.com.br',             null),
  ('jc',         'site', 'Jornal do Comércio',     8, 'jornaldocomercio.com',    null),
  ('osul',       'site', 'O Sul',                  9, 'osul.com.br',             null),
  ('lance',      'site', 'Lance!',                10, 'lance.com.br',            null),
  ('espn',       'site', 'ESPN',                  11, 'espn.com.br',             null),
  ('uol',        'site', 'UOL Esporte',           12, 'uol.com.br',              null),
  ('terra',      'site', 'Terra Esportes',        13, 'terra.com.br',            null),
  ('placar',     'site', 'Placar',                14, 'placar.abril.com.br',     null),
  ('gazeta',     'site', 'Gazeta Esportiva',      15, 'gazetaesportiva.com',     null),
  ('cnn',        'site', 'CNN Esportes',          16, 'cnnbrasil.com.br',        null),
  ('folha',      'site', 'Folha Esporte',         17, 'folha.uol.com.br',        null),
  ('estadao',    'site', 'Estadão Esportes',      18, 'estadao.com.br',          null),
  ('goal',       'site', 'Goal Brasil',           19, 'goal.com',                null),
  ('trivela',    'site', 'Trivela',               20, 'trivela.com.br',          null)
on conflict (id) do nothing;

insert into public.inter_sources (id, kind, name, rank, yt_query, yt_channel_id, club_only) values
  ('c_caze',      'canal', 'CazéTV',                    1, 'CazéTV',              'UCZiYbVptd3PVPf4f6eR6UaQ', false),
  ('c_ge',        'canal', 'ge',                        2, 'ge globo esporte',    'UCgCKagVhzGnZcuP9bSMgMCg', false),
  ('c_tnt',       'canal', 'TNT Sports Brasil',         3, 'TNT Sports Brasil',   'UCs-6sCz2LJm1PrWQN4ErsPw', false),
  ('c_espn',      'canal', 'ESPN Brasil',               4, 'ESPN Brasil',         'UCw5-xj3AKqEizC7MvHaIPqA', false),
  ('c_jp',        'canal', 'Jovem Pan Esportes',        5, 'Jovem Pan Esportes',  'UCv-Nx8pSfG_LxbViMz14RWQ', false),
  ('c_sportv',    'canal', 'sportv',                    6, 'sportv',              'UCwu87p766uwEyzG1p8dEMlg', false),
  ('c_uol',       'canal', 'UOL Esporte',               7, 'UOL Esporte',         'UC3KHYFWeB0WimMBfm3NEahQ', false),
  ('c_bands',     'canal', 'BandSports',                8, 'BandSports',          'UCEOMB0FexwjN4ViZTZLFrkQ', false),
  ('sctv',        'canal', 'Inter (canal oficial)',     9, 'Sport Club Internacional', 'UC7hAvFDWwVajRqrI86KCoxA', true),
  ('c_gzh',       'canal', 'GZH',                      10, 'GZH gauchazh',        'UCRC3upGcj_decdPi7JXT7Bg', false),
  ('c_desimp',    'canal', 'Desimpedidos',             11, 'Desimpedidos',        'UCe57AIrJUWuoUS0pJKs1jqQ', false),
  ('c_lance',     'canal', 'Lance!',                   12, 'Lance! TV',           'UCmCHSxqI2jF3leCsMS9q-fg', false),
  ('gabardo',     'canal', 'Canal do Gabardo',         13, 'Canal do Gabardo',    'UCTdrwFad0HRoBq58P91nX1w', false),
  ('c_cpovo',     'canal', 'Correio do Povo',          14, 'Correio do Povo',     'UCphn4Z4L2dGNoh7jz_99EOA', false),
  ('cancha',      'canal', 'Cancha Colorada',          15, 'Cancha Colorada',     'UCVL8pQFy-rJP9ZbkMN8pU-g', true),
  ('c_band',      'canal', 'Band RS',                  16, 'Band RS',             'UC8PdrO-xSiQm7L_PJpDqbrA', false),
  ('torcedor',    'canal', 'Torcedor Colorado',        17, 'Torcedor Colorado',   'UChAtI3_MPlDAZI-u97-9P5Q', true),
  ('c_premiere',  'canal', 'Premiere',                 18, 'Canal Premiere',      'UCgrDarLGHwIkLyR3f7E77TA', false),
  ('c_guaiba',    'canal', 'Rádio Guaíba',             19, 'Rádio Guaíba',        'UCcrwxZP-L12EFr150HTFk3w', false),
  ('barcolorado', 'canal', 'Barcolorado',              20, 'Barcolorado',         'UCoD6a7LSpKo58bGdBRqIQZw', true)
on conflict (id) do nothing;

select count(*) as fontes_do_inter from public.inter_sources;
