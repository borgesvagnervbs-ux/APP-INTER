-- =====================================================================
-- App Inter · Temporadas (2026 e 2027 ao mesmo tempo) — mesma lógica do app do Grêmio
-- Mexe SÓ nas tabelas inter_ (as do Grêmio não são tocadas).
-- SQL Editor > New query > cole tudo > Run. Pode rodar mais de uma vez (não apaga nada).
-- =====================================================================
-- ano de cada classificação (o app só mostra a classificação na temporada certa)
alter table public.inter_standings        add column if not exists season int;
alter table public.inter_standings_live   add column if not exists season int;
alter table public.inter_standings_groups add column if not exists season int;
update public.inter_standings        set season = 2026 where season is null;
update public.inter_standings_live   set season = 2026 where season is null;
update public.inter_standings_groups set season = 2026 where season is null;

-- classificação por temporada (ex.: Gauchão 2026 e Gauchão 2027; Série B 2027)
alter table public.inter_standings_groups alter column season set default (extract(year from now()))::int;
alter table public.inter_standings_groups alter column season set not null;
do $$ begin
  if exists (select 1 from pg_constraint where conname = 'inter_standings_groups_pkey'
             and pg_get_constraintdef(oid) not like '%season%') then
    alter table public.inter_standings_groups drop constraint inter_standings_groups_pkey;
    alter table public.inter_standings_groups add primary key (competition, season, grp, position);
  end if;
end $$;
