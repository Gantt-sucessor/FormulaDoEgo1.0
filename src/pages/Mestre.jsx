import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../lib/auth.jsx';
import { useToast } from '../lib/toast.jsx';
import { Link, useRouter } from '../lib/router.jsx';
import { Pagina } from '../components/Layout.jsx';
import { PainelAoVivo } from '../components/PainelAoVivo.jsx';
import { Confirmar } from '../components/ui.jsx';
import { apagarCampanha, buscarFichasDaCampanha, criarCampanha, definirAcessoMesa, definirSuplementosCampanha, entrarNaCampanha, escutarCampanha, listarCampanhasDoMestre } from '../api/campanhas.js';
import { ehDono, podeMestrar } from '../lib/papeis.js';
import { SUPLEMENTOS } from '../lib/suplementos.js';
import { getNomeSalvo, setNomeSalvo } from '../lib/local.js';

/** O mestre escolhe quais suplementos valem na mesa. Fichas com suplemento só entram em mesas que o habilitam. */
function SuplementosDaMesa({ campanha, aoMudar }) {
  const toast = useToast();
  const [ocupado, setOcupado] = useState(false);
  const ativos = campanha.suplementos || [];

  const alternar = async (s) => {
    const ligar = !ativos.includes(s.id);
    setOcupado(true);
    try {
      if (!ligar) {
        const fichas = await buscarFichasDaCampanha(campanha.id);
        const usam = fichas.filter((f) => (f.suplementos || []).includes(s.id));
        if (usam.length) {
          toast(`Não dá para desativar ${s.nome}: ${usam.map((f) => f.nome_personagem).join(', ')} usa. Peça para desativarem o suplemento na ficha primeiro.`, 'erro');
          return;
        }
      }
      aoMudar(await definirSuplementosCampanha(campanha.id, ligar ? [...ativos, s.id] : ativos.filter((x) => x !== s.id)));
      toast(ligar ? `${s.nome} habilitado nesta mesa.` : `${s.nome} desabilitado nesta mesa.`);
    } catch (e) {
      toast(/suplementos/i.test(e.message || '') && /column|coluna/i.test(e.message || '') ? 'O banco ainda não tem a coluna de suplementos: rode supabase/migracao-suplementos.sql no Supabase.' : e.message, 'erro');
    } finally { setOcupado(false); }
  };

  return (
    <section className="painel mb-4 !p-3">
      <div className="legenda mb-2">Suplementos desta mesa</div>
      <p className="mb-2 text-[14px] text-suave">Fichas que usam um suplemento só podem entrar na mesa se você o habilitar aqui.</p>
      <div className="flex flex-wrap gap-2">
        {Object.values(SUPLEMENTOS).map((s) => {
          const on = ativos.includes(s.id);
          return (
            <button key={s.id} type="button" disabled={ocupado} aria-pressed={on} onClick={() => alternar(s)} className={`suplemento-botao ${on ? 'suplemento-ativo' : ''}`}>
              <span className="suplemento-rotulo">⚔ {s.nome}</span>
              <span className="suplemento-estado">{on ? 'habilitado' : 'desabilitado'}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** Só o dono: deixa as fichas privadas e escolhe quem mais (staffs) vê e mexe nas coisas de mestre. */
function AcessoDaMesa({ campanha, aoMudar }) {
  const toast = useToast();
  const [ocupado, setOcupado] = useState(false);
  const [jogadores, setJogadores] = useState([]);
  const staffs = campanha.staffs || [];

  useEffect(() => {
    buscarFichasDaCampanha(campanha.id).then((fichas) => {
      const porJogador = new Map();
      fichas.forEach((f) => {
        if (!f.jogador_id || f.jogador_id === campanha.criador_id) return;
        const atual = porJogador.get(f.jogador_id) || { id: f.jogador_id, nome: f.nome_jogador, personagens: [] };
        atual.personagens.push(f.nome_personagem);
        porJogador.set(f.jogador_id, atual);
      });
      // staff que ainda não tem ficha na mesa continua na lista, para dar para tirar
      staffs.forEach((id) => { if (!porJogador.has(id)) porJogador.set(id, { id, nome: 'Jogador sem ficha na mesa', personagens: [] }); });
      setJogadores([...porJogador.values()]);
    }).catch(() => setJogadores([]));
  }, [campanha.id, campanha.criador_id, staffs.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  const salvar = async (campos, aviso) => {
    setOcupado(true);
    try { aoMudar(await definirAcessoMesa(campanha.id, campos)); toast(aviso); } catch (e) {
      toast(/column|coluna|schema cache/i.test(e.message || '') ? 'O banco ainda não tem as colunas novas: rode supabase/migracao-mesa-privada.sql no Supabase.' : (e.message || 'Não deu pra salvar.'), 'erro');
    } finally { setOcupado(false); }
  };
  const alternarPrivada = () => salvar({ fichas_privadas: !campanha.fichas_privadas }, campanha.fichas_privadas ? 'Fichas abertas: todos veem todas.' : 'Fichas privadas: cada jogador só vê a sua.');
  const alternarStaff = (id) => salvar({ staffs: staffs.includes(id) ? staffs.filter((x) => x !== id) : [...staffs, id] }, staffs.includes(id) ? 'Staff removido.' : 'Staff adicionado: ele já pode abrir o painel do mestre.');

  return (
    <section className="painel mb-4 !p-3">
      <div className="legenda mb-2">Privacidade e staffs</div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={ocupado} aria-pressed={!!campanha.fichas_privadas} onClick={alternarPrivada} className={`suplemento-botao ${campanha.fichas_privadas ? 'suplemento-ativo' : ''}`}>
          <span className="suplemento-rotulo">🔒 Fichas privadas</span>
          <span className="suplemento-estado">{campanha.fichas_privadas ? 'ligado: só você e os staffs veem todas' : 'desligado: todos veem todas'}</span>
        </button>
      </div>
      <div className="mt-3 text-[14px] text-suave">Staffs: veem as fichas mesmo com a mesa privada e usam o painel do mestre (turno, efeitos, PdE, Chama…). Só você apaga a mesa, muda suplementos e escolhe os staffs.</div>
      {jogadores.length === 0 ? <p className="mt-2 text-[14px] text-mudo">Quando alguém entrar na mesa com uma ficha, ele aparece aqui para você escolher.</p> : (
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {jogadores.map((j) => (
            <li key={j.id}>
              <label className="flex cursor-pointer items-start gap-2 rounded border border-linha p-2 text-[14px]">
                <input type="checkbox" className="mt-1" disabled={ocupado} checked={staffs.includes(j.id)} onChange={() => alternarStaff(j.id)} />
                <span><strong className="text-texto">{j.nome}</strong>{j.personagens.length > 0 && <span className="block text-[13px] text-mudo">{j.personagens.join(', ')}</span>}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Painel({ codigo }) {
  const { usuario } = useAuth();
  const toast = useToast();
  const { ir } = useRouter();
  const [campanha, setCampanha] = useState(null);
  const [erro, setErro] = useState('');
  useEffect(() => { entrarNaCampanha(codigo).then(setCampanha).catch((e) => setErro(e.message)); }, [codigo]);
  useEffect(() => {
    if (!campanha?.id) return undefined;
    return escutarCampanha(campanha.id, (nova) => setCampanha((c) => (c ? { ...c, ...nova } : c)));
  }, [campanha?.id]);
  if (erro) return <Pagina><div className="painel text-center text-perigo">{erro}</div></Pagina>;
  if (!campanha) return <Pagina><p className="py-16 text-center text-mudo">Carregando…</p></Pagina>;
  if (!podeMestrar(campanha, usuario)) return <Pagina><div className="painel text-center text-perigo">Só o mestre e os staffs dele abrem este painel. Peça ao mestre para te colocar como staff, ou entre como jogador em <Link para={`/sala/${campanha.codigo}`} className="text-placar">Sala</Link>.</div></Pagina>;
  const dono = ehDono(campanha, usuario) || !campanha.criador_id;

  const apagar = async () => {
    if (!Confirmar(`Apagar a campanha "${campanha.nome}" de vez? Isso apaga também todas as fichas, rolagens e o mapa dela. Essa ação não pode ser desfeita.`)) return;
    try { await apagarCampanha(campanha.id); toast('Campanha apagada.'); ir('/mestre'); } catch (e) { toast(e.message, 'erro'); }
  };
  return (
    <Pagina larga>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link para="/mestre" className="legenda text-placar">← minhas campanhas</Link>
          <h1 className="titulo-pagina mt-1">{campanha.nome}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right"><div className="legenda">Código para os jogadores</div><div className="text-2xl font-bold tracking-[0.3em] text-ouro">{campanha.codigo}</div></div>
          <button type="button" className="btn btn-mini" onClick={() => navigator.clipboard?.writeText(campanha.codigo).then(() => toast('Código copiado!'))}>Copiar</button>
          {dono && <button type="button" className="btn btn-mini btn-perigo" onClick={apagar}>Apagar campanha</button>}
        </div>
      </div>
      {campanha.criador_id && campanha.criador_id === usuario?.id && <SuplementosDaMesa campanha={campanha} aoMudar={setCampanha} />}
      {campanha.criador_id && campanha.criador_id === usuario?.id && <AcessoDaMesa campanha={campanha} aoMudar={setCampanha} />}
      <PainelAoVivo campanha={campanha} mestre />
    </Pagina>
  );
}

function Lista() {
  const { usuario } = useAuth();
  const toast = useToast();
  const { ir } = useRouter();
  const [nome, setNome] = useState(getNomeSalvo);
  const [nomeCampanha, setNomeCampanha] = useState('');
  const [campanhas, setCampanhas] = useState([]);
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => {
    if (!nome.trim()) return setCampanhas([]);
    return listarCampanhasDoMestre(nome.trim()).then(setCampanhas).catch(() => setCampanhas([]));
  }, [nome]);
  useEffect(() => { carregar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const criar = async () => {
    setErro('');
    if (!nome.trim()) return setErro('Preencha seu nome antes de criar a campanha.');
    if (!nomeCampanha.trim()) return setErro('Dê um nome à sua campanha.');
    try {
      setNomeSalvo(nome.trim());
      const c = await criarCampanha(nomeCampanha.trim(), nome.trim(), usuario.id);
      toast('Campanha criada com sucesso!');
      return ir(`/mestre/${c.codigo}`);
    } catch { return setErro('Não deu pra criar a campanha. Confira o Supabase.'); }
  };

  return (
    <Pagina>
      <div className="painel space-y-4">
        <div><div className="legenda text-ouro">Painel do mestre</div><h1 className="titulo-pagina">Suas campanhas</h1></div>
        <label className="block"><span className="campo-label">Seu nome</span>
          <input className="entrada" value={nome} onChange={(e) => setNome(e.target.value)} onBlur={() => { setNomeSalvo(nome.trim()); carregar(); }} /></label>
        {campanhas.length > 0 && (
          <ul className="space-y-2">
            {campanhas.map((c) => (
              <li key={c.id}><Link para={`/mestre/${c.codigo}`} className="cartao no-underline">
                <div className="text-[16px] font-bold uppercase tracking-[0.1em]">{c.nome}</div><div className="text-[13px] text-suave">código {c.codigo}</div>
              </Link></li>
            ))}
          </ul>
        )}
        <hr className="border-linha" />
        <p className="text-[15px] text-suave">Dê um nome para uma campanha nova. Um código é gerado para você compartilhar com os jogadores.</p>
        <label className="block"><span className="campo-label">Nome da campanha</span>
          <input className="entrada" placeholder="ex: Blue Lock — Segunda Seleção" value={nomeCampanha} onChange={(e) => setNomeCampanha(e.target.value)} /></label>
        <button type="button" className="btn btn-ouro w-full" onClick={criar}>Criar campanha</button>
        {erro && <p role="alert" className="text-[15px] text-perigo">{erro}</p>}
      </div>
    </Pagina>
  );
}

export default function Mestre({ codigo }) {
  return codigo ? <Painel codigo={codigo} /> : <Lista />;
}
