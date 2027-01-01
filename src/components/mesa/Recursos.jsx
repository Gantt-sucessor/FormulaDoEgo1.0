import { Contador } from '../ui.jsx';
import { Termo } from '../Termo.jsx';
import { folegoMaximo, pdsMaximo, distanciaChute, distanciaPasse, iniciativa, chamasDisponiveis, chamasGanhas, detalheChamas } from '../../lib/ficha.js';
import { LIMITE_PDE } from '../../regras/habilidades.js';
import { fontesDeDistancia } from '../../regras/modificadores.js';

export function BarraRecursos({ f, atualizar }) {
  const fMax = folegoMaximo(f);
  const folego = Math.min(f.folego ?? fMax, fMax);
  const pdsMax = pdsMaximo();
  const item = (rotulo, id, corpo, barra) => (
    <div className="min-w-0">
      <div className="legenda"><Termo id={id}>{rotulo}</Termo></div>
      {corpo}
      {barra !== undefined && <div className="barra mt-1"><i style={{ width: `${barra}%` }} /></div>}
    </div>
  );
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2 py-2 sm:grid-cols-4">
      {item('Fôlego', 'folego', (
        <span className="flex items-center gap-2"><Contador valor={folego} max={fMax} rotulo="Fôlego" onMenos={() => atualizar({ folego: folego - 1 })} onMais={() => atualizar({ folego: folego + 1 })} /><span className="text-[13px] text-mudo">/{fMax}</span></span>
      ), fMax ? (folego / fMax) * 100 : 0)}
      {item('Esforço', 'pde', (
        <span className="flex items-center gap-2"><Contador valor={f.pde} rotulo="PdE" onMenos={() => atualizar({ pde: f.pde - 1 })} onMais={() => atualizar({ pde: f.pde + 1 })} /><span className={`text-[13px] ${f.pde >= LIMITE_PDE - 1 ? 'text-laranja' : 'text-mudo'}`}>/{LIMITE_PDE}</span></span>
      ), (f.pde / LIMITE_PDE) * 100)}
      {item('Sorte', 'pds', (
        <span className="flex items-center gap-2"><Contador valor={f.pds} max={pdsMax} rotulo="PdS" onMenos={() => atualizar({ pds: f.pds - 1 })} onMais={() => atualizar({ pds: f.pds + 1 })} /><span className="text-[13px] text-mudo">/{pdsMax}</span></span>
      ), (f.pds / pdsMax) * 100)}
      {item('Chama', 'chama', <span title={`Calculado sozinho: ${detalheChamas(f).doNivel} do nível + ${detalheChamas(f).daCategoria} da categoria + ${detalheChamas(f).semModulares} por não ter habilidade modular${detalheChamas(f).doMestre ? `, ${detalheChamas(f).doMestre > 0 ? '+' : ''}${detalheChamas(f).doMestre} do mestre` : ''}, menos as dos talentos guardados`} className="text-xl font-bold">{chamasDisponiveis(f)}<span className="text-sm text-mudo"> / {chamasGanhas(f)} sobram</span></span>)}
    </div>
  );
}

export function Distancias({ f, atualizar }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="cartao">
        <div className="legenda"><Termo id="ddc">Distância de chute</Termo></div>
        <div className="text-2xl font-bold">{distanciaChute(f)}<span className="text-sm text-mudo"> m</span></div>
        {fontesDeDistancia(f.efeitos, 'chute').map((t) => <div key={t} className="text-[13px] text-placar">⚡ {t}</div>)}
        <div className="text-[13px] text-mudo">6 + Precisão ({f.pericias.precisao || 0})</div>
      </div>
      <div className="cartao">
        <div className="legenda"><Termo id="ddp">Distância de passe</Termo></div>
        <div className="text-2xl font-bold">{distanciaPasse(f)}<span className="text-sm text-mudo"> m</span></div>
        {fontesDeDistancia(f.efeitos, 'passe').map((t) => <div key={t} className="text-[13px] text-placar">⚡ {t}</div>)}
        <div className="text-[13px] text-mudo">6 + Visão de jogo ({f.pericias.visao_de_jogo || 0})</div>
      </div>
      <div className="cartao">
        <div className="legenda"><Termo id="iniciativa">Iniciativa</Termo></div>
        <div className="text-2xl font-bold">{iniciativa(f)}</div>
        <div className="text-[13px] text-mudo">Destreza ({f.atributos?.destreza || 0}) + Momento ({f.pericias.momento || 0})</div>
      </div>
    </div>
  );
}
