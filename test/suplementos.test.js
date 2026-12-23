import test from 'node:test';
import assert from 'node:assert/strict';
import { campanhaPermite, suplementosDaCampanha, suplementosFaltando } from '../src/lib/suplementos.js';

const ID = 'cavalaria_inglesa';

test('ficha sem mesa não tem restrição de suplemento', () => {
  assert.deepEqual(suplementosFaltando([ID], null), []);
  assert.equal(campanhaPermite(null, ID), true);
});

test('mesa sem o suplemento bloqueia a ficha que o usa', () => {
  assert.deepEqual(suplementosFaltando([ID], { suplementos: [] }), [ID]);
  assert.deepEqual(suplementosFaltando([ID], {}), [ID]); // coluna ainda não existe no banco
  assert.equal(campanhaPermite({ suplementos: [] }, ID), false);
});

test('mesa com o suplemento aceita a ficha; ficha sem suplemento entra em qualquer mesa', () => {
  assert.deepEqual(suplementosFaltando([ID], { suplementos: [ID] }), []);
  assert.deepEqual(suplementosFaltando([], { suplementos: [] }), []);
  assert.deepEqual(suplementosFaltando(undefined, { suplementos: [] }), []);
});

test('ids desconhecidos são ignorados', () => {
  assert.deepEqual(suplementosDaCampanha({ suplementos: [ID, 'inexistente'] }), [ID]);
  assert.deepEqual(suplementosFaltando(['inexistente'], { suplementos: [] }), []);
});

test('Ápice da Mente: registrado, com armas e modulares que apontam para armas existentes', async () => {
  const { SUPLEMENTOS, armasDisponiveis, habilidadesModulares } = await import('../src/lib/suplementos.js');
  const { ARMAS } = await import('../src/data/armas.js');
  const id = 'apice_da_mente';
  assert.ok(SUPLEMENTOS[id]);
  assert.equal(SUPLEMENTOS[id].formacoes.length, 6);
  for (const arma of Object.keys(SUPLEMENTOS[id].modulares)) assert.ok(ARMAS.some((a) => a.id === arma), arma);
  assert.ok(!armasDisponiveis({ suplementos: [] }).some((a) => a.suplemento === id));
  assert.equal(armasDisponiveis({ suplementos: [id] }).filter((a) => a.suplemento === id).length, 2);
  const muralha = ARMAS.find((a) => a.id === 'muralha_tenaz');
  assert.equal(habilidadesModulares(muralha, { suplementos: [] }).length, 0);
  assert.equal(habilidadesModulares(muralha, { suplementos: [id] }).length, 1);
});
