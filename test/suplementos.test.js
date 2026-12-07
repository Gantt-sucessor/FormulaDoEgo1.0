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
