-- Inter 360 · Agendamentos próprios (os do Grêmio não são alterados).
-- coletor-inter a cada 10 min (5 min depois do coletor do Grêmio, para não rodarem juntos);
-- aovivo-inter a cada minuto e, durante jogo do Inter, a cada 10 segundos.
-- A senha (x-coletor-secret) é a mesma do Grêmio: é copiada do agendamento dele, sem aparecer aqui.
select cron.unschedule(jobname) from cron.job where jobname in ('coletor-inter', 'jogo-ao-vivo-inter', 'jogo-ao-vivo-inter-10s');
select cron.schedule('coletor-inter', '5-59/10 * * * *',
  (select replace(command, '/functions/v1/coletor''', '/functions/v1/coletor-inter''') from cron.job where jobname = 'coletor-app-gremio'));
select cron.schedule('jogo-ao-vivo-inter', '* * * * *',
  (select replace(command, '/functions/v1/aovivo?', '/functions/v1/aovivo-inter?') from cron.job where jobname = 'jogo-ao-vivo'));
select cron.schedule('jogo-ao-vivo-inter-10s', '10 seconds',
  (select replace(replace(command, '/functions/v1/aovivo?', '/functions/v1/aovivo-inter?'), 'public.matches', 'public.inter_matches') from cron.job where jobname = 'jogo-ao-vivo-10s'));
-- Para parar: select cron.unschedule('coletor-inter'); select cron.unschedule('jogo-ao-vivo-inter'); select cron.unschedule('jogo-ao-vivo-inter-10s');
