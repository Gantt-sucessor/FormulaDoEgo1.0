import { useState } from 'react';
import { JOGADAS } from '../../data/jogadas.js';
import { ARMAS } from '../../data/armas.js';
import { MECANICA_CLASSE } from '../../data/jogadas-classe.js';
import { PERICIAS } from '../../data/pericias.js';
import { ATRIBUTOS } from '../../data/atributos.js';
import { Secao, Contador } from '../ui.jsx';
import { Termo } from '../Termo.jsx';
import { nomeAtributo, valorPericiaDaJogada, sinal } from '../../lib/ficha.js';
import { som } from '../../lib/som.js';
import { modsAtivos, modsParaJogada, consumirEfeitos, descreverMod } from '../../regras/modificadores.js';

const GRUPOS = { chutes: 'Chutes', passes: 'Passes', dribles: 'Dribles', defesa: 'Defesa', goleiro: 'Goleiro', outras: 'Outras' };

function rotuloPericiaComposta(j) {
  return `${j.pericias_compostas.map((id) => PERICIAS.find((p) => p.id === id)?.nome || id).join(' + ')}${j.divisor > 1 ? ` ÷ ${j.divisor}` : ''}${j.bonus_pericia ? ` ${j.bonus_pericia < 0 ? '−' : '+'} ${Math.abs(j.bonus_pericia)}` : ''}`;
}

const rotuloPericia = (j) => (j.pericias_compostas
  ? rotuloPericiaComposta(j)
  : (PERICIAS.find((p) => p.id === j.pericia)?.nome || '—'));

/** Jogadas sem teste: aplicam um efeito na ficha e/ou registram no histórico da sala. */
function previaEfeito(f, j) {
  const per = f.pericias || {};
  if (j.efeito === 'investida') return `avança ${(per.agilidade || 0) + 1} m`;
  if (j.efeito === 'descansar') return `−${1 + Math.ceil((per.constancia || 0) / 2)} PdE`;
  if (j.efeito === 'levantar_bola') return '−3 fôlegos';
  if (j.efeito === 'pedir_passe') return 'pede a bola';
  return null;
}

export function Jogadas({ f, rolar, atualizar, toast, existe, abrirFita, registrar }) {
  const [vant, setVant] = useState(0);
  const [desv, setDesv] = useState(0);
  const [bonus, setBonus] = useState(0);
  const [escolhendo, setEscolhendo] = useState(null);
  const [justaDeMetal, setJustaDeMetal] = useState(false);
  const [livreAtr, setLivreAtr] = useState('potencia');
  const [livrePer, setLivrePer] = useState('');
  const [livreNome, setLivreNome] = useState('');
  const [resposta, setResposta] = useState(0);
  const jClasse = ARMAS.find((a) => a.id === f.armaId)?.jogada || null; // jogada exclusiva da classe (ex.: Corte, Motivar)
  const mecClasse = jClasse ? MECANICA_CLASSE[jClasse.id] : null;

  // `extra` soma vantagens/desvantagens/bônus/notas da própria jogada (ex.: cabeceio ofensivo = 1 desvantagem).
  const executar = async (args, jogada = null, extra = {}) => {
    const auto = jogada ? modsParaJogada(f.efeitos, jogada) : null;
    const notas = [
      ...(auto?.fontes.map((x) => `${x.fonte}: ${x.texto}`) || []),
      ...(extra.notas || []),
    ];
    try {
      const resultado = await rolar({
        ...args,
        vantagens: vant + (auto?.vantagens || 0) + (extra.vantagens || 0),
        desvantagens: desv + (auto?.desvantagens || 0) + (extra.desvantagens || 0),
        bonus: bonus + (auto?.bonus || 0) + (extra.bonus || 0),
        notas: notas.length ? notas : null,
      });
      if (auto?.consumir.length) atualizar((atual) => ({ efeitos: consumirEfeitos(atual.efeitos, auto.consumir) }));
      som.rolagem(resultado);
      setVant(0); setDesv(0); setBonus(0);
      abrirFita();
    } catch (e) {
      toast(e.message || 'Não deu pra enviar a rolagem. Confere a internet.', 'erro');
    }
  };

  const avisar = (nome, texto) => {
    if (registrar) registrar(nome, texto);
    toast(texto);
    abrirFita();
  };

  const acionarEfeito = (j) => {
    const per = f.pericias || {};
    if (j.efeito === 'investida') {
      const m = (per.agilidade || 0) + 1;
      avisar('Investida', `Avançou ${m} m em qualquer direção (Agilidade ${per.agilidade || 0} + 1).`);
    } else if (j.efeito === 'pedir_passe') {
      avisar('Pedir passe', 'Pediu a bola: o aliado com a posse pode passar para você gastando 1 reação.');
    } else if (j.efeito === 'descansar') {
      const n = 1 + Math.ceil((per.constancia || 0) / 2);
      const tirou = Math.min(n, f.pde || 0);
      atualizar((atual) => ({ pde: Math.max(0, (atual.pde || 0) - n) }));
      avisar('Descansar', `Retirou ${tirou} PdE (1 + Constância ${per.constancia || 0} ÷ 2, arredondado para cima = ${n}).`);
    }
  };

  const levantarBola = (j) => {
    if ((f.folego || 0) < j.custoFolego) { toast(`Fôlegos insuficientes (precisa de ${j.custoFolego}).`, 'erro'); return; }
    atualizar((atual) => ({ folego: Math.max(0, (atual.folego || 0) - j.custoFolego) }));
    avisar('Levantar bola', `Gastou ${j.custoFolego} fôlegos: joga a bola 1 m, avança até ela e faz voleio, cabeceio ou domínio sem receber passe. Se a interceptarem, teste de Especialização.`);
    setEscolhendo(null);
  };

  const usarVariante = (j, v) => {
    const ignoraMaluses = j.id === 'cabeceio' && justaDeMetal;
    const jog = { ...j, ...v, id: j.id, nome: j.nome };
    const notas = [v.nota];
    if (ignoraMaluses) notas.push('Justa de metal: ignora a desvantagem e o −3 naturais do cabeceio.');
    if (j.id === 'devorar') {
      const turnos = Math.max(0, (f.atributos?.ego || 0) * 2);
      notas.push(`Se ganhar: você recebe ego alto e o alvo ego ferido por ${turnos} turnos. Se falhar: você fica com ego ferido por ${turnos} turnos.`);
    }
    if (v.ganhaPde) {
      atualizar((atual) => ({ pde: (atual.pde || 0) + v.ganhaPde }));
      notas.push(`+${v.ganhaPde} PdE aplicado na ficha.`);
    }
    setEscolhendo(null);
    return executar({
      nomeJogada: `${j.nome} — ${v.nome.toLowerCase()}`,
      valorAtributo: f.atributos?.[v.atributo] || 0,
      valorPericia: valorPericiaDaJogada(f, jog),
      atributoNome: nomeAtributo(v.atributo),
      periciaNome: rotuloPericia(jog),
    }, jog, {
      desvantagens: ignoraMaluses ? 0 : (v.desvantagens || 0),
      bonus: ignoraMaluses ? 0 : (v.bonus || 0),
      notas,
    });
  };

  const testeEspecializacao = (j) => {
    setEscolhendo(null);
    return executar({
      nomeJogada: 'Levantar bola — bola interceptada',
      valorAtributo: f.atributos?.potencia || 0,
      valorPericia: f.pericias?.especializacao || 0,
      atributoNome: nomeAtributo('potencia'),
      periciaNome: 'Especialização',
    }, j, { notas: ['Teste de Especialização contra quem interceptou a bola levantada.'] });
  };

  const clicar = (j) => {
    if (j.efeito === 'levantar_bola' || j.variantes) return setEscolhendo(j.id);
    if (j.efeito) return acionarEfeito(j);
    const def = PERICIAS.find((p) => p.id === j.pericia);
    const vp = valorPericiaDaJogada(f, j);
    if (def) return executar({ nomeJogada: j.nome, valorAtributo: f.atributos[def.atributo] || 0, valorPericia: vp, atributoNome: nomeAtributo(def.atributo), periciaNome: def.nome }, j);
    if (j.atributo) return executar({ nomeJogada: j.nome, valorAtributo: f.atributos[j.atributo] || 0, valorPericia: vp, atributoNome: nomeAtributo(j.atributo), periciaNome: rotuloPericiaComposta(j) }, j);
    if (j.atributo_opcoes) return setEscolhendo(j.id);
    return null;
  };

  // Jogada exclusiva da classe: pergunta o que muda a conta (se precisar), gasta o que for preciso e rola com a perícia certa.
  const rolarClasse = (valor) => {
    const r = mecClasse?.aplicar ? mecClasse.aplicar(f, valor) : {};
    if (r.custoFolego) {
      if ((f.folego || 0) < r.custoFolego) { toast(`Fôlegos insuficientes (precisa de ${r.custoFolego}).`, 'erro'); return null; }
      atualizar((atual) => ({ folego: Math.max(0, (atual.folego || 0) - r.custoFolego) }));
    }
    setEscolhendo(null);
    return executar({
      nomeJogada: jClasse.nome,
      valorAtributo: f.atributos?.[jClasse.atributo] || 0,
      valorPericia: valorPericiaDaJogada(f, jClasse),
      atributoNome: nomeAtributo(jClasse.atributo),
      periciaNome: rotuloPericia(jClasse),
    }, jClasse, { vantagens: r.vantagens, desvantagens: r.desvantagens, bonus: r.bonus, notas: r.notas });
  };
  const clicarClasse = () => {
    const p = mecClasse?.pergunta;
    if (!p) return rolarClasse(undefined);
    setResposta(typeof p.padrao === 'function' ? p.padrao(f) : (p.padrao ?? 0));
    return setEscolhendo('classe');
  };

  const algumMod = vant || desv || bonus;
  const mods = modsAtivos(f.efeitos).filter((m) => m.vantagens || m.desvantagens || m.bonus);

  return (
    <Secao titulo="Jogadas" tag="clique para rolar">
      <div className={`mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded border p-3 ${algumMod ? 'border-placar bg-placar/5' : 'border-linha'}`}>
        <span className="legenda">Na próxima rolagem</span>
        {[['Vantagens', vant, setVant, 0], ['Desvantagens', desv, setDesv, 0], ['Bônus', bonus, setBonus, -99]].map(([rotulo, v, set, min]) => (
          <span key={rotulo} className="flex items-center gap-2 text-[14px]">
            {rotulo === 'Bônus' ? rotulo : <Termo id="vantagem">{rotulo}</Termo>}
            <Contador valor={v} min={min} rotulo={rotulo} onMenos={() => set(v - 1)} onMais={() => set(v + 1)} formato={rotulo === 'Bônus' ? sinal : undefined} />
          </span>
        ))}
        {algumMod > 0 || algumMod < 0 ? <button type="button" className="btn btn-mini btn-fantasma" onClick={() => { setVant(0); setDesv(0); setBonus(0); }}>zerar</button> : null}
      </div>
      {mods.length > 0 && (
        <div className="mb-4 rounded border border-placar/40 bg-placar/5 p-3 text-[14px]">
          <div className="legenda mb-1 !text-placar">⚡ Bônus automáticos ativos</div>
          <ul className="space-y-1 text-suave">
            {mods.map((m, i) => <li key={i}><strong className="text-texto">{m.fonte}:</strong> {descreverMod(m)}</li>)}
          </ul>
          <p className="mt-1 text-[13px] text-mudo">Entram sozinhos nas rolagens abaixo. Os de “próxima jogada” saem depois de usados.</p>
        </div>
      )}
      {!existe && <p className="mb-3 text-[15px] text-laranja">Crie a ficha (aba Personagem) para poder rolar.</p>}
      {jClasse && (
        <div className="mb-4">
          <div className="legenda mb-2 !text-ouro">Jogada da sua classe</div>
          {escolhendo === 'classe' && mecClasse?.pergunta ? (
            <div className="cartao cartao-ativo sm:max-w-md">
              <div className="mb-1 text-[15px] font-semibold">{jClasse.nome}</div>
              <div className="mb-2 text-[13px] text-suave">{mecClasse.pergunta.rotulo}</div>
              {mecClasse.pergunta.tipo === 'escolha' ? (
                <div className="flex flex-wrap gap-1">
                  {mecClasse.pergunta.opcoes.map((o) => (
                    <button key={o.valor} type="button" className={`btn btn-mini ${resposta === o.valor ? 'btn-ouro' : ''}`} onClick={() => setResposta(o.valor)}>{o.rotulo}</button>
                  ))}
                </div>
              ) : (
                <Contador valor={resposta} min={mecClasse.pergunta.min ?? 0} rotulo={mecClasse.pergunta.rotulo} onMenos={() => setResposta(Math.max(mecClasse.pergunta.min ?? 0, resposta - 1))} onMais={() => setResposta(resposta + 1)} />
              )}
              <div className="mt-3 flex gap-2">
                <button type="button" className="btn btn-mini btn-ouro" onClick={() => rolarClasse(resposta)}>Rolar {jClasse.nome}</button>
                <button type="button" className="btn btn-mini btn-fantasma" onClick={() => setEscolhendo(null)}>cancelar</button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              <button type="button" className="cartao cartao-ativo" disabled={!existe} onClick={clicarClasse} title={jClasse.anormalidade}>
                <div className="text-[15px] font-semibold">{jClasse.nome}</div>
                <div className="text-[13px] text-suave">{rotuloPericia(jClasse)} · <Termo id="dj">Dj</Termo> {jClasse.dj ?? '—'}</div>
                <div className="text-[12px] text-mudo">{jClasse.acao}</div>
              </button>
            </div>
          )}
        </div>
      )}
      {Object.entries(JOGADAS).map(([grupo, lista]) => (
        <div key={grupo} className="mb-4">
          <div className="legenda mb-2">{GRUPOS[grupo] || grupo}</div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {lista.map((j) => {
              const def = PERICIAS.find((p) => p.id === j.pericia);
              const rolavel = !!def || !!j.pericias_compostas || !!j.variantes || !!j.efeito;

              if (escolhendo === j.id && j.variantes) {
                return (
                  <div key={j.id} className="cartao cartao-ativo sm:col-span-2">
                    <div className="mb-1 text-[14px] font-semibold">{j.nome} — escolha a forma:</div>
                    <div className="flex flex-wrap gap-1">
                      {j.variantes.map((v) => (
                        <button key={v.id} type="button" className="btn btn-mini" onClick={() => usarVariante(j, v)}>{v.nome}</button>
                      ))}
                      <button type="button" className="btn btn-mini btn-fantasma" onClick={() => setEscolhendo(null)}>cancelar</button>
                    </div>
                    {j.id === 'cabeceio' && f.armaId === 'ferroso_denodado' && (
                      <label className="mt-2 flex items-center gap-2 text-[13px] text-suave">
                        <input type="checkbox" checked={justaDeMetal} onChange={(e) => setJustaDeMetal(e.target.checked)} />
                        Justa de metal ativa (ignora a desvantagem e o −3 naturais)
                      </label>
                    )}
                    <div className="mt-1 text-[12px] text-mudo">Atributo: {j.id === 'cabeceio' ? 'Destreza (perícia Agilidade)' : 'Ego'}</div>
                  </div>
                );
              }
              if (escolhendo === j.id && j.efeito === 'levantar_bola') {
                return (
                  <div key={j.id} className="cartao cartao-ativo sm:col-span-2">
                    <div className="mb-1 text-[14px] font-semibold">{j.nome}:</div>
                    <div className="flex flex-wrap gap-1">
                      <button type="button" className="btn btn-mini" onClick={() => levantarBola(j)}>Levantar (−{j.custoFolego} fôlegos)</button>
                      <button type="button" className="btn btn-mini" onClick={() => testeEspecializacao(j)}>Bola interceptada: Especialização</button>
                      <button type="button" className="btn btn-mini btn-fantasma" onClick={() => setEscolhendo(null)}>cancelar</button>
                    </div>
                  </div>
                );
              }
              if (escolhendo === j.id && j.atributo_opcoes) {
                return (
                  <div key={j.id} className="cartao cartao-ativo">
                    <div className="mb-1 text-[14px] font-semibold">{j.nome} — atributo:</div>
                    <div className="flex gap-1">
                      {j.atributo_opcoes.map((a) => (
                        <button key={a} type="button" className="btn btn-mini" onClick={() => {
                          setEscolhendo(null);
                          executar({ nomeJogada: j.nome, valorAtributo: f.atributos[a] || 0, valorPericia: valorPericiaDaJogada(f, j), atributoNome: nomeAtributo(a), periciaNome: rotuloPericiaComposta(j) }, j);
                        }}>{nomeAtributo(a)}</button>
                      ))}
                    </div>
                  </div>
                );
              }
              const auto = rolavel && !j.efeito ? modsParaJogada(f.efeitos, j) : null;
              const temAuto = auto && (auto.vantagens || auto.desvantagens || auto.bonus);
              const previa = j.efeito ? previaEfeito(f, j) : null;
              const subtitulo = def ? def.nome
                : j.pericias_compostas ? rotuloPericiaComposta(j)
                : j.variantes ? j.variantes.map((v) => v.nome).join(' · ')
                : j.efeito ? (previa ? `sem teste · ${previa}` : 'sem teste')
                : '—';
              return (
                <button key={j.id} type="button" className={`cartao ${temAuto ? 'cartao-ativo' : ''}`} disabled={!rolavel || !existe} onClick={() => clicar(j)} title={j.anormalidade}>
                  <div className="text-[15px] font-semibold">{j.nome}</div>
                  {temAuto ? (
                    <div className="mt-0.5 text-[13px] font-semibold text-placar">
                      ⚡ {[auto.vantagens && `${auto.vantagens} vant.`, auto.desvantagens && `${auto.desvantagens} desv.`, auto.bonus && sinal(auto.bonus)].filter(Boolean).join(' · ')}
                    </div>
                  ) : null}
                  <div className="text-[13px] text-suave">{subtitulo}{!j.efeito && <> · <Termo id="dj">Dj</Termo> {j.dj ?? '—'}</>}</div>
                  <div className="text-[12px] text-mudo">{j.acao}</div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <details className="mt-2">
        <summary className="cursor-pointer text-[14px] font-semibold uppercase tracking-[0.14em] text-placar">Rolagem livre (atributo + perícia)</summary>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <label><span className="campo-label">Atributo</span>
            <select className="entrada" value={livreAtr} onChange={(e) => setLivreAtr(e.target.value)}>
              {ATRIBUTOS.map((a) => <option key={a.id} value={a.id}>{a.nome} ({sinal(f.atributos[a.id] || 0)})</option>)}
            </select></label>
          <label><span className="campo-label">Perícia</span>
            <select className="entrada" value={livrePer} onChange={(e) => setLivrePer(e.target.value)}>
              <option value="">— nenhuma —</option>
              {PERICIAS.map((p) => <option key={p.id} value={p.id}>{p.nome} ({f.pericias[p.id] || 0})</option>)}
            </select></label>
          <label><span className="campo-label">Nome da jogada</span><input className="entrada" value={livreNome} onChange={(e) => setLivreNome(e.target.value)} placeholder="ex: Chute curvo" /></label>
        </div>
        <button type="button" className="btn btn-primario mt-3" disabled={!existe} onClick={() => executar({
          nomeJogada: livreNome.trim() || 'Jogada', valorAtributo: f.atributos[livreAtr] || 0, valorPericia: livrePer ? (f.pericias[livrePer] || 0) : 0,
          atributoNome: nomeAtributo(livreAtr), periciaNome: livrePer ? PERICIAS.find((p) => p.id === livrePer)?.nome : null,
        })}>Rolar</button>
      </details>
    </Secao>
  );
}