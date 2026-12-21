import test from 'node:test';
import assert from 'node:assert/strict';
import { iniciativa } from '../src/lib/ficha.js';
import { calcularIniciativa } from '../src/regras/calculos.js';
import { TENDENCIAS } from '../src/data/tendencias.js';

test('iniciativa = Destreza (atributo) + Momento (perícia)', () => {
  assert.equal(calcularIniciativa(2, 3), 5);
  assert.equal(calcularIniciativa(-1, 4), 3);
  assert.equal(iniciativa({ atributos: { destreza: 3 }, pericias: { momento: 2 } }), 5);
  assert.equal(iniciativa({ atributos: {}, pericias: {} }), 0); // ficha vazia: nada de "5 +" fixo
});

test('Coringa secundário (Naipe indefinido, livro 1.1): +1 de bônus acumulando ao trocar de atributo', () => {
  const coringa = TENDENCIAS.find((t) => t.id === 'coringa');
  assert.match(coringa.passiva_secundaria.texto, /atributo diferente/);
});

test('Domínio rola Controle + Posse (não Destreza + Agilidade)', async () => {
  const { JOGADAS } = await import('../src/data/jogadas.js');
  const { PERICIAS } = await import('../src/data/pericias.js');
  const { ATRIBUTOS } = await import('../src/data/atributos.js');
  const dominio = Object.values(JOGADAS).flat().find((j) => j.id === 'dominio');
  assert.equal(dominio.pericia, 'posse');
  const atributo = ATRIBUTOS.find((a) => a.id === PERICIAS.find((p) => p.id === dominio.pericia).atributo);
  assert.equal(atributo.nome, 'Controle');
});
