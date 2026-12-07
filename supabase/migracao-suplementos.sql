-- Fórmula do Ego — suplementos por mesa. ADITIVA: só acrescenta; pode rodar quantas vezes quiser.
-- Rode no SQL Editor do Supabase ANTES de publicar a atualização que usa isto.
--
-- Regra: uma ficha que usa um suplemento (ex.: cavalaria_inglesa) só pode estar numa campanha (mesa)
-- que também tenha esse suplemento habilitado pelo mestre. O site avisa o jogador/mestre, e os
-- gatilhos abaixo garantem a regra no próprio banco (mesmo que alguém tente burlar o site).

-- 1) Colunas (a das fichas pode já existir)
alter table fichas    add column if not exists suplementos jsonb not null default '[]';
alter table campanhas add column if not exists suplementos jsonb not null default '[]';

-- 2) Ficha → campanha: todo suplemento da ficha precisa estar habilitado na campanha
create or replace function checar_suplementos_da_ficha() returns trigger
language plpgsql as $$
declare
  habilitados jsonb;
  faltando text;
begin
  if new.campanha_id is null then return new; end if;
  select coalesce(suplementos, '[]'::jsonb) into habilitados from campanhas where id = new.campanha_id;
  select string_agg(s, ', ') into faltando
    from jsonb_array_elements_text(coalesce(new.suplementos, '[]'::jsonb)) as s
   where not (coalesce(habilitados, '[]'::jsonb) @> jsonb_build_array(s));
  if faltando is not null then
    raise exception 'Esta ficha usa o suplemento (%) que a campanha não habilitou.', faltando;
  end if;
  return new;
end $$;

drop trigger if exists fichas_checa_suplementos on fichas;
create trigger fichas_checa_suplementos
  before insert or update of campanha_id, suplementos on fichas
  for each row execute function checar_suplementos_da_ficha();

-- 3) Campanha: não dá para desabilitar um suplemento que ainda há ficha usando
create or replace function checar_suplementos_da_campanha() returns trigger
language plpgsql as $$
declare
  em_uso text;
begin
  select string_agg(distinct f.nome_personagem, ', ') into em_uso
    from fichas f
   where f.campanha_id = new.id
     and exists (
       select 1 from jsonb_array_elements_text(coalesce(f.suplementos, '[]'::jsonb)) as s
        where not (coalesce(new.suplementos, '[]'::jsonb) @> jsonb_build_array(s))
     );
  if em_uso is not null then
    raise exception 'Há fichas usando um suplemento que você tirou da mesa: %.', em_uso;
  end if;
  return new;
end $$;

drop trigger if exists campanhas_checa_suplementos on campanhas;
create trigger campanhas_checa_suplementos
  before update of suplementos on campanhas
  for each row execute function checar_suplementos_da_campanha();
