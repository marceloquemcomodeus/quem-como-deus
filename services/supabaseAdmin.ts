
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://dbgkoknnsyzwdagrxrpz.supabase.co";
// A chave deve estar no arquivo .env.local como SUPABASE_SERVICE_ROLE_KEY
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Diagnóstico de inicialização
if (!serviceRoleKey) {
  console.error("❌ [CRÍTICO] SUPABASE_SERVICE_ROLE_KEY não encontrada nas variáveis de ambiente. O modo Admin falhará.");
} else {
  // Log de segurança (apenas indicando sucesso, não expondo a chave)
  if (typeof window === 'undefined') {
     console.log("✅ [SERVER] Supabase Admin inicializado com Service Role.");
  }
}

/**
 * CLIENTE ADMIN - NUNCA EXPOR AO BROWSER
 * Ignora políticas de RLS e possui privilégios totais.
 */
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey || '', {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});
