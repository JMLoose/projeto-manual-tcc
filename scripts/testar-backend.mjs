/**
 * Teste ponta a ponta da API local. Cria um registro de TESTE, consulta, atualiza e
 * apaga somente ESSE registro. Não apaga manuais criados pelo usuário.
 * Execute após npm run dev e após a configuração do Prisma.
 */
const urlBase = process.env.APP_URL || 'http://localhost:3000';
let id = null;
const imgBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/CwAAAABJRU5ErkJggg==';
async function chamada(caminho, opts={}) {
  const r = await fetch(new URL(caminho,urlBase), opts);
  const j = await r.json();
  if(!r.ok) throw Error(`${opts.method||'GET'} ${caminho}: ${r.status} ${j.erro || JSON.stringify(j)}`);
  return j;
}
const enviar = body => ({headers:{'Content-Type':'application/json'},body:JSON.stringify({rascunho:body})});
function exemplo(nome) {
  return {
    versao:9,
    identificacao:{nome,patrimonio:'TESTE-API',modelo:'DEV',codigo:'TESTE',fabricante:'WEG'},
    fotoCapa:{id:'img-teste',nome:'teste.png',largura:1,altura:1,dados:`data:image/png;base64,${imgBase64}`},
    componentes:[], textos:{}, documentos:[], anexos:[],
  };
}
try {
  const created = await chamada('/api/manuais',{method:'POST',...enviar(exemplo('Teste automático de backend'))});
  id = created.manual.id;
  console.log('OK — Criar',id);
  const list = await chamada('/api/manuais');
  if (!list.manuais.some(x=>x.id===id)) throw Error('O registro criado não aparece na lista');
  console.log('OK — Listar');
  const loaded = await chamada(`/api/manuais/${id}`);
  if (!loaded.manual.rascunho.fotoCapa.dados.startsWith('data:image/png;base64,')) throw Error('Imagem não foi recuperada');
  console.log('OK — Recuperar manual e imagem');
  const edited=exemplo('Teste editado');
  await chamada(`/api/manuais/${id}`,{method:'PUT',...enviar(edited)});
  const updated = await chamada(`/api/manuais/${id}`);
  if (updated.manual.rascunho.identificacao.nome!=='Teste editado') throw Error('Edição não persistiu');
  console.log('OK — Atualizar');
  await chamada(`/api/manuais/${id}`,{method:'DELETE'});
  id=null;
  console.log('OK — Excluir');
  console.log('\nSUCESSO: API e PostgreSQL funcionando para criar, listar, recuperar, atualizar e excluir.');
} catch(e) {
  console.error('FALHA NO TESTE:',e.message);
  process.exitCode=1;
} finally {
  if (id) {
    try { await chamada(`/api/manuais/${id}`,{method:'DELETE'}); console.log('Registro temporário removido.'); }
    catch(e) { console.error('ATENÇÃO: registro temporário',id,'não foi removido:',e.message); }
  }
}
