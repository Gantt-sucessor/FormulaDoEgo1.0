import { useState } from 'react';
import { ARMAS } from '../data/armas.js';
import { OTICAS } from '../data/oticas.js';
import { TENDENCIAS } from '../data/tendencias.js';
import { CATEGORIAS, HABILIDADES_DE_CATEGORIA } from '../data/categorias.js';
import { PERICIAS } from '../data/pericias.js';
import { Secao, Passo, Campo, Selecao, Contador, IconeArma, Estrelas } from './ui.jsx';
import { Hexagono } from './Hexagono.jsx';
import { Pericias } from './Pericias.jsx';
import { ArmaDetalhe } from './ArmaDetalhe.jsx';
import { HabilidadeLivro, TextoLivro } from './Habilidade.jsx';
import { Retratil } from './Retratil.jsx';
import { Escolha } from './Escolha.jsx';
import { ResumoMovel, ResumoLateral } from './ResumoPersonagem.jsx';
import { CartaoJogador } from './CartaoJogador.jsx';
import {
  NIVEL_MAXIMO, categoriaDe, catalisadoresDaOtica, zonaDouradaDaFicha, limiteHabilidadesCategoria, nivelCategoria, oticaDe,
  pontosPericiaMaximos, pontosPericiaUsados, tendenciaPrincipalDe, tendenciaSecundariaDe,
} from '../lib/ficha.js';
import { BeneficiosPorNivel } from './BeneficiosPorNivel.jsx';
import { NIVEL_MINIMO_CATALISADOR, NIVEL_MINIMO_VISAO_3, NIVEL_MINIMO_RECOMPENSA_6 } from '../data/fluxo.js';
import { armasDisponiveis, habilidadesModulares, modularesDisponiveis, nomeSuplemento } from '../lib/suplementos.js';
import { HabilidadeModular } from './HabilidadeModular.jsx';

// As etapas, na ordem em que o personagem é montado. "oque" é a frase que explica o que decidir ali.
const PASSOS = [
  { id: 'sec-identidade', nome: 'Identidade', oque: 'Dê um nome ao personagem e defina nível, posição e perna dominante.' },
  { id: 'sec-atributos', nome: 'Atributos', oque: 'Distribua os pontos no hexágono para definir os pontos fortes do personagem.' },
  { id: 'sec-pericias', nome: 'Perícias', oque: 'Gaste seus pontos de perícia (no máximo 5 em cada). O livro recomenda 10 pontos na criação; o limite sobe com o nível, a categoria e a tendência.' },
  { id: 'sec-arma', nome: 'Arma', oque: 'A arma define as habilidades e a jogada exclusiva do personagem. Compare as opções e abra os detalhes para ler tudo.' },
  { id: 'sec-otica', nome: 'Ótica', oque: 'Escolha a ótica e marque as visões que o personagem já desbloqueou.' },
  { id: 'sec-tendencias', nome: 'Tendências', oque: 'A principal dá um Dom e +2 numa perícia; a secundária dá uma passiva. Podem ser a mesma.' },
  { id: 'sec-categoria', nome: 'Categoria', oque: 'Escolha Gênio ou Aprendiz, o arquétipo e as habilidades de categoria já desbloqueadas.' },
];

const CHAVE_MODO = 'fde-modo-montagem';
const lerModo = (existe) => {
  try { const m = localStorage.getItem(CHAVE_MODO); if (m === 'passo' || m === 'livre') return m; } catch { /* sem storage */ }
  return existe ? 'livre' : 'passo'; // ficha nova começa guiada; ficha pronta, na visão completa
};

export function AbaPersonagem({ ficha, toast, criarFicha }) {
  const { f, atualizar, existe } = ficha;
  const [modo, setModo] = useState(() => lerModo(existe));
  const [passo, setPasso] = useState(0);

  const arma = ARMAS.find((a) => a.id === f.armaId);
  const armasEscolha = armasDisponiveis(f);
  const modulares = habilidadesModulares(arma, f);
  const temModularDisponivel = modularesDisponiveis(arma, f).length > 0;
  const otica = oticaDe(f);
  const principal = tendenciaPrincipalDe(f);
  const secundaria = tendenciaSecundariaDe(f);
  const cat = categoriaDe(f);
  const arquetipo = cat?.arquetipos.find((a) => a.id === f.arquetipoId);
  const nc = nivelCategoria(f.nivel);
  const limiteCat = limiteHabilidadesCategoria(f);
  const zona = zonaDouradaDaFicha(f);
  const habilidadesCat = HABILIDADES_DE_CATEGORIA.filter((h) => h.arquetipos.includes(f.arquetipoId));
  const catalisadores = catalisadoresDaOtica(f);
  const usados = pontosPericiaUsados(f);
  const maximo = pontosPericiaMaximos(f);
  const pontosAtributos = Object.values(f.atributos).reduce((a, b) => a + (b || 0), 0);

  const mudarNivel = (n) => {
    const nivel = Math.min(NIVEL_MAXIMO, Math.max(1, n));
    atualizar({ nivel, recompensa8: nivel >= 8 ? 'egoista' : f.recompensa8 });
  };
  const alternarCat = (nome) => {
    if (f.habilidadesCategoria.includes(nome)) return atualizar({ habilidadesCategoria: f.habilidadesCategoria.filter((x) => x !== nome) });
    if (f.habilidadesCategoria.length >= limiteCat) return toast(`Você só desbloqueou ${limiteCat} habilidade(s) de categoria até o nível ${f.nivel}.`, 'erro');
    return atualizar({ habilidadesCategoria: [...f.habilidadesCategoria, nome] });
  };

  // ---- Resumo lateral ----
  const itens = [
    { id: 'sec-identidade', rotulo: 'Personagem', valor: f.nome.trim() ? `${f.nome.trim()} · nível ${f.nivel}` : '', feito: !!f.nome.trim() },
    { id: 'sec-atributos', rotulo: 'Atributos', valor: pontosAtributos ? `${pontosAtributos} pontos distribuídos` : '', feito: pontosAtributos !== 0 },
    { id: 'sec-pericias', rotulo: 'Perícias', valor: `${usados} de ${maximo} pontos`, feito: usados >= maximo },
    { id: 'sec-arma', rotulo: 'Arma', valor: arma?.nome, feito: !!arma },
    { id: 'sec-otica', rotulo: 'Ótica', valor: otica?.nome, feito: !!otica },
    { id: 'sec-tendencias', rotulo: 'Tendências', valor: principal ? `${principal.nome}${secundaria ? ` / ${secundaria.nome}` : ''}` : '', feito: !!principal },
    { id: 'sec-categoria', rotulo: 'Categoria', valor: cat ? `${cat.nome}${arquetipo ? ` · ${arquetipo.nome}` : ''}` : '', feito: !!f.arquetipoId },
  ];
  const feitoDe = Object.fromEntries(itens.map((i) => [i.id, i.feito]));

  const irPara = (id) => {
    if (modo === 'passo') {
      setPasso(Math.max(0, PASSOS.findIndex((p) => p.id === id)));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  const trocarModo = () => {
    const novo = modo === 'passo' ? 'livre' : 'passo';
    setModo(novo);
    try { localStorage.setItem(CHAVE_MODO, novo); } catch { /* sem storage */ }
  };

  // ---- Seções ----
  const oque = (id) => <Passo>{PASSOS.find((p) => p.id === id).oque}</Passo>;

  const blocos = {
    'sec-identidade': () => (
      <Secao id="sec-identidade" titulo="Identidade">
        {oque('sec-identidade')}
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo rotulo="Nome do personagem"><input className="entrada" value={f.nome} onChange={(e) => atualizar({ nome: e.target.value })} /></Campo>
          <div>
            <span className="campo-label">Nível</span>
            <Contador valor={f.nivel} min={1} max={NIVEL_MAXIMO} rotulo="Nível" onMenos={() => mudarNivel(f.nivel - 1)} onMais={() => mudarNivel(f.nivel + 1)} />
            <BeneficiosPorNivel f={f} />
          </div>
          <Campo rotulo="Posição principal">
            <Selecao valor={f.posicao} onChange={(v) => atualizar({ posicao: v })} vazio="— não definida —" opcoes={[
              { id: 'goleiro', nome: 'Goleiro' }, { id: 'zaga', nome: 'Zaga' }, { id: 'lateral', nome: 'Lateral' }, { id: 'meio', nome: 'Meio-campo' }, { id: 'ataque', nome: 'Ataque' },
            ]} />
          </Campo>
          <Campo rotulo="Perna boa (dominante)">
            <Selecao valor={f.perna} onChange={(v) => atualizar({ perna: v })} vazio="— não definida —" opcoes={[{ id: 'direita', nome: 'Direita' }, { id: 'esquerda', nome: 'Esquerda' }]} />
          </Campo>
        </div>
        {!existe && <button type="button" className="btn btn-ouro mt-4 w-full" onClick={criarFicha}>Criar ficha</button>}
      </Secao>
    ),

    'sec-atributos': () => (
      <Secao id="sec-atributos" titulo="Atributos">
        {oque('sec-atributos')}
        <Hexagono lado={modo === 'passo'} atributos={f.atributos} onChange={(atributos) => atualizar({ atributos })} />
        {f.nivel >= 3 && zona.ativa && <p className="mt-3 text-[14px] text-suave">Zona dourada: <strong className="text-placar">{zona.tamanho}</strong>{zona.soberana ? ' (Visão soberana: Ego conta como uma patente acima)' : ''}</p>}
      </Secao>
    ),

    'sec-pericias': () => (
      <Secao id="sec-pericias" titulo="Perícias" tag="máx. 5 por perícia">
        {oque('sec-pericias')}
        {f.tendPericia && <p className="mb-3 rounded border border-placar/40 bg-placar/5 p-2 text-[14px]"><strong className="text-placar">+2 de bônus</strong> em {PERICIAS.find((p) => p.id === f.tendPericia)?.nome} pela sua Tendência — já incluído no total.</p>}
        <Pericias pericias={f.pericias} onChange={(pericias) => atualizar({ pericias })} maximo={maximo} />
      </Secao>
    ),

    'sec-arma': () => (
      <Secao id="sec-arma" titulo="Arma">
        {oque('sec-arma')}
        <Escolha valor={f.armaId} onChange={(v) => atualizar({ armaId: v })} opcoes={armasEscolha}
          icone={(o) => <IconeArma id={o.id} nome={o.nome} tamanho={44} />} extra={(o) => <>{o.suplemento && <span className="chip">{nomeSuplemento(o.suplemento)}</span>}<Estrelas n={o.dificuldade} /></>} />
        {arma && (
          <details className="retratil mt-4 rounded border border-linha bg-black/30 p-3">
            <summary className="cursor-pointer text-[15px] font-semibold text-placar">Ver detalhes da arma: capacidade, efeito e habilidades</summary>
            <div className="mt-3"><ArmaDetalhe arma={arma} /></div>
          </details>
        )}
        {temModularDisponivel && (
          <label className="mt-4 flex cursor-pointer items-start gap-2 rounded border border-linha p-3 text-[14px] text-suave">
            <input type="checkbox" className="mt-1" checked={!!f.abrirMaoModulares} onChange={(e) => atualizar({ abrirMaoModulares: e.target.checked })} />
            <span><strong className="text-texto">Abrir mão das habilidades modulares</strong> — sem elas, o personagem ganha +2 Pontos de Chama extra. Marque se não quer usar a modular da sua arma.</span>
          </label>
        )}
        {modulares.length > 0 && (
          <div className="mt-4">
            <div className="legenda mb-2">Habilidades modulares (suplemento) · o PdE se soma ao da habilidade comum</div>
            <div className="grid gap-3 lg:grid-cols-2">
              {modulares.map((h) => <HabilidadeModular key={h.nome} h={h} />)}
            </div>
          </div>
        )}
      </Secao>
    ),

    'sec-otica': () => (
      <Secao id="sec-otica" titulo="Ótica e visões">
        {oque('sec-otica')}
        <Escolha valor={f.oticaId} onChange={(v) => atualizar({ oticaId: v, visoes: [], catalisador: { id: '', potencial: 0 } })} opcoes={OTICAS} />
        {otica && (
          <div className="mt-4 space-y-3">
            <div className="legenda">Visões desbloqueadas — marque as que você já tem</div>
            <div className="grid gap-2 md:grid-cols-3">
              {otica.niveis.map((texto, i) => {
                const n = i + 1;
                const marcado = f.visoes.includes(n);
                const travada = n === 3 && f.nivel < NIVEL_MINIMO_VISAO_3 && !marcado;
                return (
                  <label key={n} className={`cartao ${travada ? 'opacity-50' : 'cursor-pointer'} ${marcado ? 'cartao-ativo' : ''}`} title={travada ? `Liberado no nível ${NIVEL_MINIMO_VISAO_3}` : undefined}>
                    <input type="checkbox" className="mr-2" checked={marcado} disabled={travada}
                      onChange={() => atualizar({ visoes: marcado ? f.visoes.filter((x) => x !== n) : [...f.visoes, n] })} />
                    <strong className="text-[15px]">Nível {n}</strong>
                    <p className="mt-1 text-[14px] text-suave">{texto}</p>
                  </label>
                );
              })}
            </div>
            {otica.habilidade_nv3 && <HabilidadeLivro h={{ ...otica.habilidade_nv3, tipo: 'variante' }} />}
            <p className="text-[14px] text-suave"><span className="legenda mr-2">Catalisadores</span>{otica.catalisadores}</p>
            {f.nivel >= NIVEL_MINIMO_CATALISADOR && (
              <Campo rotulo="Seu catalisador">
                <Selecao valor={f.catalisador.id} onChange={(v) => atualizar({ catalisador: { ...f.catalisador, id: v, potencial: 0 } })} vazio="— nenhum —" opcoes={catalisadores} />
              </Campo>
            )}
          </div>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Campo rotulo="Recompensa do nível 6">
            {f.nivel < NIVEL_MINIMO_RECOMPENSA_6 ? <div className="entrada !text-suave">Liberada no nível {NIVEL_MINIMO_RECOMPENSA_6}</div> : <Selecao valor={f.recompensa6} onChange={(v) => atualizar({ recompensa6: v })} vazio="— escolher depois —" opcoes={[
              { id: 'distancia_chute', nome: '+1m de distância de chute' }, { id: 'distancia_passe', nome: '+1m de distância de passe' }, { id: 'folego', nome: '+1 fôlego' },
            ]} />}
          </Campo>
          <div><span className="campo-label">Recompensa do nível 8</span><div className="entrada !text-suave">+1 ação egoísta (automático no nível 8)</div></div>
        </div>
      </Secao>
    ),

    'sec-tendencias': () => (
      <Secao id="sec-tendencias" titulo="Tendências">
        {oque('sec-tendencias')}
        <div className="space-y-4">
          <div>
            <span className="campo-label">Principal</span>
            <Escolha valor={f.tendPrincipal} onChange={(v) => atualizar({ tendPrincipal: v, tendPericia: '' })} opcoes={TENDENCIAS} />
          </div>
          {principal && (
            <div className="rounded border border-linha bg-black/40 p-3">
              {principal.pericia_adicional?.length > 0 && (
                <div className="mb-3">
                  <div className="legenda mb-2">Escolha a perícia que ganha +2</div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {principal.pericia_adicional.map((id) => (
                      <button key={id} type="button" aria-pressed={f.tendPericia === id} className={`cartao ${f.tendPericia === id ? 'cartao-ativo' : ''}`} onClick={() => atualizar({ tendPericia: id })}>
                        {PERICIAS.find((p) => p.id === id)?.nome || id}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {principal.dom ? (
                <details className="retratil">
                  <summary className="cursor-pointer text-[15px]"><span className="legenda mr-2">Dom</span><strong>{principal.dom.nome}</strong> <span className="text-placar">— ler</span></summary>
                  <div className="mt-2"><TextoLivro texto={principal.dom.texto} /></div>
                </details>
              ) : (
                <p className="text-[14px] text-suave"><strong className="text-texto">{principal.nome}</strong> não tem Dom próprio — só dá a Passiva quando usada como secundária.</p>
              )}
            </div>
          )}
          <div>
            <span className="campo-label">Secundária (opcional)</span>
            <Escolha valor={f.tendSecundaria} onChange={(v) => atualizar({ tendSecundaria: v })} opcoes={TENDENCIAS} />
          </div>
          {secundaria?.passiva_secundaria && (
            <div className="rounded border border-linha bg-black/40 p-3">
              <details className="retratil">
                <summary className="cursor-pointer text-[15px]"><span className="legenda mr-2">Passiva</span><strong>{secundaria.passiva_secundaria.nome}</strong> <span className="text-placar">— ler</span></summary>
                <div className="mt-2"><TextoLivro texto={secundaria.passiva_secundaria.texto} /></div>
              </details>
            </div>
          )}
        </div>
      </Secao>
    ),

    'sec-categoria': () => (
      <Secao id="sec-categoria" titulo="Categoria">
        {oque('sec-categoria')}
        <div className="space-y-4">
          <div>
            <span className="campo-label">Gênio ou Aprendiz</span>
            <Escolha valor={f.categoriaId} onChange={(v) => atualizar({ categoriaId: v, arquetipoId: '', habilidadesCategoria: [] })} opcoes={CATEGORIAS} />
          </div>
          <div>
            <span className="campo-label">Arquétipo</span>
            <Escolha valor={f.arquetipoId} onChange={(v) => atualizar({ arquetipoId: v, habilidadesCategoria: [] })} opcoes={cat?.arquetipos || []} aviso="Escolha antes Gênio ou Aprendiz." />
          </div>
        </div>
        {cat && (
          <details className="retratil mt-4 rounded border border-linha bg-black/30 p-3">
            <summary className="cursor-pointer text-[15px] font-semibold text-placar">Ver a evolução da categoria (hoje: nível {nc})</summary>
            <div className="mt-3">
              <Passo>O nível de categoria sobe sozinho com o nível do personagem (níveis 4, 5, 6 e 8).</Passo>
              <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                {cat.evolucao.map((e) => (
                  <div key={e.nivel} className={`cartao ${nc === e.nivel ? 'cartao-ativo' : nc > e.nivel ? '!border-ok/40' : ''}`}>
                    <div className="legenda">Nível de categoria {e.nivel}{nc === e.nivel ? ' · atual' : nc > e.nivel ? ' · concluído' : ''}</div>
                    <p className="mt-1 text-[14px] text-suave">{e.ganhos}</p>
                  </div>
                ))}
              </div>
            </div>
          </details>
        )}
        {f.arquetipoId && (
          <div className="mt-4">
            <div className="legenda mb-2">Habilidades de categoria · {f.habilidadesCategoria.length}/{limiteCat} desbloqueadas</div>
            <Retratil lista="categoria">
              {(aberto) => (
                <div className="grid gap-4 lg:grid-cols-2">
                  {habilidadesCat.map((h) => {
                    const marcada = f.habilidadesCategoria.includes(h.nome);
                    return (
                      <HabilidadeLivro key={`${h.nome}-${aberto}`} h={h} aberto={aberto} acoes={(
                        <button type="button" className={`btn btn-mini ${marcada ? 'btn-primario' : ''}`} onClick={() => alternarCat(h.nome)} aria-pressed={marcada}>
                          {marcada ? '✓ Desbloqueada' : 'Desbloquear'}
                        </button>
                      )} />
                    );
                  })}
                </div>
              )}
            </Retratil>
          </div>
        )}
      </Secao>
    ),
  };

  // ---- Cabeçalho: etapas + modo ----
  const cabecalho = (
    <div className="painel">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <strong className="text-[16px]">{modo === 'passo' ? `Passo ${passo + 1} de ${PASSOS.length} — ${PASSOS[passo].nome}` : 'Montando o personagem'}</strong>
        <button type="button" className="btn btn-mini btn-fantasma" onClick={trocarModo}>
          {modo === 'passo' ? 'Ver tudo de uma vez' : 'Passo a passo'}
        </button>
      </div>
      {modo === 'passo' && (
        <div className="flex flex-wrap gap-2">
          {PASSOS.map((p, i) => (
            <button key={p.id} type="button" aria-current={i === passo ? 'step' : undefined} onClick={() => setPasso(i)}
              className={`chip ${i === passo ? '!border-placar !text-placar' : feitoDe[p.id] ? '!border-ok/60 !text-ok' : ''}`}>
              {feitoDe[p.id] ? '✓' : i + 1} {p.nome}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const ir = (n) => { setPasso(n); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const ultimo = passo === PASSOS.length - 1;

  const conteudo = modo === 'passo' ? (
    <div className="space-y-4">
      {blocos[PASSOS[passo].id]()}
      <div className="flex items-center justify-between gap-3">
        <button type="button" className="btn" disabled={passo === 0} onClick={() => ir(passo - 1)}>← Voltar</button>
        {ultimo
          ? <span className="text-[14px] text-suave">{itens.every((i) => i.feito) ? 'Ficha completa ✓' : 'Última etapa — veja o que falta no resumo.'}</span>
          : <button type="button" className="btn btn-primario" onClick={() => ir(passo + 1)}>Próximo: {PASSOS[passo + 1].nome} →</button>}
      </div>
    </div>
  ) : (
    <div className="space-y-4">
      {blocos['sec-identidade']()}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,380px)_1fr]">
        {blocos['sec-atributos']()}
        {blocos['sec-pericias']()}
      </div>
      {blocos['sec-arma']()}
      {blocos['sec-otica']()}
      {blocos['sec-tendencias']()}
      {blocos['sec-categoria']()}
    </div>
  );

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-4">
        {cabecalho}
        <div className="space-y-3 lg:hidden">
          <details className="painel"><summary className="cursor-pointer text-[15px] font-semibold">Ver o card do meu jogador</summary><div className="mt-3"><CartaoJogador f={f} fichaId={ficha.registro?.id} toast={toast} atualizar={atualizar} /></div></details>
          <ResumoMovel itens={itens} aoIr={irPara} />
        </div>
        {conteudo}
      </div>
      <div className="sticky top-36 hidden max-h-[calc(100vh-10rem)] space-y-3 overflow-y-auto lg:block">
        <div className="painel"><CartaoJogador f={f} fichaId={ficha.registro?.id} toast={toast} atualizar={atualizar} /></div>
        <ResumoLateral itens={itens} aoIr={irPara} existe={existe} />
      </div>
    </div>
  );
}