import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMACOES, buscarFormacao, avaliarFormacao } from '../src/data/formacoes.js';

const time = (pos, ego = 0) => pos.map((p, i) => ({ id: `j${i}`, pos: p, ego }));

test('formações: as 6 do livro existem e têm habilidade de capitão e condições', () => {
  assert.deepEqual(FORMACOES.map((f) => f.id), ['berserk', 'britania', 'azure', 'coelho', 'adepta', 'imperio']);
  FORMACOES.forEach((f) => { assert.ok(f.capitao.nome && f.capitao.texto); assert.equal(f.condicoes.length, 3); });
});

test('Berserk: capitão atacante, só 1 atacante e 2 zagueiros', () => {
  const b = buscarFormacao('berserk');
  const bom = time(['goleiro', 'zaga', 'zaga', 'meio', 'ataque']);
  const r = avaliarFormacao(b, bom, 'j4');
  assert.deepEqual(r.map((x) => x.ok), [true, true, true]);
  assert.deepEqual(avaliarFormacao(b, bom, 'j3').map((x) => x.ok), [false, true, true]);
  assert.equal(avaliarFormacao(b, bom, '')[0].ok, null, 'sem capitão escolhido ainda não dá para dizer');
  assert.equal(avaliarFormacao(b, time(['zaga', 'zaga', 'ataque', 'ataque']), 'j2')[1].ok, false);
});

test('Britânia: só 1 jogador com Ego +3 ou mais; Império aceita capitão de qualquer posição', () => {
  const br = buscarFormacao('britania');
  const jogadores = [{ id: 'a', pos: 'lateral', ego: 3 }, { id: 'b', pos: 'lateral', ego: 1 }, { id: 'c', pos: 'meio', ego: 2 }];
  assert.deepEqual(avaliarFormacao(br, jogadores, 'a').map((x) => x.ok), [true, true, true]);
  assert.equal(avaliarFormacao(br, [...jogadores, { id: 'd', pos: 'ataque', ego: 4 }], 'a')[1].ok, false);
  const im = buscarFormacao('imperio');
  const t = time(['ataque', 'ataque', 'zaga', 'meio']);
  assert.deepEqual(avaliarFormacao(im, t, 'j3').map((x) => x.ok), [true, true, true]);
});
