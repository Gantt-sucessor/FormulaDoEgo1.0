import test from 'node:test';
import assert from 'node:assert/strict';
import { ehDono, ehStaff, podeMestrar, fichaVisivel } from '../src/lib/papeis.js';

const mestre = { id: 'm' }; const staff = { id: 's' }; const jogador = { id: 'j' }; const outro = { id: 'o' };
const mesa = { criador_id: 'm', staffs: ['s'], fichas_privadas: false };

test('papéis: dono, staff e jogador', () => {
  assert.ok(ehDono(mesa, mestre)); assert.ok(!ehDono(mesa, staff));
  assert.ok(ehStaff(mesa, staff)); assert.ok(!ehStaff(mesa, jogador));
  assert.ok(podeMestrar(mesa, mestre) && podeMestrar(mesa, staff) && !podeMestrar(mesa, jogador));
  assert.ok(podeMestrar({ criador_id: null }, jogador), 'mesa antiga sem dono continua aberta');
  assert.ok(!ehStaff({ criador_id: 'm' }, staff), 'sem lista de staffs ninguém é staff');
});

test('fichas privadas: jogador só vê a própria; dono e staff veem todas', () => {
  const privada = { ...mesa, fichas_privadas: true };
  const deJogador = { jogador_id: 'j' }; const deOutro = { jogador_id: 'o' };
  assert.ok(fichaVisivel(mesa, jogador, deOutro), 'mesa aberta: todos veem todas');
  assert.ok(fichaVisivel(privada, jogador, deJogador));
  assert.ok(!fichaVisivel(privada, jogador, deOutro));
  assert.ok(fichaVisivel(privada, mestre, deOutro));
  assert.ok(fichaVisivel(privada, staff, deOutro));
  assert.ok(!fichaVisivel(privada, outro, deJogador));
});
