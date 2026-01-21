
import { supabase } from './supabaseClient';

/**
 * ADMIN API SERVICE - SPA MODE
 * Executa operações diretamente no Supabase usando a sessão autenticada do usuário.
 * Não depende de API Routes (backend) que não existem em ambientes Vite/Static.
 */

export const adminApiService = {
  async delete(table: string, id: string): Promise<void> {
    console.log(`🔥 [SPA] Iniciando exclusão direta na tabela '${table}' ID: ${id}`);

    // 1. Verificar Sessão
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      console.error("❌ [SPA] Falha de Sessão:", sessionError);
      throw new Error("Sessão expirada ou usuário não logado. Faça login novamente.");
    }

    console.log(`✅ [SPA] Sessão ativa para: ${session.user.email}`);

    // 2. Executar Delete Direto (Confia no RLS 'Admin All Access')
    const { error, count } = await supabase
      .from(table)
      .delete({ count: 'exact' })
      .eq('id', id);

    if (error) {
      console.error(`❌ [SPA] Erro do Supabase ao excluir:`, error.message);
      // Tratamento de erro de chave estrangeira (FK)
      if (error.code === '23503') {
        throw new Error("Não é possível excluir este item pois existem registros dependentes (ex: eventos vinculados a este local).");
      }
      throw new Error(error.message);
    }

    // Nota: count pode ser null em algumas configurações, mas error é o principal
    console.log(`✅ [SPA] Exclusão realizada. Registros afetados: ${count}`);
  }
};
