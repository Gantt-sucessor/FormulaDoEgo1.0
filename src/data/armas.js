// Fórmula do Ego — Armas (classes), transcritas do livro (páginas 160–314).
// Cada personagem escolhe 1 arma, fixa após a escolha. Os dados ficam divididos em 3 arquivos
// só por tamanho; este módulo os junta mantendo a ordem e os ids originais.
// As armas de suplementos (campo `suplemento`) também entram aqui, para que qualquer lugar do site
// consiga achar a arma de uma ficha com ARMAS.find. Quem ESCOLHE arma filtra por suplemento ativo
// (veja armasDisponiveis em lib/suplementos.js).
//
// Estrutura de cada arma:
//   id, nome, dificuldade (1–5 ★), tema (texto de abertura do livro)
//   desbloqueia  — linha "Desbloqueia ..." do livro
//   mecanica_especial {nome, texto}
//   efeito / recurso / jogada — opcionais (efeito próprio, contador de classe, jogada exclusiva)
//   habilidades[4] — sem bola / com bola / variante / fluxo, com esf, dis, dur, tda, gex, prep, texto

import { ARMAS_A } from './armas-a.js';
import { ARMAS_B } from './armas-b.js';
import { ARMAS_C } from './armas-c.js';
import { ARMAS_CAVALARIA } from './cavalaria.js';
import { ARMAS_APICE } from './apice-da-mente.js';

export const ARMAS = [...ARMAS_A, ...ARMAS_B, ...ARMAS_C, ...ARMAS_CAVALARIA, ...ARMAS_APICE];