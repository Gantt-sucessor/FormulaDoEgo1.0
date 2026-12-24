-- Fórmula do Ego — foto do card do jogador. ADITIVA: só acrescenta uma coluna; pode rodar quantas vezes quiser.
-- Rode no SQL Editor do Supabase. Sem ela o site continua funcionando: a foto escolhida só fica salva no aparelho.
--
-- A foto é guardada já reduzida pelo site (JPEG pequeno, ~30 a 60 KB) como texto (data URL) nesta coluna.

alter table fichas add column if not exists foto_card text;
