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
