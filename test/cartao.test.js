import test from 'node:test';
import assert from 'node:assert/strict';
import { statsDoCartao, overallDe, raridadeDe } from '../src/lib/cartaoJogador.js';

test('card: números de 1 a 99 seguem atributos e perícias', () => {
  const vazio = statsDoCartao({ atributos: {}, pericias: {} });
  assert.equal(vazio.length, 6);
  assert.ok(vazio.every((s) => s.valor === 50));
  const f = { atributos: { potencia: 4 }, pericias: { precisao: 5, trajetoria: 5, especializacao: 5 } };
  const pot = statsDoCartao(f).find((s) => s.id === 'potencia');
  assert.equal(pot.valor, 94); // 50 + 8*4 + 0,8*15
  assert.equal(overallDe(statsDoCartao(f)), 57);
});

test('card: raridade pelo nível', () => {
  assert.equal(raridadeDe(1).nome, 'Bronze');
  assert.equal(raridadeDe(5).nome, 'Ouro');
  assert.equal(raridadeDe(8).nome, 'Lendário');
});
