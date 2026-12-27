import test from 'node:test';
import assert from 'node:assert/strict';
import { statsDoCartao, overallDe, raridadeDe } from '../src/lib/cartaoJogador.js';

test('card: números de 1 a 99 seguem atributos e perícias', () => {
  const vazio = statsDoCartao({ atributos: {}, pericias: {} });
  assert.equal(vazio.length, 6);
  assert.ok(vazio.every((s) => s.valor === 45)); // nível 1: base 45
  const f = { atributos: { potencia: 4 }, pericias: { precisao: 5, trajetoria: 5, especializacao: 5 } };
  const pot = statsDoCartao(f).find((s) => s.id === 'potencia');
  assert.equal(pot.valor, 95); // 45 + 5*4 + 2*15
  assert.equal(overallDe(statsDoCartao(f)), 53);
  // a base sobe 3,5 por nível: o overall cresce com o nível
  assert.ok(overallDe(statsDoCartao({ ...f, nivel: 8 })) > overallDe(statsDoCartao({ ...f, nivel: 1 })) + 20);
});

test('card: raridade pelo nível', () => {
  assert.equal(raridadeDe(1).nome, 'Bronze');
  assert.equal(raridadeDe(5).nome, 'Ouro');
  assert.equal(raridadeDe(8).nome, 'Lendário');
});
