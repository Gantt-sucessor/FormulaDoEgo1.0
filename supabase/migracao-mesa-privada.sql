-- Fórmula do Ego — fichas privadas e staffs por mesa. ADITIVA: só acrescenta; pode rodar quantas vezes quiser.
-- Rode no SQL Editor do Supabase ANTES de publicar a atualização que usa isto.

-- 1) Quando ligado, jogadores só veem a própria ficha; dono e staffs veem todas.
alter table campanhas add column if not exists fichas_privadas boolean not null default false;

-- 2) Staffs: ids dos usuários que o mestre escolheu para ver e mexer nas coisas de mestre.
alter table campanhas add column if not exists staffs uuid[] not null default '{}';

-- 3) Tempo real também para a mesa (o jogador percebe na hora que as fichas ficaram privadas).
do $$ begin
  begin alter publication supabase_realtime add table campanhas; exception when others then null; end;
end $$;

-- OBS.: isto controla o que o SITE mostra. O banco do projeto está com acesso aberto (policies "acesso publico"),
-- então quem mexer direto na API ainda conseguiria ler as fichas. Travar isso no banco exige trocar as policies de
-- leitura da tabela fichas (e a ficha compartilhada por link deixa de abrir sem login) — decisão separada.
