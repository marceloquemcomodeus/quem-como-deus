
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '../../../../services/supabaseAdmin';

console.log('✅✅✅ [SERVIDOR] ROUTE FILE CARREGADO (Se você não ver isso no terminal, o arquivo não está sendo compilado/rodado)');

/**
 * ROTA DE EXCLUSÃO ADMINISTRATIVA
 */
export async function POST(request: Request) {
  console.log('🔥 [SERVIDOR] API HIT: /api/admin/delete (Method: POST)');
  
  let body: any = {};

  try {
    body = await request.json();
    const { table, id } = body;

    console.log(`🔥 [SERVIDOR] Payload Recebido -> Tabela: '${table}', ID: '${id}'`);

    if (!table || !id) {
      console.error('❌ [SERVIDOR] Dados incompletos:', body);
      return NextResponse.json({ error: 'Tabela e ID são obrigatórios no corpo da requisição.' }, { status: 400 });
    }

    // Execução da exclusão ignorando RLS
    console.log(`🔥 [SERVIDOR] Executando supabaseAdmin.delete...`);
    const { error, count } = await supabaseAdmin
      .from(table)
      .delete({ count: 'exact' })
      .eq('id', id);

    if (error) {
      console.error(`❌ [SERVIDOR] Erro do Supabase:`, error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    console.log(`✅ [SERVIDOR] Sucesso. Registros afetados:`, count);
    
    return NextResponse.json({ success: true, message: 'Registro excluído com sucesso.' });

  } catch (err: any) {
    console.error('💥 [SERVIDOR] Erro Crítico:', err.message);
    return NextResponse.json({ 
      error: 'Erro interno no servidor de exclusão.',
      details: err.message 
    }, { status: 500 });
  }
}
