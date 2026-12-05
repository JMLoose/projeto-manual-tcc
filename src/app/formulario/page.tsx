"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { pendenciasParaGerarWord, progressoFormulario, type EstadoEtapa } from "@/lib/progresso-formulario";
import CampoImagem, { lerImagem } from "@/components/CampoImagem";
import { IMAGENS_CATALOGO, OPERACAO_SEGURANCA } from "@/lib/catalogo";
import {
  CAPITULOS, CAPITULOS_PADRAO, COMPONENTES_SEGURANCA, SINALIZADORAS,
  TEXTOS_BASE, novoAnexo, novoDocumentoApoio, novaEtapaCiclo, novoRegistro, novoRascunho, normalizarRascunho, textoDoCapitulo, textoDaSecao,
  novoProblemaCausa, ORIENTACOES_OPERACAO, INTRO_MANUTENCAO, AVISO_MANUTENCAO, FABRICANTE_WEG_PADRAO, novosDadosOutroFabricante,
  type DadosFabricante, type ProblemaCausa, type Etapa, type EtapaCiclo, type DocumentoApoio, type Anexo, type Imagem, type Ponto, type Rascunho, type Registro, type ComponenteInterfacePersonalizado,
} from "@/lib/modelo";
import { BORNES_PADRAO, ROTINA_LIMPEZA_PADRAO, SECOES_TECNICAS } from "@/lib/secoes-tecnicas";
import { NORMAS_PADRAO, COLUNAS_RESPONSABILIDADES, RESPONSABILIDADES_PADRAO } from "@/lib/conteudo-original";
import { CATALOGO_INTERFACE, GRUPOS_INTERFACE, TORRE_LUMINOSA, descricaoIhm, gruposInterfacePresentes, NUMERO_USUARIO, type GrupoInterface } from "@/lib/interface-operacao";

type TipoAviso = "sucesso" | "erro" | "aviso" | "info";

function Campo({ titulo, valor, mudar, dica, largo = false, obrigatorio = false, essencial = false }: {
  titulo: string; valor: string; mudar: (v: string) => void; dica?: string; largo?: boolean; obrigatorio?: boolean; essencial?: boolean;
}) {
  return <label className={largo ? "field field-full" : "field"}>
    <span className="field-label">{titulo} {obrigatorio && <span className="required-mark" title="Obrigatório para gerar o documento">* Obrigatório</span>}{essencial && !obrigatorio && <span className="essential-mark" title="Recomendado para deixar a seção completa">Essencial</span>}</span>
    <input value={valor} onChange={e => mudar(e.target.value)} placeholder={`Informe ${titulo.toLowerCase()}`} />
    {dica && <span className="field-help">{dica}</span>}
  </label>;
}

const CAMPOS_FABRICANTE: Array<{chave:keyof DadosFabricante;titulo:string}> = [
  {chave:"nome",titulo:"Nome do fabricante"},{chave:"endereco",titulo:"Endereço"},
  {chave:"bairro",titulo:"Bairro"},{chave:"cidade",titulo:"Cidade"},
  {chave:"estado",titulo:"Estado"},{chave:"pais",titulo:"País"},
  {chave:"cep",titulo:"CEP"},{chave:"cnpj",titulo:"CNPJ"},
  {chave:"inscricaoEstadual",titulo:"Inscrição Estadual (IE)"},
  {chave:"registroCrea",titulo:"Registro CREA"},{chave:"telefone",titulo:"Telefone"},
  {chave:"site",titulo:"Site"},
];

function CamposFabricante({dados,mudar,exigirNome=false}: {dados:DadosFabricante;mudar:(v:DadosFabricante)=>void;exigirNome?:boolean}) {
  return <div className="form-grid">{CAMPOS_FABRICANTE.map(({chave,titulo})=><Campo key={chave} obrigatorio={exigirNome && chave==="nome"} titulo={titulo} valor={dados[chave]} mudar={valor=>mudar({...dados,[chave]:valor})}/>)}</div>;
}

function EditorFabricantes({rascunho,mudar}: {rascunho:Rascunho;mudar:(x:Partial<Rascunho>)=>void}) {
  return <>
    <Caixa titulo="2.3 Fabricante WEG" nota="Obrigatório • editável">
      <p className="helper">Os dados da WEG são sempre incluídos no Word. Estão pré-preenchidos com o modelo 122264 e podem ser alterados para cada manual.</p>
      <CamposFabricante dados={rascunho.dadosFabricanteWeg} mudar={dadosFabricanteWeg=>mudar({dadosFabricanteWeg})}/>
      <button className="btn btn-secondary btn-small" onClick={()=>mudar({dadosFabricanteWeg:{...FABRICANTE_WEG_PADRAO}})}>↺ Restaurar dados padrão da WEG</button>
    </Caixa>
    <Caixa titulo="Outro fabricante" nota="Opcional">
      <label className="check-option"><input type="checkbox" checked={rascunho.incluirOutroFabricante} onChange={e=>mudar({incluirOutroFabricante:e.target.checked})}/>
        <span><strong>Adicionar outro fabricante</strong><small>O outro fabricante aparecerá no Word junto com a WEG, nunca no lugar dela.</small></span>
      </label>
      {rascunho.incluirOutroFabricante && <>
        <CamposFabricante dados={rascunho.dadosOutroFabricante} exigirNome mudar={dadosOutroFabricante=>mudar({dadosOutroFabricante})}/>
        <button className="btn btn-secondary btn-small" onClick={()=>mudar({dadosOutroFabricante:novosDadosOutroFabricante()})}>↺ Limpar campos do outro fabricante</button>
      </>}
    </Caixa>
  </>;
}

function Caixa({ titulo, children, nota, recolhivel = false }: { titulo: string; children: ReactNode; nota?: string; recolhivel?: boolean }) {
  const [expandida, setExpandida] = useState(!recolhivel);
  return <section className={`card${recolhivel ? " card-recolhivel" : ""}${recolhivel && !expandida ? " card-recolhida" : ""}`}>
    {recolhivel ? <button type="button" className="card-heading card-toggle" aria-expanded={expandida} onClick={() => setExpandida(!expandida)}>
      <span className="section-toggle-chevron" aria-hidden="true" />
      <h3>{titulo}</h3>{nota && <span className="pill">{nota}</span>}
    </button> : <div className="card-heading"><h3>{titulo}</h3>{nota && <span className="pill">{nota}</span>}</div>}
    {expandida && children}
  </section>;
}

function Texto({ valor, alterar, descricao }: { valor: string; alterar: (v: string) => void; descricao?: string }) {
  return <label className="field">
    <span className="field-label">{descricao || "Descrição"}</span>
    <textarea value={valor} onChange={e => alterar(e.target.value)} rows={5} />
  </label>;
}

function TextoPadraoSecao({ numero, valor, alterar, restaurar, recolhivel = false }: {
  numero: string; valor: string; alterar: (novo: string) => void; restaurar: () => void;
  recolhivel?: boolean;
}) {
  const [editando, setEditando] = useState(false);
  const [expandido, setExpandido] = useState(!recolhivel);
  const secao = SECOES_TECNICAS[numero];
  const titulo = numero === "13" ? "Orientações de limpeza" : `${numero} ${secao.titulo}`;
  const texto = editando ? <>
    <Texto valor={valor} alterar={alterar} descricao="Texto padrão editável para esta máquina" />
    <button className="text-button" onClick={restaurar}>↺ Restaurar texto original desta seção</button>
  </> : <div className="section-preview">{valor.split(/\n\s*\n/).filter(Boolean).map((par, i) => <p key={i}>{par}</p>)}</div>;

  // Capítulos compostos apenas por texto padrão: mantém a visualização anterior.
  if (!recolhivel) return <div className="section-editor">
    <div className="section-editor-head"><h4>{titulo} <span className="fixed-mark">Texto padrão · editável</span></h4>
      <button className="btn btn-secondary btn-small" onClick={() => setEditando(!editando)}>{editando ? "Concluir edição" : "Editar texto"}</button></div>
    {texto}
  </div>;

  // Capítulos com campos preenchíveis: inicia recolhido, exibindo só número e título.
  return <div className={`section-editor section-editor-recolhivel${expandido ? " section-editor-expandido" : ""}`}>
    <button type="button" className="section-toggle" aria-expanded={expandido}
      onClick={() => { setExpandido(!expandido); if (expandido) setEditando(false); }}>
      <span className="section-toggle-chevron" aria-hidden="true" />
      <span className="section-toggle-title">{titulo}</span>
    </button>
    {expandido && <div className="section-toggle-body">
      <div className="section-toggle-actions">
        <span className="fixed-mark">Texto padrão · editável</span>
        <button className="btn btn-secondary btn-small" onClick={() => setEditando(!editando)}>{editando ? "Concluir edição" : "Editar texto"}</button>
      </div>
      {texto}
    </div>}
  </div>;
}

/** Duas tabelas independentes do capítulo 15; o layout acompanha Normas e Limpeza. */
function TabelaProblemas({titulo, introducao, itens, mudar}: {
  titulo: string; introducao: string; itens: ProblemaCausa[]; mudar: (x:ProblemaCausa[])=>void;
}) {
  const atualizar = (id:string, parcial:Partial<ProblemaCausa>) => mudar(itens.map(x=>x.id===id?{...x,...parcial}:x));
  return <Caixa titulo={titulo} nota="Tabela editável">
    <p className="helper">{introducao}</p>
    <div className="tech-table-scroll"><table className="tech-table"><thead><tr><th>Problema</th><th>Causa</th><th></th></tr></thead><tbody>
      {itens.map((item,i)=><tr key={item.id}>
        <td><input aria-label={`Problema ${i+1}`} value={item.problema} onChange={e=>atualizar(item.id,{problema:e.target.value})}/></td>
        <td><input aria-label={`Causa do problema ${i+1}`} value={item.causa} onChange={e=>atualizar(item.id,{causa:e.target.value})}/></td>
        <td><button className="btn btn-danger btn-small" onClick={()=>mudar(itens.filter(x=>x.id!==item.id))}>Excluir</button></td>
      </tr>)}
    </tbody></table></div>
    {!itens.length && <p className="small-muted">Nenhum problema cadastrado. Use o botão abaixo para adicionar linhas.</p>}
    <button className="btn btn-secondary btn-small" onClick={()=>mudar([...itens,novoProblemaCausa()])}>＋ Adicionar linha</button>
  </Caixa>;
}

function EditorManutencao({rascunho, mudar}: {rascunho:Rascunho; mudar:(x:Partial<Rascunho>)=>void}) {
  const [processando,setProcessando]=useState(false);
  const [erro,setErro]=useState("");
  const [progresso,setProgresso]=useState("");
  const inputRef=useRef<HTMLInputElement>(null);
  const aceitaTexto = rascunho.manutencaoModo === "texto" || rascunho.manutencaoModo === "ambos";
  const aceitaPdf = rascunho.manutencaoModo === "pdf" || rascunho.manutencaoModo === "ambos";
  return <>
    <Caixa titulo="16. Manutenção — orientações fixas" nota="Conteúdo padronizado">
      <div className="section-preview"><p>{INTRO_MANUTENCAO}</p></div>
      <div className="danger-warning"><strong>PERIGO!</strong><p>{AVISO_MANUTENCAO}</p></div>
      <p className="field-help">Este texto e o aviso de perigo sempre serão inseridos no Word, sem precisar preenchê-los.</p>
    </Caixa>
    <Caixa titulo="16.1 Manutenção periódica" nota="Texto, PDF ou ambos">
      <p className="helper">Escolha como fornecer as orientações de manutenção periódica (16.1). As páginas do PDF serão convertidas em imagens, preservando a aparência original no Word.</p>
      <label className="field"><span className="field-label">Formato do conteúdo</span>
        <select value={rascunho.manutencaoModo} onChange={e=>mudar({manutencaoModo:e.target.value as Rascunho["manutencaoModo"]})}>
          <option value="texto">Somente descrição</option>
          <option value="pdf">Somente PDF</option>
          <option value="ambos">Descrição e PDF</option>
        </select>
      </label>
      {aceitaTexto && <Texto descricao="Descrição da manutenção" valor={rascunho.manutencaoDescricao} alterar={manutencaoDescricao=>mudar({manutencaoDescricao})}/>}
      {aceitaPdf && <div className="pdf-section">
        <input ref={inputRef} className="hidden-input" type="file" accept=".pdf,application/pdf" disabled={processando}
          onChange={async e=>{
            const arquivo=e.target.files?.[0]; e.target.value=""; if(!arquivo)return;
            setErro("");setProcessando(true);setProgresso("Lendo o PDF...");
            try {
              const { pdfParaImagens }=await import("@/lib/pdf-para-imagens");
              const resultado=await pdfParaImagens(arquivo,(atual,total)=>setProgresso(`Convertendo página ${atual} de ${total}...`));
              mudar({manutencaoPdf:resultado});setProgresso(`${resultado.paginas.length} páginas prontas para o Word.`);
            } catch(error) {setErro(error instanceof Error?error.message:"Não foi possível processar o arquivo PDF.");}
            finally {setProcessando(false);}
          }}/>
        <button className="btn btn-secondary" disabled={processando} onClick={()=>inputRef.current?.click()}>
          {processando ? "Processando PDF..." : rascunho.manutencaoPdf ? "↺ Substituir arquivo PDF" : "＋ Selecionar arquivo PDF"}
        </button>
        {rascunho.manutencaoPdf && <div className="file-preview">
          <strong>{rascunho.manutencaoPdf.nome}</strong> — {rascunho.manutencaoPdf.paginas.length} página(s)
          <div className="pdf-thumbnails">{rascunho.manutencaoPdf.paginas.map((img,i)=><img src={img.dados} alt={`Prévia da página ${i+1} do PDF`} key={img.id}/>)}</div>
          <button className="btn btn-danger btn-small" onClick={()=>{mudar({manutencaoPdf:null});setProgresso("");}}>Remover PDF</button>
        </div>}
        {progresso && <p className="field-help" role="status">{progresso}</p>}
        {erro && <p className="pdf-error" role="alert">{erro}</p>}
        <p className="field-help">O PDF é convertido localmente. Até 200 páginas e 20 MB. Cada página ocupa uma folha A4 do Word, com orientação automática e conteúdo não editável internamente. Verifique o resultado final.</p>
      </div>}
      <p className="field-help">A escolha de outro formato não apaga o texto ou o PDF já carregado; apenas define o que será incluído no Word.</p>
    </Caixa>
  </>;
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

/** Subtópicos com título, descrição, foto opcional e reordenação. */
function EditorSubtopicos({ titulo, itens, mudar, prefixo, dica }: {
  titulo: string; itens: Registro[]; mudar: (v: Registro[])=>void; prefixo: string; dica: string;
}) {
  const atualizar = (id: string, patch: Partial<Registro>) => mudar(itens.map(x=>x.id===id ? {...x,...patch}:x));
  return <Caixa titulo={titulo} nota="Subtópicos opcionais">
    <p className="helper">{dica}</p>
    {itens.map((item,i)=><div key={item.id} className="repeat">
      <div className="repeat-top"><strong>{prefixo}.{i+1} {item.titulo || "Sem título"}</strong><div className="repeat-controls">
        <button className="btn btn-secondary btn-small" disabled={i===0} onClick={()=>mudar(moverItem(itens,i,-1))}>↑</button>
        <button className="btn btn-secondary btn-small" disabled={i===itens.length-1} onClick={()=>mudar(moverItem(itens,i,1))}>↓</button>
        <button className="btn btn-danger btn-small" onClick={()=>mudar(itens.filter(x=>x.id!==item.id))}>Excluir</button>
      </div></div>
      <Campo titulo="Título do subtópico" valor={item.titulo} mudar={titulo=>atualizar(item.id,{titulo})}/>
      <Texto descricao="Descrição do procedimento" valor={item.descricao} alterar={descricao=>atualizar(item.id,{descricao})}/>
      <CampoImagem permitirCamera titulo="Foto ilustrativa (opcional)" valor={item.foto} alterar={foto=>atualizar(item.id,{foto})}/>
      {!item.titulo.trim() && <p className="field-help">Preencha o título para identificar este subtópico.</p>}
    </div>)}
    <button className="btn btn-secondary" onClick={()=>mudar([...itens,novoRegistro()])}>＋ Adicionar subtópico</button>
  </Caixa>;
}

function EditorCiclo({ itens, mudar }: { itens: EtapaCiclo[]; mudar: (v:EtapaCiclo[])=>void }) {
  const atualizar=(id:string,patch:Partial<EtapaCiclo>)=>mudar(itens.map(x=>x.id===id?{...x,...patch}:x));
  return <Caixa titulo="12.6 Sequência do ciclo automático" nota="Fluxo linear">
    <p className="helper">Informe a sequência real de operação. Cada etapa possui um nome e uma descrição. A ordem aqui será a mesma do fluxograma no Word.</p>
    {itens.map((item,i)=><div key={item.id} className="repeat">
      <div className="repeat-top"><strong>{i+1}. {item.titulo || "Etapa não identificada"}</strong><div className="repeat-controls">
        <button className="btn btn-secondary btn-small" disabled={i===0} onClick={()=>mudar(moverItem(itens,i,-1))}>↑</button>
        <button className="btn btn-secondary btn-small" disabled={i===itens.length-1} onClick={()=>mudar(moverItem(itens,i,1))}>↓</button>
        <button className="btn btn-danger btn-small" onClick={()=>mudar(itens.filter(x=>x.id!==item.id))}>Excluir</button>
      </div></div>
      <Campo titulo="Nome da etapa" valor={item.titulo} mudar={titulo=>atualizar(item.id,{titulo})}/>
      <Texto descricao="Descrição da operação" valor={item.descricao} alterar={descricao=>atualizar(item.id,{descricao})}/>
    </div>)}
    <button className="btn btn-secondary" onClick={()=>mudar([...itens,novaEtapaCiclo()])}>＋ Adicionar etapa do ciclo</button>
    {itens.length>0 && <div className="cycle-preview"><strong>Prévia da sequência</strong><div className="cycle-steps">{itens.map((item,i)=><div className="cycle-step" key={item.id}><span>{i+1}</span>{item.titulo||`Etapa ${i+1}`}{i<itens.length-1&&<b aria-hidden="true">→</b>}</div>)}</div></div>}
  </Caixa>;
}

function enderecoValido(url:string): boolean {
  try { return ["http:","https:"].includes(new URL(url).protocol); } catch { return false; }
}

function EditorDocumentos({ itens, mudar }: { itens: DocumentoApoio[]; mudar: (v:DocumentoApoio[])=>void }) {
  const atualizar=(id:string,patch:Partial<DocumentoApoio>)=>mudar(itens.map(x=>x.id===id?{...x,...patch}:x));
  return <Caixa titulo="Referências de manuais e documentos" nota="URLs e QR Codes">
    <p className="helper">Cadastre o nome do documento, uma descrição e o endereço completo. O Word mostrará o link e poderá gerar QR Code localmente, sem enviar URLs para serviços externos.</p>
    {itens.map((item,i)=><div key={item.id} className="repeat">
      <div className="repeat-top"><strong>Documento {i+1} — {item.titulo || "Sem título"}</strong><div className="repeat-controls">
        <button className="btn btn-secondary btn-small" disabled={i===0} onClick={()=>mudar(moverItem(itens,i,-1))}>↑</button>
        <button className="btn btn-secondary btn-small" disabled={i===itens.length-1} onClick={()=>mudar(moverItem(itens,i,1))}>↓</button>
        <button className="btn btn-danger btn-small" onClick={()=>mudar(itens.filter(x=>x.id!==item.id))}>Excluir</button>
      </div></div>
      <Campo titulo="Nome do documento" valor={item.titulo} mudar={titulo=>atualizar(item.id,{titulo})}/>
      <Texto descricao="Descrição / finalidade" valor={item.descricao} alterar={descricao=>atualizar(item.id,{descricao})}/>
      <label className="field"><span className="field-label">Endereço HTTPS ou HTTP (URL)</span><input type="url" value={item.url} placeholder="https://exemplo.com/manual" onChange={e=>atualizar(item.id,{url:e.target.value})}/></label>
      {!!item.url.trim()&&!enderecoValido(item.url.trim())&&<p className="field-help">Informe uma URL iniciando com https:// ou http:// para gerar o QR Code.</p>}
      <label className="check-option qr-option"><input type="checkbox" checked={item.gerarQr} onChange={e=>atualizar(item.id,{gerarQr:e.target.checked})}/><span>Gerar QR Code para este link no Word</span></label>
      <CampoImagem titulo="Imagem ou capa do documento (opcional)" valor={item.foto} alterar={foto=>atualizar(item.id,{foto})}/>
    </div>)}
    <button className="btn btn-secondary" onClick={()=>mudar([...itens,novoDocumentoApoio()])}>＋ Adicionar documento de apoio</button>
  </Caixa>;
}

function EditorAnexos({ itens, mudar }: { itens: Anexo[]; mudar: (v:Anexo[])=>void }) {
  const atualizar=(id:string,patch:Partial<Anexo>)=>mudar(itens.map(x=>x.id===id?{...x,...patch}:x));
  return <Caixa titulo="17. Lista de anexos" nota="Relação + PDF em ordem">
    <p className="helper">Cadastre o tipo, o nome e o número/código do documento. A relação será impressa primeiro; depois, as páginas dos PDFs serão adicionadas na mesma ordem da lista. Os PDFs serão inseridos como imagens, preservando o visual original.</p>
    {itens.map((item,i)=><ItemAnexo key={item.id} item={item} indice={i} total={itens.length}
      atualizar={patch=>atualizar(item.id,patch)} excluir={()=>mudar(itens.filter(x=>x.id!==item.id))}
      subir={()=>mudar(moverItem(itens,i,-1))} descer={()=>mudar(moverItem(itens,i,1))}/>)}
    <button className="btn btn-secondary" onClick={()=>mudar([...itens,novoAnexo()])}>＋ Adicionar anexo</button>
    {!!itens.length&&<div className="section-preview"><strong>Prévia da relação no Word</strong>
      {itens.map((item,i)=><p key={item.id}>- {item.titulo.trim()||item.tipo||`Documento ${i+1}`}: {item.referencia.trim()||"Código não informado"} {item.pdf?.paginas.length?`(${item.pdf.paginas.length} página(s) anexada(s))`:"(sem PDF)"}</p>)}
    </div>}
  </Caixa>;
}

function ItemAnexo({item,indice,total,atualizar,excluir,subir,descer}: {
  item:Anexo;indice:number;total:number;atualizar:(x:Partial<Anexo>)=>void;
  excluir:()=>void;subir:()=>void;descer:()=>void;
}) {
  const [processando,setProcessando]=useState(false);
  const [erro,setErro]=useState("");
  const [progresso,setProgresso]=useState("");
  const inputRef=useRef<HTMLInputElement>(null);
  const tipos=["Esquema elétrico","Esquema pneumático","Esquema hidráulico","ART elétrica","ART mecânica","ART","Manual do fabricante","Laudo","Outro documento","Outro"];
  return <div className="repeat">
    <div className="repeat-top"><strong>Anexo {indice+1} — {item.titulo||item.tipo}</strong><div className="repeat-controls">
      <button className="btn btn-secondary btn-small" disabled={indice===0} onClick={subir}>↑</button>
      <button className="btn btn-secondary btn-small" disabled={indice===total-1} onClick={descer}>↓</button>
      <button className="btn btn-danger btn-small" onClick={excluir}>Excluir</button>
    </div></div>
    <label className="field"><span className="field-label">Tipo do documento</span><select value={item.tipo} onChange={e=>{
      const tipo=e.target.value; atualizar({tipo,titulo:(!item.titulo.trim()||item.titulo===item.tipo)?tipo:item.titulo});
    }}>{tipos.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
    <Campo titulo="Nome do documento" valor={item.titulo} mudar={titulo=>atualizar({titulo})} dica="Ex.: Esquema elétrico da máquina, ART elétrica ou ART mecânica"/>
    <Campo titulo="Número / código do documento" valor={item.referencia} mudar={referencia=>atualizar({referencia})} dica="Ex.: 10001517917 ou 10700021-1"/>
    <Texto descricao="Observações (opcional)" valor={item.descricao} alterar={descricao=>atualizar({descricao})}/>
    <div className="pdf-section"><strong className="field-label">Documento PDF</strong>
      <input ref={inputRef} className="hidden-input" type="file" accept=".pdf,application/pdf" disabled={processando}
        onChange={async e=>{
          const arquivo=e.target.files?.[0];e.target.value="";if(!arquivo)return;
          setErro("");setProcessando(true);setProgresso("Lendo arquivo PDF...");
          try {
            const {pdfParaImagens}=await import("@/lib/pdf-para-imagens");
            const pdf=await pdfParaImagens(arquivo,(pagina,total)=>setProgresso(`Convertendo página ${pagina}/${total}...`));
            atualizar({pdf});setProgresso(`${pdf.paginas.length} páginas incluídas.`);
          } catch(error) {setErro(error instanceof Error?error.message:"Erro ao processar PDF.");}
          finally {setProcessando(false);}
        }}/>
      <button className="btn btn-secondary btn-small" disabled={processando} onClick={()=>inputRef.current?.click()}>
        {processando?"Processando PDF...":item.pdf?"↺ Substituir PDF":"＋ Adicionar PDF"}</button>
      {item.pdf&&<div className="file-preview"><strong>{item.pdf.nome}</strong> — {item.pdf.paginas.length} página(s)
        <div className="pdf-thumbnails">{item.pdf.paginas.map((img,i)=><img key={img.id} src={img.dados} alt={`Anexo ${indice+1} — página ${i+1}`}/>)}</div>
        <button className="btn btn-danger btn-small" onClick={()=>{atualizar({pdf:null});setProgresso("");}}>Remover PDF</button>
      </div>}
      {progresso&&<p className="field-help" role="status">{progresso}</p>}
      {erro&&<p className="pdf-error" role="alert">{erro}</p>}
      <p className="field-help">Até 20 MB e 200 páginas por arquivo. Documentos longos podem deixar o JSON e o Word grandes e aumentar o tempo de processamento.</p>
    </div>
    {item.foto&&<CampoImagem titulo="Imagem antiga do rascunho (opcional)" valor={item.foto} alterar={foto=>atualizar({foto})}/>}
  </div>;
}

/** Galeria dinâmica reutilizada para adesivos e botoeiras da própria máquina. */
function GaleriaImagens({ titulo, imagens, alterar, descricao, permitirCamera = false }: {
  titulo: string; imagens: Imagem[]; alterar: (imagens: Imagem[]) => void; descricao?: string; permitirCamera?: boolean;
}) {
  const [erroImagens, setErroImagens] = useState("");
  return <div className="file-section">
    <strong className="field-label">{titulo}</strong>
    {descricao && <p className="helper">{descricao}</p>}
    {erroImagens && <p className="input-feedback-error" role="alert">{erroImagens}</p>}
    <div className="image-grid">{imagens.map((img,i)=><div className="image-tile" key={img.id}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img.dados} alt={`${titulo} ${i+1}`}/>
      <div className="file-actions"><span className="small-muted">Imagem {i+1}</span><button className="btn btn-danger btn-small" onClick={()=>alterar(imagens.filter(x=>x.id!==img.id))}>Remover</button></div>
    </div>)}</div>
    <div className="photo-gallery-actions">
    <label className="btn btn-secondary upload-inline">＋ Inserir imagens
      <input type="file" accept="image/png,image/jpeg" multiple onChange={async e=>{
        const novos: Imagem[] = [];
        setErroImagens("");
        try { for (const arquivo of Array.from(e.target.files ?? [])) novos.push(await lerImagem(arquivo));
          alterar([...imagens, ...novos]);
        } catch(err) { setErroImagens(err instanceof Error ? err.message : "Erro na imagem"); }
        e.target.value="";
      }}/>
    </label>
    {permitirCamera && <label className="btn btn-secondary upload-inline">📷 Tirar foto
      <input type="file" accept="image/*" capture="environment" onChange={async e => {
        const arquivo = e.target.files?.[0]; e.target.value = "";
        if (!arquivo) return;
        setErroImagens("");
        try { alterar([...imagens, await lerImagem(arquivo, true)]); }
        catch(err) { setErroImagens(err instanceof Error ? err.message : "Erro ao tirar foto"); }
      }}/>
    </label>}
    </div>
  </div>;
}

/** Reordena um item, preservando seus dados e seu identificador (também usado nas marcações da imagem). */
function moverItem<T>(itens: T[], indice: number, deslocamento: -1 | 1): T[] {
  const destino = indice + deslocamento;
  if (destino < 0 || destino >= itens.length) return itens;
  const copia = [...itens];
  [copia[indice], copia[destino]] = [copia[destino], copia[indice]];
  return copia;
}

function FluxogramaPreview({ etapas }: { etapas: Etapa[] }) {
  if (!etapas.length) return <p className="helper">Adicione etapas acima para visualizar a sequência de operação.</p>;
  return <div className="flowchart-preview" aria-label="Prévia do fluxo sequencial de operação">
    {etapas.map((etapa, indice) => <div key={etapa.id} className="flow-unit">
      <div className="flow-node">
        <div className="flow-node-header"><span className="flow-number">{indice + 1}</span><strong>{etapa.titulo.trim() || `Etapa ${indice + 1} — sem título`}</strong></div>
        {etapa.descricao.trim() ? <p>{etapa.descricao}</p> : <p className="flow-placeholder">Preencha a descrição desta tarefa.</p>}
        {etapa.foto && <div className="flow-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src={etapa.foto.dados} alt={`Foto da etapa ${indice + 1}`}/>
        </div>}
      </div>
      {indice !== etapas.length - 1 && <div className="flow-connector" aria-hidden="true">↓</div>}
    </div>)}
  </div>;
}

function ItemCatalogo({ id, titulo, descricao, selecionado, mudar }: {
  id: string; titulo: string; descricao: string; selecionado: boolean; mudar: (checked: boolean)=>void;
}) {
  return <label className="check-option catalog-card">
    <input type="checkbox" checked={selecionado} onChange={e=>mudar(e.target.checked)}/>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="catalog-thumb" src={IMAGENS_CATALOGO[id]} alt={`Imagem padronizada de ${titulo}`}/>
    <span><strong>{titulo}</strong><small>{descricao}</small></span>
  </label>;
}


/** Interface de operação independente da lista de segurança do capítulo 1. */
function EditorInterfaceOperacao({ rascunho, mudar }: { rascunho:Rascunho; mudar:(patch:Partial<Rascunho>)=>void }) {
  const escolhidos = rascunho.interfaceOperacaoSelecionados;
  const personalizados = rascunho.componentesInterfacePersonalizados;
  const titulos = gruposInterfacePresentes(escolhidos, personalizados, rascunho.possuiTorreLuminosa, rascunho.possuiIhm);
  const atualizar = (id:string, patch:Partial<ComponenteInterfacePersonalizado>) => mudar({
    componentesInterfacePersonalizados: personalizados.map(item=>item.id===id?{...item,...patch}:item),
  });
  const criarPersonalizado = (grupo:GrupoInterface) => mudar({
    componentesInterfacePersonalizados: [...personalizados,{ ...novoRegistro(), grupo }],
  });
  return <>
    {GRUPOS_INTERFACE.map(grupo=>{
      const prefixo=titulos.find(x=>x.id===grupo.id)?.prefixo;
      const predefinidos=CATALOGO_INTERFACE.filter(item=>item.grupo===grupo.id);
      const proprios=personalizados.filter(item=>item.grupo===grupo.id);
      return <Caixa key={grupo.id} titulo={prefixo ? `${prefixo} ${grupo.titulo}` : `Grupo opcional — ${grupo.titulo}`} nota="Seleção por componente">
        <p className="helper">Marque os dispositivos existentes. Nome, foto e descrição dos componentes padronizados são incorporados automaticamente ao Word.</p>
        <div className="check-list">{predefinidos.map(item=><label key={item.id} className="check-option catalog-card">
          <input type="checkbox" checked={escolhidos.includes(item.id)} onChange={e=>mudar({interfaceOperacaoSelecionados:e.target.checked?[...escolhidos,item.id]:escolhidos.filter(x=>x!==item.id)})}/>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="catalog-thumb" src={item.imagem} alt={`Imagem padronizada: ${item.titulo}`}/>
          <span><strong>{item.titulo}</strong><small>{item.descricao}</small>{item.aviso&&<small className="interface-aviso">{item.aviso}</small>}</span>
        </label>)}</div>
        {proprios.map((item,i)=><div className="repeat" key={item.id}>
          <div className="repeat-top"><strong>{prefixo ? `${prefixo}.${predefinidos.filter(x=>escolhidos.includes(x.id)).length+i+1}` : "Novo"} — {item.titulo || "Componente personalizado"}</strong>
            <div className="repeat-controls"><button className="btn btn-secondary btn-small" disabled={i===0} onClick={()=>mudar({componentesInterfacePersonalizados:trocarPersonalizado(personalizados,grupo.id,i,-1)})}>↑</button>
            <button className="btn btn-secondary btn-small" disabled={i===proprios.length-1} onClick={()=>mudar({componentesInterfacePersonalizados:trocarPersonalizado(personalizados,grupo.id,i,1)})}>↓</button>
            <button className="btn btn-danger btn-small" onClick={()=>mudar({componentesInterfacePersonalizados:personalizados.filter(x=>x.id!==item.id)})}>Excluir</button></div></div>
          <Campo titulo="Nome do componente" valor={item.titulo} mudar={titulo=>atualizar(item.id,{titulo})}/>
          <Texto descricao="Descrição técnica" valor={item.descricao} alterar={descricao=>atualizar(item.id,{descricao})}/>
          <CampoImagem titulo="Foto do componente" valor={item.foto} alterar={foto=>atualizar(item.id,{foto})}/>
          {(!item.titulo.trim() || !item.descricao.trim() || !item.foto)&&<p className="field-help">Pendente: informe nome, descrição e fotografia deste componente.</p>}
        </div>)}
        <button className="btn btn-secondary" onClick={()=>criarPersonalizado(grupo.id)}>＋ Adicionar {grupo.id==="botoes"?"botão":grupo.id==="seletoras"?"seletora":"sinalizadora"} personalizado(a)</button>
      </Caixa>;
    })}
    <Caixa titulo={titulos.find(x=>x.id==="torre")?.prefixo ? `${titulos.find(x=>x.id==="torre")?.prefixo} Torre luminosa` : "Grupo opcional — Torre luminosa"} nota="Opcional">
      <label className="check-option"><input type="checkbox" checked={rascunho.possuiTorreLuminosa} onChange={e=>mudar({possuiTorreLuminosa:e.target.checked})}/>
        <span><strong>A máquina possui torre luminosa</strong><small>Ao marcar, serão incluídas a foto e a descrição do documento de referência.</small></span></label>
      {rascunho.possuiTorreLuminosa&&<div className="interface-preview">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={TORRE_LUMINOSA.imagem} alt="Torre luminosa padronizada"/><p>{TORRE_LUMINOSA.descricao}</p>
      </div>}
    </Caixa>
    <Caixa titulo={titulos.find(x=>x.id==="ihm")?.prefixo ? `${titulos.find(x=>x.id==="ihm")?.prefixo} IHM` : "Grupo opcional — IHM"} nota="Opcional">
      <label className="check-option"><input type="checkbox" checked={rascunho.possuiIhm} onChange={e=>mudar({possuiIhm:e.target.checked})}/>
        <span><strong>A máquina possui IHM</strong><small>A descrição é fixa; a fotografia deve ser enviada para esta máquina. A referência ao capítulo {NUMERO_USUARIO} é automática.</small></span></label>
      {rascunho.possuiIhm&&<>
        <p className="section-preview">{descricaoIhm()}</p>
        <CampoImagem titulo="Fotografia da IHM instalada" valor={rascunho.fotoIhm} alterar={fotoIhm=>mudar({fotoIhm})}/>
        {!rascunho.fotoIhm&&<p className="field-help">Pendente: inclua a fotografia da IHM para completar este item.</p>}
      </>}
    </Caixa>
  </>;
}

function trocarPersonalizado(itens:ComponenteInterfacePersonalizado[], grupo:GrupoInterface, indice:number, deslocamento:-1|1) {
  const indices=itens.map((v,i)=>v.grupo===grupo?i:-1).filter(i=>i>=0);
  const destino=indice+deslocamento;
  if(destino<0||destino>=indices.length)return itens;
  const copia=[...itens];
  [copia[indices[indice]],copia[indices[destino]]]=[copia[indices[destino]],copia[indices[indice]]];
  return copia;
}

function EditorTelasUsuario({ itens, mudar }: { itens:Registro[]; mudar:(v:Registro[])=>void }) {
  const atualizar=(id:string,patch:Partial<Registro>)=>mudar(itens.map(v=>v.id===id?{...v,...patch}:v));
  return <Caixa titulo={`${NUMERO_USUARIO}. Telas e funcionalidades da IHM`} nota="Subtópicos dinâmicos">
    <p className="helper">Cada tela cadastrada gera um subtópico numerado com título, fotografia e descrição. Você pode alterar a ordem a qualquer momento.</p>
    {itens.map((item,i)=><div key={item.id} className="repeat">
      <div className="repeat-top"><strong>{NUMERO_USUARIO}.{i+1} {item.titulo||"Nova tela"}</strong><div className="repeat-controls">
        <button className="btn btn-secondary btn-small" disabled={i===0} onClick={()=>mudar(moverItem(itens,i,-1))}>↑</button>
        <button className="btn btn-secondary btn-small" disabled={i===itens.length-1} onClick={()=>mudar(moverItem(itens,i,1))}>↓</button>
        <button className="btn btn-danger btn-small" onClick={()=>mudar(itens.filter(x=>x.id!==item.id))}>Excluir</button>
      </div></div>
      <Campo titulo="Título da tela" valor={item.titulo} mudar={titulo=>atualizar(item.id,{titulo})}/>
      <Texto descricao="Descrição das funções" valor={item.descricao} alterar={descricao=>atualizar(item.id,{descricao})}/>
      <CampoImagem permitirCamera titulo="Fotografia ou captura da tela da IHM" valor={item.foto} alterar={foto=>atualizar(item.id,{foto})}/>
      {(!item.titulo.trim() || !item.descricao.trim() || !item.foto)&&<p className="field-help">Pendente: informe título, descrição e fotografia para esta tela.</p>}
    </div>)}
    <button className="btn btn-secondary" onClick={()=>mudar([...itens,novoRegistro()])}>＋ Adicionar tela da IHM</button>
  </Caixa>;
}

export default function Home() {
  const [rascunho, setRascunho] = useState<Rascunho>(() => novoRascunho());
  const [pagina, setPagina] = useState(0); // 0 = cadastro; 1..17 = capítulos
  const [mostraEditor, setMostraEditor] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [tipoMensagem, setTipoMensagem] = useState<TipoAviso>("info");
  const [menuCapitulosAberto, setMenuCapitulosAberto] = useState(false);
  const notificar = useCallback((texto: string, tipo: TipoAviso = "info") => {
    setTipoMensagem(tipo);
    setMensagem(texto);
  }, []);
  const [mostrarPendenciasWord, setMostrarPendenciasWord] = useState(false);
  const [reposicionarPonto, setReposicionarPonto] = useState<string | null>(null);
  const importacaoRef = useRef<HTMLInputElement>(null);
  const [manualId, setManualId] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [salvoEm, setSalvoEm] = useState<string | null>(null);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) return;
    let ativo = true;
    setCarregando(true);
    fetch(`/api/manuais/${encodeURIComponent(id)}`, { cache: "no-store" })
      .then(async r => {
        const body = await r.json();
        if (!r.ok) throw new Error(body.erro || "Não foi possível carregar o manual.");
        return body;
      })
      .then(body => {
        if (!ativo) return;
        setRascunho(normalizarRascunho(body.manual.rascunho));
        setManualId(body.manual.id);
        setSalvoEm(body.manual.atualizadoEm);
        notificar("Manual carregado com sucesso. Você pode continuar a edição e salvar novamente.", "sucesso");
      })
      .catch(e => { if (ativo) notificar(`Não foi possível carregar o manual: ${e instanceof Error ? e.message : "erro desconhecido"}`, "erro"); })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, [notificar]);


  const alterar = (patch: Partial<Rascunho>) => setRascunho(prev => ({ ...prev, ...patch }));
  const alterarId = (campo: keyof Rascunho["identificacao"], valor: string) => setRascunho(prev => ({ ...prev, identificacao: { ...prev.identificacao, [campo]: valor } }));
  const alterarTecnico = (campo: keyof Rascunho["dadosTecnicos"], valor: string) => setRascunho(prev=>({ ...prev, dadosTecnicos: { ...prev.dadosTecnicos, [campo]: valor } }));
  const definirTexto = (cap: number, valor: string) => setRascunho(prev => ({ ...prev, textos: { ...prev.textos, [cap]: valor } }));
  const definirTextoSecao = (chave: string, valor: string) => setRascunho(prev => ({ ...prev, textosSecoes: { ...prev.textosSecoes, [chave]: valor } }));
  const restaurarTextoSecao = (chave: string) => setRascunho(prev => {
    const copia = { ...prev.textosSecoes }; delete copia[chave];
    return { ...prev, textosSecoes: copia };
  });
  const mudarPagina = (n: number) => { setPagina(n); setMenuCapitulosAberto(false); setMostraEditor(false); setMensagem(""); setReposicionarPonto(null); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const data = rascunho.identificacao;
  const tecnico = rascunho.dadosTecnicos;

  const exportarJson = () => {
    const blob = new Blob([JSON.stringify(rascunho, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "rascunho-manual.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    notificar("Backup JSON baixado. Guarde o arquivo para continuar o preenchimento depois.", "sucesso");
  };
  const importarJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;
    if (!window.confirm("Importar este JSON substituirá os dados do formulário atual. Deseja continuar?")) {
      event.target.value = "";
      return;
    }
    try {
      if (arquivo.size > 35 * 1024 * 1024) throw new Error("Rascunho acima do limite de 35 MB.");
      const lido = normalizarRascunho(JSON.parse(await arquivo.text()));
      setRascunho(lido); setManualId(null); setSalvoEm(null);
      window.history.replaceState(null, "", "/formulario");
      mudarPagina(0); notificar("Rascunho importado. Para guardá-lo no PostgreSQL, clique em Salvar no banco.", "sucesso");
    } catch(err) { notificar(`Falha ao importar JSON: ${err instanceof Error ? err.message : "Arquivo inválido."}`, "erro"); }
    event.target.value = "";
  };
  const salvarNoBanco = async () => {
    if (salvando || carregando) return;
    setSalvando(true);
    notificar("Salvando o manual no banco de dados...", "info");
    try {
      const url = manualId ? `/api/manuais/${encodeURIComponent(manualId)}` : "/api/manuais";
      const resposta = await fetch(url, {
        method: manualId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rascunho }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro || `Erro HTTP ${resposta.status}`);
      const id = dados.manual.id as string;
      setManualId(id);
      setSalvoEm(dados.manual.atualizadoEm);
      window.history.replaceState(null, "", `/formulario?id=${encodeURIComponent(id)}`);
      notificar("Manual salvo com sucesso no PostgreSQL. Ele já aparece em Manuais criados.", "sucesso");
    } catch (err) {
      notificar("Falha ao salvar. Confira a conexão com o servidor e o PostgreSQL. Detalhes: " + (err instanceof Error ? err.message : "Erro desconhecido"), "erro");
    } finally { setSalvando(false); }
  };

  const gerarWord = async () => {
    if (gerando || carregando) return;
    const faltantes = pendenciasParaGerarWord(rascunho);
    if (faltantes.length > 0) {
      setMostrarPendenciasWord(true);
      notificar(`Word não gerado: há ${faltantes.length} seção(ões) pendente(s). Veja a lista e acesse os capítulos indicados.`, "aviso");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setMostrarPendenciasWord(false);
    setGerando(true);
    setMensagem("");
    try {
      const { exportarWord } = await import("@/lib/exportar-word");
      await exportarWord(rascunho);
      notificar("Word gerado! Confira o arquivo baixado e atualize o sumário no Word, se necessário.", "sucesso");
    } catch (err) {
      console.error(err);
      notificar("Falha ao gerar Word: " + (err instanceof Error ? err.message : "Erro desconhecido"), "erro");
    } finally { setGerando(false); }
  };
  const pontos = rascunho.pontos;
  const atualizarPonto = (id: string, patch: Partial<Ponto>) => alterar({ pontos: pontos.map(p => p.id === id ? { ...p, ...patch } : p) });
  const etapas = rascunho.etapasOperacao;
  const atualizarEtapa = (id: string, patch: Partial<Etapa>) => alterar({ etapasOperacao: etapas.map(e => e.id === id ? { ...e, ...patch } : e) });
  const capituloFixo = CAPITULOS_PADRAO.has(pagina);
  const componenteSelecionado = (id: string) => rascunho.componentes.includes(id);
  const todasEtapas = Array.from({length: CAPITULOS.length + 1}, (_, n) => progressoFormulario(rascunho, n));
  // Progresso considera apenas os capítulos que demandam preenchimento:
  // texto padrão e "não se aplica" não contam como trabalho concluído pelo usuário.
  const etapasPreenchiveis = todasEtapas.filter(v=>v.estado!=="padrao"&&v.estado!=="nao-aplica");
  const prontas = etapasPreenchiveis.filter(v=>v.estado==="concluido").length;
  const percentual = etapasPreenchiveis.length ? Math.round(prontas / etapasPreenchiveis.length * 100) : 100;
  const padronizadas = todasEtapas.filter(v=>v.estado==="padrao").length;
  const naoAplicaveis = todasEtapas.filter(v=>v.estado==="nao-aplica").length;
  const pendenciasWord = pendenciasParaGerarWord(rascunho);
  const rotulosEstado: Record<EstadoEtapa,string> = {pendente:"Pendente",andamento:"Em curso",concluido:"OK",padrao:"Padrão", "nao-aplica":"N/A"};
  const rotulosCompletos: Record<EstadoEtapa,string> = {pendente:"Pendente",andamento:"Em preenchimento",concluido:"Concluído",padrao:"Texto padrão", "nao-aplica":"Não se aplica"};

  return <div className="app-shell">
    <aside className={`sidebar${menuCapitulosAberto ? " sidebar-mobile-open" : ""}`}>
      <div className="app-brand"><Image className="app-logo" src="/identidade/marca-weg-branca.png" alt="WEG" width={43} height={30} priority /><div><strong>Manual de Máquinas</strong><span>Adequação de Máquinas</span></div></div>
      <button type="button" className="sidebar-mobile-toggle" aria-expanded={menuCapitulosAberto} aria-controls="nav-capitulos"
        onClick={() => setMenuCapitulosAberto(aberto => !aberto)}>
        <span>Capítulos · {pagina === 0 ? "Identificação" : `${pagina}. ${CAPITULOS[pagina - 1]}`} · {percentual}%</span>
        <span aria-hidden="true">{menuCapitulosAberto ? "▲" : "▼"}</span>
      </button>
      <div className="nav-home"><Link href="/" onClick={e=>{if(!window.confirm("Voltar ao menu? Salve as alterações recentes no banco antes de sair.")) e.preventDefault();}}>← Menu inicial</Link></div>
      <div className="sidebar-title">PROGRESSO DO MANUAL</div>
      <div className="progress-summary">
        <div className="progress-highlight"><strong>{percentual}%</strong><span>concluído</span></div>
        <div className="progress-track" role="progressbar" aria-label="Progresso do preenchimento do manual" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentual}>
          <div className="progress-fill" style={{width:`${percentual}%`}} />
        </div>
        <div className="progress-count">{prontas} de {etapasPreenchiveis.length} seções com dados · {padronizadas} com texto padrão · {naoAplicaveis} não aplicável(is)</div>
      </div>
      <div className="sidebar-title">CAPÍTULOS</div>
      <nav id="nav-capitulos" aria-label="Capítulos do manual">
        <button className={`nav-item ${pagina===0?"nav-active":""}`} onClick={() => mudarPagina(0)} title="Identificação da máquina">
          <span className="nav-num">00</span><span className="nav-text">Identificação da máquina</span>
          <span className="nav-state-group">
            {pagina===0 && <span className="nav-current-state">{rotulosEstado[todasEtapas[0].estado]}</span>}
            <span className={`nav-indicator status-${todasEtapas[0].estado}`} role="img" aria-label={rotulosCompletos[todasEtapas[0].estado]} title={`${rotulosCompletos[todasEtapas[0].estado]} — ${todasEtapas[0].detalhe}`} />
          </span>
        </button>
        {CAPITULOS.map((titulo, i) => {
          const n=i+1;
          return <button key={n} className={`nav-item ${pagina===n?"nav-active":""}`} onClick={() => mudarPagina(n)} title={titulo}>
            <span className="nav-num">{n.toString().padStart(2,"0")}</span><span className="nav-text">{titulo}</span>
            <span className="nav-state-group">
              {pagina===n && <span className="nav-current-state">{rotulosEstado[todasEtapas[n].estado]}</span>}
              <span className={`nav-indicator status-${todasEtapas[n].estado}`} role="img" aria-label={rotulosCompletos[todasEtapas[n].estado]} title={`${rotulosCompletos[todasEtapas[n].estado]} — ${todasEtapas[n].detalhe}`} />
            </span>
          </button>;
        })}
      </nav>
      <div className="sidebar-foot"><strong>LEGENDA</strong>
        <div className="status-legend">{(["pendente","andamento","concluido","padrao","nao-aplica"] as EstadoEtapa[]).map(e=><span key={e} className="status-legend-item"><i className={`nav-indicator status-${e}`} aria-hidden="true"/>{rotulosCompletos[e]}</span>)}</div>
        PostgreSQL local · versão de desenvolvimento
      </div>
    </aside>

    <main className="main-content">
      {mensagem && <div className={`app-feedback app-feedback-${tipoMensagem}`}
        role={tipoMensagem === "erro" || tipoMensagem === "aviso" ? "alert" : "status"}>
        <span className="app-feedback-symbol" aria-hidden="true">{tipoMensagem === "sucesso" ? "✓" : tipoMensagem === "erro" ? "!" : tipoMensagem === "aviso" ? "!" : "i"}</span>
        <span>{mensagem}</span>
        <button type="button" aria-label="Fechar mensagem" title="Fechar mensagem" onClick={() => setMensagem("")}>×</button>
      </div>}
      <header className="topbar"><div><span className="breadcrumb">Adequação de Máquinas / Manual técnico</span><h1>{pagina===0?"Identificação da máquina":`${pagina}. ${CAPITULOS[pagina-1]}`}</h1><div className="current-progress"><span className={`nav-status status-${todasEtapas[pagina].estado}`}>{rotulosEstado[todasEtapas[pagina].estado]}</span><small>{todasEtapas[pagina].detalhe}</small></div><p className="subtitle">{pagina===0?"Configure os dados que aparecem na capa e na identificação.":capituloFixo?"Conteúdo padrão — disponível para leitura e edição opcional.":"Preencha apenas o que se aplica a esta máquina."}</p></div><div className="status-tag">{carregando ? "● Carregando..." : salvando ? "● Salvando..." : manualId ? "● Manual salvo no banco" : "● Novo manual"}</div></header>

      <div className="notice"><span className="notice-icon">ⓘ</span><span><b>* Obrigatório</b>: campo exigido na geração. <b>Essencial</b>: considerado no progresso e na liberação do Word. <b>Texto padrão</b>: conteúdo já preenchido, que pode ser editado. Salve as alterações no banco antes de sair.</span></div>

      {mostrarPendenciasWord && pendenciasWord.length > 0 && (
        <section className="word-pendencias" role="alert" aria-label="Pendências para gerar o Word">
          <div className="word-pendencias-heading">
            <div>
              <strong>Manual incompleto — {pendenciasWord.length} seção(ões) pendente(s)</strong>
              <p>Para liberar a geração do Word, conclua os campos essenciais indicados abaixo. Clique no capítulo para acessá-lo.</p>
            </div>
            <button type="button" className="btn btn-secondary btn-small" onClick={() => setMostrarPendenciasWord(false)}>Fechar lista</button>
          </div>
          <ul className="word-pendencias-list">
            {pendenciasWord.map(item => (
              <li key={item.pagina}>
                <button type="button" className="word-pendencias-link" onClick={() => mudarPagina(item.pagina)}>
                  {item.titulo} <span aria-hidden="true">→</span>
                </button>
                <span>{item.detalhes.join(" · ")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {pagina===0 && <>
        <Caixa titulo="Dados para a capa e identificação" nota="Formulário">
          <div className="form-grid identification-grid">
            <Campo obrigatorio titulo="Nome técnico da máquina" valor={data.nome} mudar={v=>alterarId("nome",v)} largo />
            <Campo titulo="Código (M00000)" valor={data.codigo} mudar={v=>alterarId("codigo",v)} />
            <Campo titulo="Modelo" valor={data.modelo} mudar={v=>alterarId("modelo",v)} />
            <Campo titulo="Número de série" valor={data.serie} mudar={v=>alterarId("serie",v)} />
            <Campo essencial titulo="Patrimônio" valor={data.patrimonio} mudar={v=>alterarId("patrimonio",v)} />
            <div className="field"><span className="field-label">Fabricantes</span><div className="section-preview"><p>WEG (obrigatório){rascunho.incluirOutroFabricante ? ` + ${rascunho.dadosOutroFabricante.nome||"outro fabricante"}` : ""}</p></div><span className="field-help">Edite os dados na seção 2.3.</span></div>
            <Campo titulo="Revisão" valor={data.revisao} mudar={v=>alterarId("revisao",v)} />
            <label className="field"><span className="field-label">Data</span><input type="date" value={data.data} onChange={e=>alterarId("data",e.target.value)} /></label>
            <Campo titulo="Idioma" valor={data.idioma} mudar={v=>alterarId("idioma",v)} />
          </div>
        </Caixa>
        <Caixa titulo="Foto de apresentação" nota="1 imagem"><CampoImagem permitirCamera titulo="Vista geral da máquina" valor={rascunho.fotoCapa} alterar={fotoCapa=>alterar({fotoCapa})} dica="O manual comentado solicita somente uma fotografia principal nesta página." /></Caixa>
      </>}

      {pagina>0 && <>
        {![5,6,7,11,13,14,15,16,17].includes(pagina) && <Caixa key={pagina} titulo="Conteúdo do modelo" nota={capituloFixo?"Padrão editável":"Texto inicial"} recolhivel={![3, 5, 6, 14].includes(pagina)}>
          <div className="row-spread"><p className="helper">O texto original foi carregado do manual comentado. Nesta etapa incluímos trechos-base; a migração integral de todas as caixas, tabelas e figuras será feita progressivamente.</p><button className="btn btn-secondary btn-small" onClick={()=>setMostraEditor(!mostraEditor)}>{mostraEditor?"Fechar editor":"Editar texto"}</button></div>
          {mostraEditor ? <>
            <Texto descricao="Texto para este capítulo" valor={textoDoCapitulo(rascunho,pagina)} alterar={v=>definirTexto(pagina,v)} />
            <button className="text-button" onClick={()=>definirTexto(pagina,TEXTOS_BASE[String(pagina)]??"")}>↺ Restaurar texto padrão</button>
          </> : <div className="preview-copy">{textoDoCapitulo(rascunho,pagina).trim() ? textoDoCapitulo(rascunho,pagina).split(/\n\s*\n/).map((p,i)=><p key={i}>{p}</p>) : <p className="small-muted">Nenhum texto-base cadastrado para este capítulo nesta etapa.</p>}</div>}
          {capituloFixo && <div className="good-note">✓ O usuário não precisa preencher este capítulo para gerar o documento.</div>}
        </Caixa>}

        {[1,2,3,5,6,7,12,13,14,17].includes(pagina) && <Caixa titulo="Conteúdo técnico padronizado" nota="Editável por seção">
          <p className="helper">Estas seções já são preenchidas com o conteúdo padrão do manual. Você só precisa editá-las se houver uma necessidade específica da máquina. Elas aparecem automaticamente no Word e no sumário.</p>
          {Object.keys(SECOES_TECNICAS).filter(chave => Number(chave.split(".")[0])===pagina).sort((a,b)=>a.localeCompare(b,"pt-BR",{numeric:true})).map(chave => <TextoPadraoSecao
            key={chave} numero={chave} valor={textoDaSecao(rascunho,chave)}
            recolhivel={![3, 5, 6, 14].includes(pagina)}
            alterar={valor=>definirTextoSecao(chave,valor)} restaurar={()=>restaurarTextoSecao(chave)} />)}
          {![12].includes(pagina) && rascunho.textos[String(pagina)] && rascunho.textos[String(pagina)] !== TEXTOS_BASE[String(pagina)] &&
            <div className="legacy-note"><strong>Texto adicional preservado de um rascunho anterior:</strong>
              <Texto valor={rascunho.textos[String(pagina)]} alterar={valor=>definirTexto(pagina,valor)}/>
              <p className="field-help">Este texto será inserido como observação complementar no Word. Não substitui os subtópicos estruturados acima.</p></div>}
        </Caixa>}

        {pagina===4 && <Caixa titulo="4. Referências normativas" nota="Tabela padrão editável">
          <p className="helper">Relação extraída do manual original. Confirme com a Engenharia de Segurança quais normas se aplicam à máquina e suas edições vigentes antes de publicar; alguns códigos do arquivo-base podem exigir revisão. A lista não é uma verificação automática de conformidade.</p>
          <div className="tech-table-scroll"><table className="tech-table"><thead><tr><th>Norma / referência</th><th>Descrição</th><th></th></tr></thead><tbody>
            {rascunho.normas.map((item,i)=><tr key={item.id}>
              <td><input aria-label={`Norma ${i+1}`} value={item.codigo} onChange={e=>alterar({normas:rascunho.normas.map(n=>n.id===item.id?{...n,codigo:e.target.value}:n)})}/></td>
              <td><input aria-label={`Descrição da norma ${i+1}`} value={item.descricao} onChange={e=>alterar({normas:rascunho.normas.map(n=>n.id===item.id?{...n,descricao:e.target.value}:n)})}/></td>
              <td><button className="btn btn-danger btn-small" onClick={()=>alterar({normas:rascunho.normas.filter(n=>n.id!==item.id)})}>Excluir</button></td>
            </tr>)}</tbody></table></div>
          <div className="inline-actions"><button className="btn btn-secondary btn-small" onClick={()=>alterar({normas:[...rascunho.normas,{id:crypto.randomUUID(),codigo:"",descricao:""}]})}>＋ Adicionar referência</button>
          <button className="btn btn-secondary btn-small" onClick={()=>alterar({normas:NORMAS_PADRAO.map(n=>({...n}))})}>↺ Restaurar tabela</button></div>
        </Caixa>}

        {pagina===1 && <Caixa titulo="1.4 Matriz de responsabilidades" nota="Conteúdo do modelo">
          <p className="helper">Tabela reproduzida com base nos símbolos da versão comentada. A validação das atribuições cabe aos responsáveis técnicos. O texto explicativo de 1.4 pode ser editado acima.</p>
          <div className="tech-table-scroll"><table className="tech-table matrix-table"><thead><tr><th>Parte</th>{COLUNAS_RESPONSABILIDADES.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>
            {RESPONSABILIDADES_PADRAO.map(linha=><tr key={linha.parte}><td>{linha.parte}</td>{linha.situacoes.map((s,i)=><td key={i} title={s}>{s==="habilitado"?"✓":s==="nao-habilitado"?"✕":"●"}</td>)}</tr>)}
          </tbody></table></div>
          <p className="field-help">✓ Habilitado para a função. ✕ Não habilitado. ● Responsável em garantir os procedimentos seguros.</p>
        </Caixa>}

        {pagina===6 && <Caixa titulo="6.2 Suspensão da máquina" nota="Ilustrações padrão do modelo">
          <p className="helper">As duas ilustrações abaixo foram extraídas do manual comentado. Serão incluídas automaticamente no Word, sem enviar fotografias adicionais.</p>
          <div className="fixed-image-grid"><div><img src="/ilustracoes/suspensao-olhal.png" alt="Uso de olhal de elevação"/><span>Uso de olhal de elevação</span></div><div><img src="/ilustracoes/uso-empilhadeira.png" alt="Uso de empilhadeira"/><span>Uso de empilhadeira</span></div></div>
        </Caixa>}

        {pagina===7 && <>
          <Caixa titulo="7.1 Identificação dos bornes" nota="Tabela editável">
            <p className="helper">Esta tabela usa os valores do manual-base como padrão. Confirme os bornes com o esquema elétrico da máquina antes de gerar um manual para uso técnico.</p>
            <div className="tech-table-scroll"><table className="tech-table"><thead><tr><th>Número do borne</th><th>Cor do borne</th><th>Designação</th><th></th></tr></thead><tbody>
              {rascunho.bornesAlimentacao.map((borne,i)=><tr key={borne.id}>
                {(["numero","cor","designacao"] as const).map(campo=><td key={campo}><input aria-label={`${campo} linha ${i+1}`} value={borne[campo]} onChange={e=>alterar({bornesAlimentacao:rascunho.bornesAlimentacao.map(b=>b.id===borne.id?{...b,[campo]:e.target.value}:b)})}/></td>)}
                <td><button className="btn btn-danger btn-small" onClick={()=>alterar({bornesAlimentacao:rascunho.bornesAlimentacao.filter(b=>b.id!==borne.id)})}>Excluir</button></td>
              </tr>)}</tbody></table></div>
            <div className="inline-actions"><button className="btn btn-secondary btn-small" onClick={()=>alterar({bornesAlimentacao:[...rascunho.bornesAlimentacao,{id:crypto.randomUUID(),numero:"",cor:"",designacao:""}]})}>＋ Adicionar borne</button>
              <button className="btn btn-secondary btn-small" onClick={()=>alterar({bornesAlimentacao:BORNES_PADRAO.map(x=>({...x}))})}>↺ Restaurar tabela padrão</button></div>
          </Caixa>
          <Caixa titulo="7.3 e 7.4 — Chave geral" nota="Fotos específicas da máquina">
            <p className="helper">O manual comentado pede uma fotografia da chave geral para ligar e outra para desligar. As duas fotos entram no Word com legenda automática.</p>
            <CampoImagem permitirCamera titulo="7.3 — Chave geral na posição ON" valor={rascunho.fotoChaveLigada} alterar={fotoChaveLigada=>alterar({fotoChaveLigada})}/>
            <div className="divider"/>
            <CampoImagem permitirCamera titulo="7.4 — Chave geral na posição OFF" valor={rascunho.fotoChaveDesligada} alterar={fotoChaveDesligada=>alterar({fotoChaveDesligada})}/>
            {(!rascunho.fotoChaveLigada || !rascunho.fotoChaveDesligada) && <p className="field-help">Pendente: inclua as duas fotografias quando estiverem disponíveis.</p>}
          </Caixa>
        </>}

        {pagina===13 && <Caixa titulo="Rotina de limpeza" nota="Tabela padrão editável">
          <p className="helper">As quatro tarefas iniciais vêm da tabela do manual-base. Ajuste somente se a rotina for diferente nesta máquina.</p>
          <div className="tech-table-scroll"><table className="tech-table"><thead><tr><th>Momento</th><th>Atividade</th><th>Periodicidade</th><th></th></tr></thead><tbody>
            {rascunho.rotinaLimpeza.map((item,i)=><tr key={item.id}>
              {(["momento","atividade","periodicidade"] as const).map(campo=><td key={campo}><input aria-label={`${campo} linha ${i+1}`} value={item[campo]} onChange={e=>alterar({rotinaLimpeza:rascunho.rotinaLimpeza.map(v=>v.id===item.id?{...v,[campo]:e.target.value}:v)})}/></td>)}
              <td><button className="btn btn-danger btn-small" onClick={()=>alterar({rotinaLimpeza:rascunho.rotinaLimpeza.filter(v=>v.id!==item.id)})}>Excluir</button></td>
            </tr>)}</tbody></table></div>
          <div className="inline-actions"><button className="btn btn-secondary btn-small" onClick={()=>alterar({rotinaLimpeza:[...rascunho.rotinaLimpeza,{id:crypto.randomUUID(),momento:"",atividade:"",periodicidade:""}]})}>＋ Adicionar tarefa</button>
            <button className="btn btn-secondary btn-small" onClick={()=>alterar({rotinaLimpeza:ROTINA_LIMPEZA_PADRAO.map(x=>({...x}))})}>↺ Restaurar rotina padrão</button></div>
          <div className="good-note">✓ Este capítulo já possui conteúdo padrão. Você não precisa alterar a tabela para gerar o documento.</div>
        </Caixa>}

        {pagina===1 && <>
          <Caixa titulo="1.11 Componentes de segurança" nota="Preenchimento essencial">
            <p className="field-help">Para concluir o capítulo 1: selecione os componentes de segurança existentes, inclua a foto da intervenção e ao menos uma foto das botoeiras de emergência instaladas. Os adesivos e o fluxograma não entram neste indicador.</p>
            <p className="helper">Marque os dispositivos presentes na máquina. Títulos, imagens e descrições padronizadas do manual entram automaticamente no Word, sem exigir cadastro de fotos.</p>
            <div className="check-list">{COMPONENTES_SEGURANCA.map(c=><ItemCatalogo key={c.id} id={c.id} titulo={c.titulo} descricao={c.descricao} selecionado={componenteSelecionado(c.id)} mudar={checked=>alterar({componentes:checked?[...rascunho.componentes,c.id]:rascunho.componentes.filter(v=>v!==c.id)})}/>)}</div>
          </Caixa>
          <Caixa titulo="1.12 Sinalizadoras" nota="Catálogo com imagens">
            <p className="helper">As sinalizadoras aparecem em uma seção própria, com numeração independente dos componentes 1.11.</p>
            <div className="check-list">{SINALIZADORAS.map(c=><ItemCatalogo key={c.id} id={c.id} titulo={c.titulo} descricao={c.descricao} selecionado={componenteSelecionado(c.id)} mudar={checked=>alterar({componentes:checked?[...rascunho.componentes,c.id]:rascunho.componentes.filter(v=>v!==c.id)})}/>)}</div>
          </Caixa>
          <Caixa titulo="Fotografias específicas da máquina">
            <GaleriaImagens titulo="1.2 Adesivos de segurança" imagens={rascunho.adesivos} alterar={adesivos=>alterar({adesivos})} descricao="Você pode adicionar várias fotografias dos adesivos." />
            <div className="divider"></div>
            <CampoImagem permitirCamera titulo="1.6 Intervenção no equipamento (essencial)" valor={rascunho.fotoIntervencao} alterar={fotoIntervencao=>alterar({fotoIntervencao})}/>
            <div className="divider"></div>
            <GaleriaImagens titulo="1.14.1 Botoeiras de emergência instaladas (essencial)" imagens={rascunho.fotosEmergencia} alterar={fotosEmergencia=>alterar({fotosEmergencia})} permitirCamera descricao="Fotos das botoeiras instaladas nesta máquina. Não são as imagens fixas do catálogo." />
            <div className="divider" />
            <CampoImagem titulo="1.16 Fluxograma real do sistema de segurança" valor={rascunho.fotoFluxogramaSeguranca} alterar={fotoFluxogramaSeguranca=>alterar({fotoFluxogramaSeguranca})} dica="Envie um fluxograma validado para a máquina. O fluxograma da DOOSAN do manual-base não é copiado automaticamente para outras máquinas."/>
          </Caixa>
        </>}

        {pagina===2 && <>
          <Caixa titulo="2.2 Dados técnicos da máquina" nota="Tabela do manual">
            <p className="helper">Estes campos reproduzem a tabela de identificação técnica do modelo comentado. Patrimônio, série e modelo já vêm do cadastro inicial.</p>
            <div className="mini-facts"><span>Patrimônio: <strong>{data.patrimonio||"Não informado"}</strong></span><span>Modelo: <strong>{data.modelo||"Não informado"}</strong></span><span>Número de série: <strong>{data.serie||"Não informado"}</strong></span></div>
            <div className="form-grid">
              <Campo titulo="Descrição breve" valor={tecnico.descricaoBreve} mudar={v=>alterarTecnico("descricaoBreve",v)} largo />
              <Campo essencial titulo="Tipo de máquina" valor={tecnico.tipoMaquina} mudar={v=>alterarTecnico("tipoMaquina",v)} />
              <Campo essencial titulo="Aplicação" valor={tecnico.aplicacao} mudar={v=>alterarTecnico("aplicacao",v)} />
              <Campo essencial titulo="Tensão de alimentação" valor={tecnico.tensaoAlimentacao} mudar={v=>alterarTecnico("tensaoAlimentacao",v)} />
              <Campo titulo="Corrente máxima de consumo" valor={tecnico.correnteMaxima} mudar={v=>alterarTecnico("correnteMaxima",v)} />
              <Campo titulo="Frequência" valor={tecnico.frequencia} mudar={v=>alterarTecnico("frequencia",v)} />
              <Campo titulo="Potência instalada" valor={tecnico.potenciaInstalada} mudar={v=>alterarTecnico("potenciaInstalada",v)} />
              <Campo titulo="Configuração da rede elétrica" valor={tecnico.configuracaoRede} mudar={v=>alterarTecnico("configuracaoRede",v)} />
              <Campo titulo="Controle" valor={tecnico.controle} mudar={v=>alterarTecnico("controle",v)} />
              <Campo titulo="Data de fabricação" valor={tecnico.dataFabricacao} mudar={v=>alterarTecnico("dataFabricacao",v)} dica="Ex.: 11/2011, conforme a plaqueta." />
            </div>
          </Caixa>
          <EditorFabricantes rascunho={rascunho} mudar={alterar}/>
          <Caixa titulo="2.4 Etiquetas de identificação" nota="Fotos opcionais nesta etapa">
            <p className="helper">O modelo contém três etiquetas. Nesta etapa elas entram no Word como fotografias; a reconstrução editável das plaquetas será realizada posteriormente.</p>
            <CampoImagem titulo="Etiqueta de identificação da máquina" valor={rascunho.fotoPlaqueta} alterar={fotoPlaqueta=>alterar({fotoPlaqueta})}/>
            <CampoImagem titulo="Etiqueta elétrica do painel principal" valor={rascunho.fotoPlaquetaEletrica} alterar={fotoPlaquetaEletrica=>alterar({fotoPlaquetaEletrica})}/>
            <CampoImagem titulo="Etiqueta elétrica do painel de segurança" valor={rascunho.fotoPlaquetaSeguranca} alterar={fotoPlaquetaSeguranca=>alterar({fotoPlaquetaSeguranca})}/>
          </Caixa>
        </>}

        {pagina===8 && <>
          <Caixa titulo="8.1 Utilização da máquina" nota="Descrição específica">
            <p className="helper">Descreva a utilização da máquina, suas operações principais e características relevantes, seguindo o exemplo de 8.1 no manual-base. Este texto será incluído antes da visão geral.</p>
            <Texto descricao="Utilização e finalidade da máquina" valor={rascunho.utilizacaoMaquina} alterar={utilizacaoMaquina=>alterar({utilizacaoMaquina})}/>
          </Caixa>
          <Caixa titulo="8.2 Visão geral da máquina" nota="Pontos numerados">
            <p className="helper">Adicione uma fotografia e clique sobre ela para marcar cada elemento. Use “Reposicionar” junto ao elemento para mudar o local de um marcador já criado, sem perder seu texto ou sua foto.</p>
            <CampoImagem permitirCamera titulo="Fotografia para identificar os elementos" valor={rascunho.imagemGeral} alterar={imagemGeral=>{alterar({imagemGeral,pontos:imagemGeral?pontos:[]});setReposicionarPonto(null)}}/>
            {rascunho.imagemGeral && <>
              <p className="marker-hint">{reposicionarPonto ? "Clique no novo local da foto para mover o marcador selecionado." : "Clique na foto para criar um novo ponto numerado."}</p>
              {reposicionarPonto && <button className="btn btn-secondary btn-small" onClick={()=>setReposicionarPonto(null)}>Cancelar reposicionamento</button>}
              <div className="annotator" onClick={e=>{
                if (e.target instanceof HTMLButtonElement) return;
                const bounds=e.currentTarget.getBoundingClientRect();
                const x=Math.min(100,Math.max(0,((e.clientX-bounds.left)/bounds.width)*100));
                const y=Math.min(100,Math.max(0,((e.clientY-bounds.top)/bounds.height)*100));
                if (reposicionarPonto) { alterar({pontos:pontos.map(p=>p.id===reposicionarPonto?{...p,x,y}:p)});setReposicionarPonto(null); }
                else alterar({pontos:[...pontos,{id:crypto.randomUUID(),x,y,titulo:"",descricao:"",foto:null}]});
              }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}<img src={rascunho.imagemGeral.dados} alt="Visão geral para marcação" />
                {pontos.map((p,i)=><button key={p.id} type="button" className={`marker ${reposicionarPonto===p.id?"marker-active":""}`} style={{left:`${p.x}%`,top:`${p.y}%`}} title={`${p.titulo || `Ponto ${i+1}`} — clique para reposicionar`} onClick={e=>{e.stopPropagation();setReposicionarPonto(p.id)}}>{i+1}</button>)}
              </div>
            </>}
          </Caixa>
          <Caixa titulo="Elementos identificados" nota={`${pontos.length} pontos`}>
            {pontos.length===0 && <p className="helper">Nenhum ponto cadastrado. Envie uma foto e clique sobre ela, ou use o botão abaixo. Cada ponto corresponde a um subtópico 8.2.1, 8.2.2 etc.</p>}
            {pontos.map((p,i)=><div className="repeat" key={p.id}>
              <div className="repeat-top"><strong>8.2.{i+1} — {p.titulo || `Ponto ${i+1}`}</strong><div className="repeat-controls">
                <button className="btn btn-secondary btn-small" disabled={i===0} onClick={()=>alterar({pontos:moverItem(pontos,i,-1)})} title="Mover elemento para cima">↑</button>
                <button className="btn btn-secondary btn-small" disabled={i===pontos.length-1} onClick={()=>alterar({pontos:moverItem(pontos,i,1)})} title="Mover elemento para baixo">↓</button>
                <button className="btn btn-secondary btn-small" disabled={!rascunho.imagemGeral} onClick={()=>setReposicionarPonto(p.id)}>Reposicionar</button>
                <button className="btn btn-danger btn-small" onClick={()=>{alterar({pontos:pontos.filter(v=>v.id!==p.id)});if(reposicionarPonto===p.id)setReposicionarPonto(null)}}>Excluir</button>
              </div></div>
              <Campo titulo="Nome do elemento" valor={p.titulo} mudar={titulo=>atualizarPonto(p.id,{titulo})}/>
              <Texto descricao="Descrição técnica" valor={p.descricao} alterar={descricao=>atualizarPonto(p.id,{descricao})}/>
              <CampoImagem permitirCamera titulo="Fotografia deste elemento" valor={p.foto} alterar={foto=>atualizarPonto(p.id,{foto})}/>
              {(!p.titulo.trim() || !p.descricao.trim() || !p.foto) && <p className="field-help">Pendente: preencha nome, descrição e fotografia para concluir este subtópico.</p>}
            </div>)}
            <button className="btn btn-secondary" onClick={()=>alterar({pontos:[...pontos,{id:crypto.randomUUID(),x:50,y:50,titulo:"",descricao:"",foto:null}]})}>＋ Adicionar elemento manualmente</button>
            <p className="helper" style={{marginTop:12}}>Ao mudar a ordem dos elementos, a numeração dos marcadores e subtópicos será atualizada no Word.</p>
          </Caixa>
        </>}

        {pagina===9 && <EditorInterfaceOperacao rascunho={rascunho} mudar={alterar}/>}

        {pagina===11 && <>
          <Caixa titulo="Capítulo 11 — Usuário" nota="Sempre presente no manual">
            {rascunho.possuiIhm ? <p className="helper">A máquina possui IHM. As telas cadastradas abaixo aparecem no Word com a numeração de subtópicos correspondente.</p> :
            <div className="good-note">Não se aplica a este equipamento. Marque a opção IHM no capítulo 9 caso a máquina possua uma interface homem-máquina.</div>}
            {!rascunho.possuiIhm && rascunho.telasUsuario.length>0 && <p className="field-help">Existem telas salvas neste rascunho. Elas estão preservadas, mas não serão incluídas no Word enquanto a opção IHM estiver desmarcada.</p>}
          </Caixa>
          {rascunho.possuiIhm && <EditorTelasUsuario itens={rascunho.telasUsuario} mudar={telasUsuario=>alterar({telasUsuario})}/>}
        </>}

        {pagina===10 && <Caixa titulo="Operando os sistemas de segurança" nota="Reaproveita capítulo 1">
          <p className="helper">O capítulo 10 usa automaticamente os componentes selecionados no capítulo 1, com as fotos e descrições específicas de operação do manual-base. Se nenhum desses três for marcado, não serão criados seus subtópicos.</p>
          <div className="operations-preview">{OPERACAO_SEGURANCA.map(item=><div className={`operation-card ${componenteSelecionado(item.id)?"operation-selected":""}`} key={item.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.imagem} alt={item.legenda}/><div><strong>{componenteSelecionado(item.id)?"✓ Incluído: ":"○ Não incluído: "}{item.titulo}</strong><p>{item.descricao.split("\n")[0]}</p></div>
          </div>)}</div>
          <button className="btn btn-secondary btn-small" onClick={()=>mudarPagina(1)}>Alterar seleção no capítulo 1</button>
        </Caixa>}

        {pagina===12 && <>
          <Caixa titulo="Orientação da estrutura do capítulo 10" nota="6 seções">
            <p className="helper">12.1 (EPIs) e 12.3 (alarmes) usam textos padrão editáveis. Em 12.4, 12.5 e 12.6, você pode criar subtópicos. O formulário de etapas do 12.2 continua disponível abaixo.</p>
          </Caixa>
          <Caixa titulo="12.3 Resetando alarmes — imagem específica" nota="Opcional">
            <CampoImagem permitirCamera titulo="Fotografia da tela ou do comando de reset de alarmes" valor={rascunho.fotoResetAlarmes} alterar={fotoResetAlarmes=>alterar({fotoResetAlarmes})}/>
          </Caixa>
          <Caixa titulo="12.2 Operação da máquina" nota="Etapas dinâmicas">
            <p className="helper">Cadastre as tarefas na sequência real de operação: título, descrição e foto. Use as setas para reordenar. A prévia mostra o fluxo em sequência; o Word exporta cada etapa com texto e fotografia editáveis, conectadas por setas.</p>
            {etapas.map((etapa,i)=><div className="repeat" key={etapa.id}>
              <div className="repeat-top"><strong>Etapa {i+1} — {etapa.titulo || "Sem título"}</strong><div className="repeat-controls">
                <button className="btn btn-secondary btn-small" disabled={i===0} onClick={()=>alterar({etapasOperacao:moverItem(etapas,i,-1)})}>↑</button>
                <button className="btn btn-secondary btn-small" disabled={i===etapas.length-1} onClick={()=>alterar({etapasOperacao:moverItem(etapas,i,1)})}>↓</button>
                <button className="btn btn-danger btn-small" onClick={()=>alterar({etapasOperacao:etapas.filter(v=>v.id!==etapa.id)})}>Excluir</button>
              </div></div>
              <Campo titulo="Título da tarefa" valor={etapa.titulo} mudar={titulo=>atualizarEtapa(etapa.id,{titulo})}/>
              <Texto descricao="Descrição do procedimento" valor={etapa.descricao} alterar={descricao=>atualizarEtapa(etapa.id,{descricao})}/>
              <CampoImagem permitirCamera titulo="Foto da etapa" valor={etapa.foto} alterar={foto=>atualizarEtapa(etapa.id,{foto})}/>
              {(!etapa.titulo.trim() || !etapa.descricao.trim() || !etapa.foto) && <p className="field-help">Pendente: título, descrição e fotografia compõem o procedimento completo.</p>}
            </div>)}
            <button className="btn btn-secondary" onClick={()=>alterar({etapasOperacao:[...etapas,{id:crypto.randomUUID(),titulo:"",descricao:"",foto:null}]})}>＋ Adicionar etapa de operação</button>
          </Caixa>
          <Caixa titulo="Prévia do fluxograma de operação" nota={`${etapas.length} etapas`}>
            <p className="helper">Fluxo sequencial simples (início → etapas → fim). Ramificações de decisão, alarmes e condições especiais serão definidas numa versão posterior.</p>
            <FluxogramaPreview etapas={etapas}/>
          </Caixa>
          <EditorSubtopicos titulo="12.4 Modo manual" prefixo="12.4" dica="Adicione os movimentos disponíveis na máquina (título, descrição e fotografia opcional)." itens={rascunho.subtopicosModoManual} mudar={subtopicosModoManual=>alterar({subtopicosModoManual})}/>
          <EditorSubtopicos titulo="12.5 Operando no modo automático" prefixo="12.5" dica="Descreva pré-requisitos, início de ciclo e procedimentos específicos para esta máquina." itens={rascunho.subtopicosModoAutomatico} mudar={subtopicosModoAutomatico=>alterar({subtopicosModoAutomatico})}/>
          <EditorCiclo itens={rascunho.etapasCiclo} mudar={etapasCiclo=>alterar({etapasCiclo})}/>
          <EditorSubtopicos titulo="12.6 Informações complementares do ciclo" prefixo="12.6" dica="Subtópicos opcionais, por exemplo pausa e retomada do ciclo." itens={rascunho.subtopicosCiclo} mudar={subtopicosCiclo=>alterar({subtopicosCiclo})}/>
        </>}

        {pagina===15 && <>
          <TabelaProblemas titulo="15.1 Problemas mais frequentes"
            introducao="Lista dos problemas mais frequentes que a máquina pode ter e suas causas:"
            itens={rascunho.problemasFrequentes} mudar={problemasFrequentes=>alterar({problemasFrequentes})}/>
          <TabelaProblemas titulo="15.2 Problemas mais perigosos"
            introducao="Lista dos problemas mais perigosos que a máquina pode ter e suas causas:"
            itens={rascunho.problemasPerigosos} mudar={problemasPerigosos=>alterar({problemasPerigosos})}/>
          <Caixa titulo="15.3 Atenção à operação e configuração" nota="Texto padrão">
            <div className="section-preview">{ORIENTACOES_OPERACAO.split("\n").map((l,i)=><p key={i}>{l}</p>)}</div>
            <p className="field-help">As orientações do modelo são incluídas automaticamente, sem necessidade de cadastro.</p>
          </Caixa>
          {rascunho.textos["15"]?.trim() && <Caixa titulo="Texto adicional de rascunho anterior" nota="Legado"><Texto valor={rascunho.textos["15"]} alterar={v=>definirTexto(15,v)}/><p className="field-help">Texto preservado para evitar perda de dados anteriores. Confira antes de gerar o Word.</p></Caixa>}
          {rascunho.registros13.length>0 && <EditorRegistros titulo="Registros do formulário antigo" dica="Dados anteriores preservados. Revise e transfira informações para as tabelas acima; os registros continuam incluídos ao final deste capítulo enquanto existirem." itens={rascunho.registros13} mudar={registros13=>alterar({registros13})}/>}
        </>}
        {pagina===16 && <>
          <EditorManutencao rascunho={rascunho} mudar={alterar}/>
          {rascunho.textos["16"]?.trim() && rascunho.textos["16"]!==TEXTOS_BASE["16"] && <Caixa titulo="Texto adicional de rascunho anterior" nota="Legado"><Texto valor={rascunho.textos["16"]} alterar={v=>definirTexto(16,v)}/></Caixa>}
          {rascunho.registros14.length>0 && <EditorRegistros titulo="Registros antigos de manutenção" dica="Esses dados foram preservados de rascunhos anteriores. Serão mantidos como conteúdo complementar no Word enquanto existirem." itens={rascunho.registros14} mudar={registros14=>alterar({registros14})}/>}
        </>}
        {pagina===16 && <>
          <Caixa titulo="16.2 Tipos de manutenção" nota="Descrição padronizada"><p className="helper">Manutenção corretiva, preventiva e preditiva aparecem automaticamente no Word.</p></Caixa>
          <TextoPadraoSecao recolhivel numero="16.3" valor={textoDaSecao(rascunho,"16.3")} alterar={v=>definirTextoSecao("16.3",v)} restaurar={()=>restaurarTextoSecao("16.3")}/>
          <EditorDocumentos itens={rascunho.documentos} mudar={documentos=>alterar({documentos})}/>
          <TextoPadraoSecao recolhivel numero="16.3.2" valor={textoDaSecao(rascunho,"16.3.2")} alterar={v=>definirTextoSecao("16.3.2",v)} restaurar={()=>restaurarTextoSecao("16.3.2")}/>
          <Caixa titulo="16.3.2 Telas de configuração de manutenção" nota="Fotos opcionais">
            <GaleriaImagens titulo="Imagens das telas de manutenção" imagens={rascunho.telasManutencao} alterar={telasManutencao=>alterar({telasManutencao})} descricao="Insira somente imagens sem senhas ou outros dados sensíveis visíveis."/>
          </Caixa>
        </>}
        {pagina===17 && <EditorAnexos itens={rascunho.anexos} mudar={anexos=>alterar({anexos})}/>}
      </>}

      {carregando && <div className="message" role="status">Carregando os dados e as imagens do PostgreSQL...</div>}
      {salvoEm && <div className="field-help" style={{marginBottom:8}}>Último salvamento: {new Date(salvoEm).toLocaleString("pt-BR")}</div>}

      <footer className="bottom-actions">
        <div className="draft-actions"><button className="btn btn-primary" onClick={salvarNoBanco} disabled={salvando || carregando}>{salvando ? "Salvando..." : manualId ? "✓ Atualizar no banco" : "▣ Salvar no banco"}</button><button className="btn btn-secondary" onClick={exportarJson}>↓ Backup JSON</button><button className="btn btn-secondary" onClick={()=>importacaoRef.current?.click()}>↑ Importar rascunho</button><input ref={importacaoRef} className="hidden-input" type="file" accept="application/json,.json" onChange={importarJson}/></div>
        <div className="right-actions">{pagina>0&&<button className="btn btn-secondary" onClick={()=>mudarPagina(pagina-1)}>← Anterior</button>}{pagina<CAPITULOS.length&&<button className="btn btn-secondary" onClick={()=>mudarPagina(pagina+1)}>Próximo →</button>}<button className="btn btn-primary" onClick={gerarWord} disabled={gerando || carregando} title={pendenciasWord.length ? "Clique para conferir os campos pendentes antes de gerar o Word" : "Gerar o manual Word"}>{gerando?"Gerando...":"▣ Gerar Word"}</button></div>
      </footer>
    </main>
  </div>;
}
