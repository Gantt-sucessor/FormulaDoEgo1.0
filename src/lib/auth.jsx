import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase.js';

const AuthCtx = createContext({ usuario: null, carregando: true, recuperando: false, terminarRecuperacao: () => {}, sair: async () => {} });

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  // Link do e-mail "Esqueci minha senha": o supabase já cria a sessão, mas o jogador ainda precisa escolher a senha nova.
  const [recuperando, setRecuperando] = useState(() => typeof window !== 'undefined' && /type=recovery/.test(window.location.hash));

  useEffect(() => {
    let vivo = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!vivo) return;
      setUsuario(data.session?.user ?? null);
      setCarregando(false);
    });
    const { data: assinatura } = supabase.auth.onAuthStateChange((evento, sessao) => {
      if (evento === 'PASSWORD_RECOVERY') setRecuperando(true);
      setUsuario(sessao?.user ?? null);
    });
    return () => { vivo = false; assinatura.subscription.unsubscribe(); };
  }, []);

  const sair = async () => { await supabase.auth.signOut(); setUsuario(null); };
  return <AuthCtx.Provider value={{ usuario, carregando, recuperando, terminarRecuperacao: () => setRecuperando(false), sair }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
