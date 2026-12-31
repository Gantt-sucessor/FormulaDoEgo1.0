import test from 'node:test';
import assert from 'node:assert/strict';
import { contraDj, rolarJogada, resolverJogada } from '../src/regras/dados.js';

test('aplica a desvantagem líquida como dados subtraídos', () => {
  const resultado = rolarJogada({
    valorAtributo: 2,
    valorPericia: 0,
    desvantagens: 1,
    aleatorio: () => 0.5,
  });

  assert.equal(resultado.rolagensDesvantagem.length, 1);
  assert.equal(resultado.resultado, 11);
});

test('vantagem e desvantagem se cancelam', () => {
  const resultado = rolarJogada({
    valorAtributo: 0,
    vantagens: 2,
    desvantagens: 1,
    aleatorio: () => 0.5,
  });

  assert.equal(resultado.rolagensVantagem.length, 1);
  assert.equal(resultado.rolagensDesvantagem.length, 0);
});

test('registra execução absoluta positiva no 12 natural', () => {
  const resultado = rolarJogada({ valorAtributo: 0, aleatorio: () => 0.999 });

  assert.equal(resultado.resultado, 17);
  assert.equal(resultado.execucaoAbsoluta?.tipo, 'positiva');
});

test('compara resultado com DJ', () => {
  assert.equal(contraDj(14, 14), true);
  assert.equal(contraDj(13, 14), false);
});

test('resolve sucesso e margem contra DJ numérica', () => {
  assert.deepEqual(resolverJogada(17, 14), { resolvida: true, sucesso: true, margem: 3, dj: 14 });
  assert.deepEqual(resolverJogada(9, 14), { resolvida: true, sucesso: false, margem: -5, dj: 14 });
});

test('mantém J vs J pendente sem alvo', () => {
  assert.deepEqual(resolverJogada(15, 'J vs J'), { resolvida: false, sucesso: null, margem: null, dj: 'J vs J' });
});

test('Tanque Neurótico: fôlegos máximos usam Músculos no lugar de Constância', async () => {
  const { folegoMaximo } = await import('../src/lib/ficha.js');
  const base = { pericias: { constancia: 1, musculos: 4 }, nivel: 1, efeitos: [] };
  assert.equal(folegoMaximo({ ...base, armaId: 'tanque_neurotico' }), 10);
  assert.equal(folegoMaximo({ ...base, armaId: 'outra' }), 7);
});

test('Incansável como tendência secundária: +2 fôlegos máximos (Katchau!)', async () => {
  const { folegoMaximo } = await import('../src/lib/ficha.js');
  const base = { pericias: { constancia: 1 }, nivel: 1, efeitos: [] };
  assert.equal(folegoMaximo({ ...base, tendSecundaria: 'incansavel' }), folegoMaximo(base) + 2);
  assert.equal(folegoMaximo({ ...base, tendPrincipal: 'incansavel', tendSecundaria: 'maestro' }), folegoMaximo(base));
});

test('Pontos de Chama: quem dá é o mestre; a ficha começa com 0 e os talentos gastam dos pontos dados', async () => {
  const { chamasGanhas, chamasGastas, chamasDisponiveis, fichaVazia, fichaDoBanco, camposParaBanco } = await import('../src/lib/ficha.js');
  const vazia = fichaVazia();
  assert.equal(chamasGanhas(vazia), 0);
  // nível, categoria e arma não mudam nada: só o que o mestre deu
  assert.equal(chamasGanhas({ ...vazia, nivel: 8, categoriaId: 'genio', armaId: 'indomito_mutavel' }), 0);
  const f = { ...vazia, chama: 5, talentos: ['judas'], talentosNiveis: {} };
  assert.equal(chamasGanhas(f), 5);
  assert.equal(chamasGastas(f), 1); // Move it! custa 1 chama
  assert.equal(chamasDisponiveis(f), 4);
  // vai e volta do banco (coluna pontos_chama)
  assert.equal(camposParaBanco(f).pontos_chama, 5);
  assert.equal(fichaDoBanco({ ...camposParaBanco(f), id: 'x', pontos_chama: 3 }).chama, 3);
});
