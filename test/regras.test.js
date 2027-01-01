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

test('Pontos de Chama: nível + categoria + regra de quem não tem habilidade modular, menos os talentos guardados', async () => {
  const { chamasGanhas, chamasDisponiveis, detalheChamas } = await import('../src/lib/ficha.js');
  const base = { armaId: 'indomito_mutavel', suplementos: [], talentos: [], talentosNiveis: {} };
  // sem categoria: só o nível (+2 da regra de não ter modular)
  assert.equal(chamasGanhas({ ...base, categoriaId: '', nivel: 1 }), 2);
  assert.equal(chamasGanhas({ ...base, categoriaId: '', nivel: 2 }), 2 + 2);
  assert.equal(chamasGanhas({ ...base, categoriaId: '', nivel: 7 }), 2 + 2 + 1 + 2);
  // Gênio: nível (2:+2, 4:+1, 7:+2) + categoria (níveis 4, 6 e 8: +2 cada)
  assert.equal(chamasGanhas({ ...base, categoriaId: 'genio', nivel: 4 }), 2 + 2 + 1 + 2);
  assert.equal(chamasGanhas({ ...base, categoriaId: 'genio', nivel: 8 }), 2 + (2 + 1 + 2) + (2 + 2 + 2));
  assert.equal(chamasGanhas({ ...base, categoriaId: 'aprendiz', nivel: 8 }), 2 + 5);
  assert.deepEqual(detalheChamas({ ...base, categoriaId: 'genio', nivel: 8 }), { doNivel: 5, daCategoria: 6, semModulares: 2, doMestre: 0, total: 13 });
  // com habilidade modular (suplemento ativo e arma que recebe uma), a regra especial não vale
  const comModular = { ...base, armaId: 'camaleao_mimetico', suplementos: ['apice_da_mente'], categoriaId: '', nivel: 1 };
  assert.equal(chamasGanhas(comModular), 0);
  assert.equal(chamasDisponiveis({ ...base, categoriaId: 'genio', nivel: 8, talentos: ['judas'] }), 13 - 1); // Move it! custa 1 chama
  // ficha em branco (sem arma escolhida) começa com 0
  assert.equal(chamasGanhas({ ...base, armaId: '', categoriaId: '', nivel: 1 }), 0);
});

test('Pontos de Chama: quem abre mão da modular ganha os +2 (e perde a modular)', async () => {
  const { chamasGanhas } = await import('../src/lib/ficha.js');
  const { habilidadesModulares, modularesDisponiveis } = await import('../src/lib/suplementos.js');
  const { ARMAS } = await import('../src/data/armas.js');
  const arma = ARMAS.find((a) => a.id === 'camaleao_mimetico');
  const f = { armaId: 'camaleao_mimetico', suplementos: ['apice_da_mente'], categoriaId: '', nivel: 1, talentos: [], talentosNiveis: {} };
  assert.ok(modularesDisponiveis(arma, f).length > 0);
  assert.equal(chamasGanhas(f), 0);
  const aberto = { ...f, abrirMaoModulares: true };
  assert.equal(habilidadesModulares(arma, aberto).length, 0);
  assert.equal(chamasGanhas(aberto), 2);
});

test('Pontos de Chama: o mestre soma ou tira pontos extras por cima do automático', async () => {
  const { chamasGanhas, chamasDisponiveis, detalheChamas } = await import('../src/lib/ficha.js');
  const base = { armaId: 'indomito_mutavel', suplementos: [], categoriaId: 'genio', nivel: 4, talentos: [], talentosNiveis: {} };
  const auto = chamasGanhas(base);
  assert.equal(chamasGanhas({ ...base, chama: 3 }), auto + 3);
  assert.equal(chamasGanhas({ ...base, chama: -2 }), auto - 2);
  assert.equal(chamasGanhas({ ...base, chama: -999 }), 0, 'nunca fica negativo');
  assert.equal(detalheChamas({ ...base, chama: 3 }).doMestre, 3);
  assert.equal(chamasDisponiveis({ ...base, chama: 3, talentos: ['judas'] }), auto + 3 - 1);
});
