import test from 'node:test';
import assert from 'node:assert/strict';
import { chaveEstavel, chaveAoVivo, lembrar } from '../src/lib/sincronia.js';

test('sincronia: a chave não depende da ordem das chaves (o banco reordena o jsonb)', () => {
  assert.equal(chaveEstavel({ a: 1, b: { x: [1, { c: 2, d: 3 }], y: null } }), chaveEstavel({ b: { y: null, x: [1, { d: 3, c: 2 }] }, a: 1 }));
});

test('sincronia: mudança do mestre nos efeitos muda a chave; mudança em outro campo não', () => {
  const base = { folego_atual: 6, pde_atual: 1, pontos_sorte: 0, efeitos_ativos: [{ id: 'exausto', quantidade: 1 }], acoes_gastas: { tatica: false } };
  assert.notEqual(chaveAoVivo(base), chaveAoVivo({ ...base, efeitos_ativos: [] }));
  assert.equal(chaveAoVivo(base), chaveAoVivo({ ...base, nome_personagem: 'outro', nivel: 5 }));
});

test('sincronia: guarda só os últimos envios', () => {
  const l = [];
  for (let i = 0; i < 12; i += 1) lembrar(l, `k${i}`);
  assert.equal(l.length, 8);
  assert.equal(l[0], 'k4');
});
