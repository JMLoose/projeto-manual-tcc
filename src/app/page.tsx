"use client";

import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import CampoImagem, { lerImagem } from "@/components/CampoImagem";
import {
  CAPITULOS, CAPITULOS_PADRAO, CATALOGO, TEXTOS_BASE, novoRegistro,
  novoRascunho, textoDoCapitulo, type Etapa, type Imagem, type Ponto, type Rascunho, type Registro,
} from "@/lib/modelo";

function Campo({ titulo, valor, mudar, dica, largo = false }: {
  titulo: string; valor: string; mudar: (v: string) => void; dica?: string; largo?: boolean;
}) {
  return <label className={largo ? "field field-full" : "field"}>
    <span className="field-label">{titulo}</span>
    <input value={valor} onChange={e => mudar(e.target.value)} placeholder={`Informe ${titulo.toLowerCase()}`} />
    {dica && <span className="field-help">{dica}</span>}
  </label>;
}

function Caixa({ titulo, children, nota }: { titulo: string; children: ReactNode; nota?: string }) {
  return <section className="card"><div className="card-heading"><h3>{titulo}</h3>{nota && <span className="pill">{nota}</span>}</div>{children}</section>;
}

function Texto({ valor, alterar, descricao }: { valor: string; alterar: (v: string) => void; descricao?: string }) {
  return <label className="field">
    <span className="field-label">{descricao || "Descrição"}</span>
    <textarea value={valor} onChange={e => alterar(e.target.value)} rows={5} />
  </label>;
}

function EditorRegistros({ titulo, itens, mudar, dica }: {
  titulo: string; itens: Registro[]; mudar: (itens: Registro[]) => void; dica: string;
}) {
  const atualizar = (id: string, parcial: Partial<Registro>) => mudar(itens.map(i => i.id === id ? { ...i, ...parcial } : i));
  return <Caixa titulo={titulo} nota="Dinâmico">
    <p className="helper">{dica}</p>
    {itens.map((item, indice) => <div className="repeat" key={item.id}>
      <div className="repeat-top"><strong>Registro {indice + 1}</strong><button className="btn btn-danger btn-small" onClick={() => mudar(itens.filter(i => i.id !== item.id))}>Excluir</button></div>
      <Campo titulo="Título" valor={item.titulo} mudar={titulo => atualizar(item.id, { titulo })} />
      <Texto valor={item.descricao} alterar={descricao => atualizar(item.id, { descricao })} />
      <CampoImagem titulo="Fotografia (opcional)" valor={item.foto} alterar={foto => atualizar(item.id, { foto })} />
    </div>)}
    <button className="btn btn-secondary" onClick={() => mudar([...itens, novoRegistro()])}>＋ Adicionar registro</button>
  </Caixa>;
}

export default function Home() {
  const [rascunho, setRascunho] = useState<Rascunho>(() => novoRascunho());
  const [pagina, setPagina] = useState(0); // 0 = cadastro; 1..16 = capítulos
  const [mostraEditor, setMostraEditor] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const importacaoRef = useRef<HTMLInputElement>(null);

  const alterar = (patch: Partial<Rascunho>) => setRascunho(prev => ({ ...prev, ...patch }));
  const alterarId = (campo: keyof Rascunho["identificacao"], valor: string) => setRascunho(prev => ({ ...prev, identificacao: { ...prev.identificacao, [campo]: valor } }));
  const definirTexto = (cap: number, valor: string) => setRascunho(prev => ({ ...prev, textos: { ...prev.textos, [cap]: valor } }));
  const mudarPagina = (n: number) => { setPagina(n); setMostraEditor(false); setMensagem(""); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const data = rascunho.identificacao;

  const exportarJson = () => {
    const blob = new Blob([JSON.stringify(rascunho, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "rascunho-manual.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    setMensagem("Rascunho baixado. Guarde o arquivo JSON para continuar em outro dia.");
  };
  const importarJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;
    try {
      if (arquivo.size > 35 * 1024 * 1024) throw new Error("Rascunho acima do limite de 35 MB.");
      const lido = JSON.parse(await arquivo.text()) as Rascunho;
      if (lido?.versao !== 1 || !lido.identificacao || !Array.isArray(lido.componentes) || !Array.isArray(lido.pontos) || !lido.textos) throw new Error("Arquivo de rascunho inválido ou incompatível.");
      setRascunho(lido); mudarPagina(0); setMensagem("Rascunho importado com sucesso.");
    } catch(err) { setMensagem(err instanceof Error ? err.message : "Erro ao importar rascunho."); }
    event.target.value = "";
  };
  const gerarWord = async () => {
    if (!data.nome.trim()) { mudarPagina(0); setMensagem("Preencha o nome técnico da máquina antes de gerar o Word."); return; }
    setGerando(true); setMensagem("");
    try {
      const { exportarWord } = await import("@/lib/exportar-word");
      await exportarWord(rascunho);
      setMensagem("Arquivo Word de desenvolvimento gerado. Confira o documento e atualize o sumário no Microsoft Word, se necessário.");
    } catch (err) { console.error(err); setMensagem("Falha na geração do Word: " + (err instanceof Error ? err.message : "Erro desconhecido")); }
    finally { setGerando(false); }
  };
  const pontos = rascunho.pontos;
  const atualizarPonto = (id: string, patch: Partial<Ponto>) => alterar({ pontos: pontos.map(p => p.id === id ? { ...p, ...patch } : p) });
  const etapas = rascunho.etapasOperacao;
  const atualizarEtapa = (id: string, patch: Partial<Etapa>) => alterar({ etapasOperacao: etapas.map(e => e.id === id ? { ...e, ...patch } : e) });
  const capituloFixo = CAPITULOS_PADRAO.has(pagina);
  const componenteSelecionado = (id: string) => rascunho.componentes.includes(id);

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="app-brand"><div className="brand-symbol">M</div><div><strong>Manual de Máquinas</strong><span>Gerador de documentação</span></div></div>
      <div className="sidebar-title">NAVEGAÇÃO DO MANUAL</div>
      <nav aria-label="Capítulos do manual">
        <button className={`nav-item ${pagina===0?"nav-active":""}`} onClick={() => mudarPagina(0)}><span className="nav-num">⌂</span><span className="nav-text">Identificação da máquina</span><span className="nav-mark">✎</span></button>
        {CAPITULOS.map((titulo, i) => {
          const n=i+1; const fixo=CAPITULOS_PADRAO.has(n);
          return <button key={n} className={`nav-item ${pagina===n?"nav-active":""}`} onClick={() => mudarPagina(n)}>
            <span className="nav-num">{n.toString().padStart(2,"0")}</span><span className="nav-text">{titulo}</span><span className="nav-mark" title={fixo?"Texto padrão editável":"Formulário"}>{fixo?"▤":"✎"}</span>
          </button>;
        })}
      </nav>
      <div className="sidebar-foot">PROTÓTIPO ACADÊMICO • ETAPA 1<br/>Sem banco de dados e sem IA</div>
    </aside>

    <main className="main-content">
      <header className="topbar"><div><span className="breadcrumb">Adequação de Máquinas / Manual técnico</span><h1>{pagina===0?"Identificação da máquina":`${pagina}. ${CAPITULOS[pagina-1]}`}</h1><p className="subtitle">{pagina===0?"Configure os dados que aparecem na capa e na identificação.":capituloFixo?"Conteúdo padrão — disponível para leitura e edição opcional.":"Preencha apenas o que se aplica a esta máquina."}</p></div><div className="status-tag">● Desenvolvimento local</div></header>

      <div className="notice"><span className="notice-icon">ⓘ</span><span><strong>Primeira versão funcional.</strong> O Word gerado é um rascunho com os 16 capítulos e os recursos iniciais. Ainda não reproduz todas as páginas, tabelas e figuras do manual original. Textos e imagens técnicas precisam de conferência antes de uso.</span></div>

      {pagina===0 && <>
        <Caixa titulo="Dados para a capa e identificação" nota="Formulário">
          <div className="form-grid">
            <Campo titulo="Nome técnico da máquina" valor={data.nome} mudar={v=>alterarId("nome",v)} largo />
            <Campo titulo="Código (M00000)" valor={data.codigo} mudar={v=>alterarId("codigo",v)} />
            <Campo titulo="Fabricante" valor={data.fabricante} mudar={v=>alterarId("fabricante",v)} />
            <Campo titulo="Modelo" valor={data.modelo} mudar={v=>alterarId("modelo",v)} />
            <Campo titulo="Número de série" valor={data.serie} mudar={v=>alterarId("serie",v)} />
            <Campo titulo="Patrimônio" valor={data.patrimonio} mudar={v=>alterarId("patrimonio",v)} />
            <Campo titulo="Revisão" valor={data.revisao} mudar={v=>alterarId("revisao",v)} />
            <label className="field"><span className="field-label">Data</span><input type="date" value={data.data} onChange={e=>alterarId("data",e.target.value)} /></label>
            <Campo titulo="Idioma" valor={data.idioma} mudar={v=>alterarId("idioma",v)} />
          </div>
        </Caixa>
        <Caixa titulo="Foto de apresentação" nota="1 imagem"><CampoImagem titulo="Vista geral da máquina" valor={rascunho.fotoCapa} alterar={fotoCapa=>alterar({fotoCapa})} dica="O manual comentado solicita somente uma fotografia principal nesta página." /></Caixa>
      </>}

      {pagina>0 && <>
        <Caixa titulo="Conteúdo do modelo" nota={capituloFixo?"Padrão editável":"Texto inicial"}>
          <div className="row-spread"><p className="helper">O texto original foi carregado do manual comentado. Nesta etapa incluímos trechos-base; a migração integral de todas as caixas, tabelas e figuras será feita progressivamente.</p><button className="btn btn-secondary btn-small" onClick={()=>setMostraEditor(!mostraEditor)}>{mostraEditor?"Fechar editor":"Editar texto"}</button></div>
          {mostraEditor ? <>
            <Texto descricao="Texto para este capítulo" valor={textoDoCapitulo(rascunho,pagina)} alterar={v=>definirTexto(pagina,v)} />
            <button className="text-button" onClick={()=>definirTexto(pagina,TEXTOS_BASE[String(pagina)]??"")}>↺ Restaurar texto padrão</button>
          </> : <div className="preview-copy">{textoDoCapitulo(rascunho,pagina).trim() ? textoDoCapitulo(rascunho,pagina).split(/\n\s*\n/).slice(0,3).map((p,i)=><p key={i}>{p}</p>) : <p className="small-muted">Nenhum texto-base cadastrado para este capítulo nesta etapa.</p>}</div>}
          {capituloFixo && <div className="good-note">✓ O usuário não precisa preencher este capítulo para gerar o documento.</div>}
        </Caixa>

        {pagina===1 && <>
          <Caixa titulo="1.11 Componentes de segurança" nota="Seleção dinâmica"><p className="helper">Marque somente os componentes presentes na máquina. Os títulos e descrições selecionados entrarão automaticamente no Word. As imagens oficiais do catálogo serão adicionadas numa etapa seguinte.</p>
            <div className="check-list">{CATALOGO.map(c=><label className="check-option" key={c.id}><input type="checkbox" checked={componenteSelecionado(c.id)} onChange={e=>alterar({componentes:e.target.checked?[...rascunho.componentes,c.id]:rascunho.componentes.filter(v=>v!==c.id)})}/><span><strong>{c.titulo}</strong><small>{c.descricao}</small></span></label>)}</div>
          </Caixa>
          <Caixa titulo="Fotografias de segurança"><p className="helper">1.2 Adesivos de segurança — você pode adicionar mais de uma fotografia.</p>
            <div className="image-grid">{rascunho.adesivos.map(img=><div className="image-tile" key={img.id}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={img.dados} alt={img.nome}/><button className="btn btn-danger btn-small" onClick={()=>alterar({adesivos:rascunho.adesivos.filter(i=>i.id!==img.id)})}>Remover</button></div>)}</div>
            <label className="btn btn-secondary upload-inline">＋ Adicionar adesivo<input type="file" accept="image/png,image/jpeg" multiple onChange={async e=>{const arquivos=[...(e.target.files??[])];for(const arquivo of arquivos)try {const imagem=await lerImagem(arquivo);setRascunho(prev=>({...prev,adesivos:[...prev.adesivos,imagem]}));}catch(err){alert(err instanceof Error?err.message:"Imagem inválida");}e.target.value="";}}/></label>
            <div className="divider"></div><CampoImagem titulo="1.6 Fotografia da intervenção no equipamento" valor={rascunho.fotoIntervencao} alterar={fotoIntervencao=>alterar({fotoIntervencao})}/>
          </Caixa>
        </>}

        {pagina===2 && <Caixa titulo="Informações gerais" nota="Vinculado ao cadastro"><p className="helper">Os dados de identificação da máquina já são reaproveitados aqui. Para alterá-los, utilize a primeira etapa do formulário.</p><div className="mini-facts"><span>Nome: <strong>{data.nome||"Não informado"}</strong></span><span>Modelo: <strong>{data.modelo||"Não informado"}</strong></span><span>Fabricante: <strong>{data.fabricante||"Não informado"}</strong></span><span>Patrimônio: <strong>{data.patrimonio||"Não informado"}</strong></span></div></Caixa>}

        {pagina===8 && <>
          <Caixa titulo="8.2 Visão geral da máquina" nota="Pontos numerados">
            <p className="helper">Envie uma foto geral e clique nos locais que deseja identificar. Cada ponto criará automaticamente um subtópico 8.2.1, 8.2.2, etc., com descrição e foto própria.</p>
            <CampoImagem titulo="Fotografia para identificar os elementos" valor={rascunho.imagemGeral} alterar={imagemGeral=>alterar({imagemGeral,pontos:imagemGeral?pontos:[]})}/>
            {rascunho.imagemGeral && <div className="annotator" onClick={e=>{
              if (e.target instanceof HTMLButtonElement) return;
              const bounds=e.currentTarget.getBoundingClientRect();
              const x=Math.min(100,Math.max(0,((e.clientX-bounds.left)/bounds.width)*100));
              const y=Math.min(100,Math.max(0,((e.clientY-bounds.top)/bounds.height)*100));
              alterar({pontos:[...pontos,{id:crypto.randomUUID(),x,y,titulo:"",descricao:"",foto:null}]});
            }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}<img src={rascunho.imagemGeral.dados} alt="Visão geral para marcação" />
              {pontos.map((p,i)=><button key={p.id} type="button" className="marker" style={{left:`${p.x}%`,top:`${p.y}%`}} title={p.titulo || `Ponto ${i+1}`} onClick={e=>e.stopPropagation()}>{i+1}</button>)}
            </div>}
          </Caixa>
          <Caixa titulo="Elementos identificados" nota={`${pontos.length} pontos`}>
            {pontos.length===0 && <p className="helper">Nenhum ponto ainda. Adicione uma fotografia e clique sobre ela, ou use o botão abaixo.</p>}
            {pontos.map((p,i)=><div className="repeat" key={p.id}><div className="repeat-top"><strong>8.2.{i+1} — Ponto {i+1}</strong><button className="btn btn-danger btn-small" onClick={()=>alterar({pontos:pontos.filter(v=>v.id!==p.id)})}>Excluir</button></div><Campo titulo="Nome do elemento" valor={p.titulo} mudar={titulo=>atualizarPonto(p.id,{titulo})}/><Texto descricao="Descrição técnica" valor={p.descricao} alterar={descricao=>atualizarPonto(p.id,{descricao})}/><CampoImagem titulo="Fotografia deste elemento" valor={p.foto} alterar={foto=>atualizarPonto(p.id,{foto})}/></div>)}
            <button className="btn btn-secondary" onClick={()=>alterar({pontos:[...pontos,{id:crypto.randomUUID(),x:50,y:50,titulo:"",descricao:"",foto:null}]})}>＋ Adicionar elemento manualmente</button>
          </Caixa>
        </>}

        {pagina===9 && <Caixa titulo="Operando os sistemas de segurança" nota="Automático"><p className="helper">Este capítulo utilizará os mesmos componentes selecionados no capítulo 1. Nesta etapa estão previstos Botão de emergência, Reset de segurança e Cortina de luz.</p><div className="mini-facts">{["emergencia","reset","cortina"].map(id=><span key={id}>{componenteSelecionado(id)?"✓":"○"} {CATALOGO.find(c=>c.id===id)?.titulo}</span>)}</div><button className="btn btn-secondary btn-small" onClick={()=>mudarPagina(1)}>Alterar seleção no capítulo 1</button></Caixa>}

        {pagina===10 && <Caixa titulo="10.2 Passos de operação" nota="Etapas dinâmicas"><p className="helper">Cadastre as etapas de operação na ordem desejada. Cada uma recebe título, descrição e foto. O fluxograma gráfico completo será desenvolvido em uma etapa posterior.</p>
          {etapas.map((etapa,i)=><div className="repeat" key={etapa.id}><div className="repeat-top"><strong>Etapa {i+1}</strong><div className="repeat-controls"><button className="btn btn-secondary btn-small" disabled={i===0} onClick={()=>{const a=[...etapas];[a[i-1],a[i]]=[a[i],a[i-1]];alterar({etapasOperacao:a});}}>↑</button><button className="btn btn-secondary btn-small" disabled={i===etapas.length-1} onClick={()=>{const a=[...etapas];[a[i],a[i+1]]=[a[i+1],a[i]];alterar({etapasOperacao:a});}}>↓</button><button className="btn btn-danger btn-small" onClick={()=>alterar({etapasOperacao:etapas.filter(v=>v.id!==etapa.id)})}>Excluir</button></div></div><Campo titulo="Título da tarefa" valor={etapa.titulo} mudar={titulo=>atualizarEtapa(etapa.id,{titulo})}/><Texto valor={etapa.descricao} alterar={descricao=>atualizarEtapa(etapa.id,{descricao})}/><CampoImagem titulo="Foto da etapa" valor={etapa.foto} alterar={foto=>atualizarEtapa(etapa.id,{foto})}/></div>)}
          <button className="btn btn-secondary" onClick={()=>alterar({etapasOperacao:[...etapas,{id:crypto.randomUUID(),titulo:"",descricao:"",foto:null}]})}>＋ Adicionar etapa da operação</button>
        </Caixa>}

        {pagina===13 && <EditorRegistros titulo="Problemas conhecidos" dica="Campos provisórios: título, descrição e fotografia." itens={rascunho.registros13} mudar={registros13=>alterar({registros13})}/>}
        {pagina===14 && <EditorRegistros titulo="Manutenção" dica="Campos provisórios: os planos de manutenção serão estruturados com mais detalhes depois." itens={rascunho.registros14} mudar={registros14=>alterar({registros14})}/>}
        {pagina===15 && <EditorRegistros titulo="Documentos de apoio" dica="Nesta etapa, cadastre referências em texto e imagens. A incorporação de PDFs e outros anexos ainda não está implementada." itens={rascunho.documentos} mudar={documentos=>alterar({documentos})}/>}
        {pagina===16 && <EditorRegistros titulo="Lista de anexos" dica="Cadastre os nomes e descrições dos anexos. Esta etapa não incorpora arquivos externos dentro do Word." itens={rascunho.anexos} mudar={anexos=>alterar({anexos})}/>}
      </>}

      {mensagem && <div className="message" role="status">{mensagem}</div>}
      <footer className="bottom-actions">
        <div className="draft-actions"><button className="btn btn-secondary" onClick={exportarJson}>↓ Salvar rascunho JSON</button><button className="btn btn-secondary" onClick={()=>importacaoRef.current?.click()}>↑ Importar rascunho</button><input ref={importacaoRef} className="hidden-input" type="file" accept="application/json,.json" onChange={importarJson}/></div>
        <div className="right-actions">{pagina>0&&<button className="btn btn-secondary" onClick={()=>mudarPagina(pagina-1)}>← Anterior</button>}{pagina<16&&<button className="btn btn-secondary" onClick={()=>mudarPagina(pagina+1)}>Próximo →</button>}<button className="btn btn-primary" onClick={gerarWord} disabled={gerando}>{gerando?"Gerando...":"▣ Gerar Word"}</button></div>
      </footer>
    </main>
  </div>;
}
