"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { normalizarRascunho } from "@/lib/modelo";
import { pendenciasParaGerarWord } from "@/lib/progresso-formulario";

type ManualLista = {
  id: string;
  nome: string;
  patrimonio: string;
  modelo: string;
  codigo: string;
  criadoEm: string;
  atualizadoEm: string;
};

function dataBR(s: string) { return new Date(s).toLocaleString("pt-BR"); }

export default function ManuaisCriados() {
  const [manuais, setManuais] = useState<ManualLista[]>([]);
  const [pesquisa, setPesquisa] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [excluindo, setExcluindo] = useState<string | null>(null);
  const [gerando, setGerando] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "erro" | "sucesso" | "aviso"; texto: string } | null>(null);
  const [falhaCarregamento, setFalhaCarregamento] = useState(false);

  useEffect(() => {
    let ativo = true;
    fetch("/api/manuais", { cache: "no-store" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.erro || "Erro ao consultar banco"); return j; })
      .then(j => { if (ativo) setManuais(j.manuais ?? []); })
      .catch(e => {
        if (!ativo) return;
        setFalhaCarregamento(true);
        setAviso({ tipo: "erro", texto: "Não foi possível consultar os manuais. Verifique a conexão com o servidor e o PostgreSQL. " + (e instanceof Error ? e.message : "") });
      })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, []);

  const filtrados = useMemo(() => {
    const q = pesquisa.toLocaleLowerCase("pt-BR").trim();
    return manuais.filter(m => !q || [m.nome,m.patrimonio,m.modelo,m.codigo].some(x => x.toLocaleLowerCase("pt-BR").includes(q)));
  }, [manuais, pesquisa]);

  const excluir = async (manual: ManualLista) => {
    if (!window.confirm(`Excluir definitivamente "${manual.nome}"? Esta ação apagará os dados e arquivos locais desse manual.`)) return;
    setExcluindo(manual.id); setAviso(null);
    try {
      const r = await fetch(`/api/manuais/${encodeURIComponent(manual.id)}`, { method:"DELETE" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro || "Falha ao excluir");
      setManuais(lista => lista.filter(m => m.id !== manual.id));
      setAviso({ tipo: "sucesso", texto: `Manual "${manual.nome}" excluído com sucesso.` });
    } catch (e) { setAviso({ tipo: "erro", texto: "Não foi possível excluir o manual: " + (e instanceof Error ? e.message : "erro desconhecido") }); }
    finally { setExcluindo(null); }
  };

  const gerarWord = async (manual: ManualLista) => {
    if (gerando || excluindo) return;
    setGerando(manual.id); setAviso(null);
    try {
      const r = await fetch(`/api/manuais/${encodeURIComponent(manual.id)}`, { cache:"no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro || "Falha ao ler o manual");
      const rascunho = normalizarRascunho(j.manual.rascunho);
      const pendencias = pendenciasParaGerarWord(rascunho);
      if (pendencias.length) {
        setAviso({ tipo: "aviso", texto: `O manual "${manual.nome}" ainda possui ${pendencias.length} seção(ões) pendente(s): ${pendencias.slice(0, 3).map(p => p.titulo).join(", ")}${pendencias.length > 3 ? "..." : ""}. Abra em Editar para concluir antes de gerar o Word.` });
        return;
      }
      const { exportarWord } = await import("@/lib/exportar-word");
      await exportarWord(rascunho);
      setAviso({ tipo: "sucesso", texto: `Word de "${manual.nome}" gerado com sucesso.` });
    } catch (e) { setAviso({ tipo: "erro", texto: "Falha ao gerar Word: " + (e instanceof Error ? e.message : "erro desconhecido") }); }
    finally { setGerando(null); }
  };

  return <main className="ui-page">
    <header className="ui-topbar"><Image className="ui-logo" src="/identidade/marca-weg.png" alt="WEG" width={43} height={30} priority /><div className="ui-brand-text"><div className="ui-brandname">Manual de Máquinas</div><div className="ui-brandcaption">Adequação de Máquinas</div></div><span className="ui-top-label">Ambiente de desenvolvimento</span></header>
    <div className="ui-container">
      <Link href="/" className="ui-back">← Voltar ao menu</Link>
      <section className="ui-hero ui-hero-list"><div className="ui-eyebrow">Biblioteca de documentos</div><h1>Manuais criados</h1><p>Consulte os registros do banco local e gerencie os documentos existentes.</p></section>
      <div className="ui-list-actions"><label className="ui-search-label">Buscar por nome, código, modelo ou patrimônio<input type="search" value={pesquisa} onChange={e=>setPesquisa(e.target.value)} placeholder="Pesquisar manuais..."/></label><Link className="ui-empty-cta" href="/formulario">+ Criar manual</Link></div>
      {aviso && <div className={`app-feedback app-feedback-${aviso.tipo}`} role={aviso.tipo === "sucesso" ? "status" : "alert"}>
        <span className="app-feedback-symbol" aria-hidden="true">{aviso.tipo === "sucesso" ? "✓" : "!"}</span>
        <span>{aviso.texto}</span>
        <button type="button" onClick={() => setAviso(null)} title="Fechar mensagem" aria-label="Fechar mensagem">×</button>
      </div>}
      {carregando ? <section className="ui-empty"><h2>Consultando PostgreSQL...</h2><p>Carregando os manuais cadastrados.</p></section>
        : falhaCarregamento ? <section className="ui-empty"><h2>Não foi possível carregar os manuais</h2><p>Verifique se o banco e a aplicação estão funcionando e atualize a página.</p></section>
        : filtrados.length===0 ? <section className="ui-empty"><h2>{pesquisa ? "Nenhum manual encontrado" : "Nenhum manual cadastrado"}</h2><p>{pesquisa ? "Experimente outro termo de pesquisa." : "Clique em Criar manual, preencha alguns dados e utilize Salvar no banco para começar."}</p><Link href="/formulario" className="ui-empty-cta">+ Criar manual</Link></section>
        : <section className="ui-list-wrap"><p className="ui-list-count">{filtrados.length} manual(is) encontrado(s)</p><div className="ui-table-scroll"><table className="ui-manuals-table"><thead><tr><th>Máquina</th><th>Patrimônio</th><th>Modelo</th><th>Última edição</th><th>Ações</th></tr></thead><tbody>
          {filtrados.map(m=><tr key={m.id}><td data-label="Máquina"><div className="ui-manual-name"><strong>{m.nome}</strong>{m.codigo&&<small>Código: {m.codigo}</small>}</div></td><td data-label="Patrimônio">{m.patrimonio||"—"}</td><td data-label="Modelo">{m.modelo||"—"}</td><td data-label="Última edição">{dataBR(m.atualizadoEm)}</td><td data-label="Ações"><div className="ui-row-actions"><Link href={`/formulario?id=${encodeURIComponent(m.id)}`} className="ui-action-edit">Editar</Link><button type="button" onClick={()=>gerarWord(m)} disabled={!!gerando || !!excluindo} className="ui-action-word">{gerando===m.id?"Gerando...":"Gerar Word"}</button><button type="button" onClick={()=>excluir(m)} disabled={!!excluindo || !!gerando} className="ui-action-delete">{excluindo===m.id?"Excluindo...":"Excluir"}</button></div></td></tr>)}
        </tbody></table></div></section>}
      <p className="ui-list-foot">Dados e arquivos armazenados localmente neste computador. Faça backups antes de mudanças importantes.</p>
    </div>
  </main>;
}
