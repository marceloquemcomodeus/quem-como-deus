
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://dbgkoknnsyzwdagrxrpz.supabase.co";
const supabaseAnonKey = "sb_publishable_ja37X1rvzfOg_iwP-q60QQ_GFALP8gl";

// Instância única com persistência explícita no localStorage
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

/**
 * Utilitário definitivo para DELETE no Painel Admin
 * Garante que a sessão existe e loga o estado da autenticação
 */
export const adminDelete = async (table: string, id: string) => {
  // 1. Auditoria de Sessão
  const { data: { session }, error: authError } = await supabase.auth.getSession();
  
  console.log(`[AUDITORIA DELETE] Tabela: ${table} | ID: ${id}`);
  
  if (authError || !session) {
    console.error("[ERRO] Tentativa de DELETE sem sessão ativa!", authError);
    throw new Error("Sessão administrativa expirada. Por favor, faça login novamente.");
  }

  console.log(`[SESSÃO ATIVA] Usuário: ${session.user.email} | JWT: ${session.access_token.substring(0, 15)}...`);

  // 2. Execução da Exclusão
  const { error, data } = await supabase
    .from(table)
    .delete()
    .eq('id', id);

  if (error) {
    console.error(`[ERRO SUPABASE] Falha ao excluir em ${table}:`, error);
    throw error;
  }

  console.log(`[SUCESSO] Registro excluído com sucesso de ${table}`);
  return data;
};
