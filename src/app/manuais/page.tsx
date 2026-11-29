import Link from "next/link";

export default function ManuaisCriados() {
  return <main className="ui-page">
    <header className="ui-topbar"><div className="ui-brandmark" aria-hidden="true">M</div><div><div className="ui-brandname">Manual de Máquinas</div><div className="ui-brandcaption">Adequação de Máquinas · Gerador de documentação técnica</div></div></header>
    <div className="ui-container">
      <Link href="/" className="ui-back">← Voltar ao menu</Link>
      <section className="ui-hero"><div className="ui-eyebrow">Gerenciamento</div><h1>Manuais criados</h1><p>Em breve, consulte, edite, gere Word e exclua os documentos cadastrados.</p></section>
      <section className="ui-empty">
        <span className="ui-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/></svg></span>
        <h2>Lista aguardando a integração com o PostgreSQL</h2>
        <p>Esta área está preparada visualmente para o backend, mas ainda não consulta um banco de dados. Por isso, nenhum manual é apresentado como salvo. Continue utilizando os arquivos JSON para preservar rascunhos.</p>
        <ul><li>Pesquisar por nome ou patrimônio</li><li>Abrir e editar manuais existentes</li><li>Gerar Word e excluir com confirmação</li></ul>
        <Link href="/formulario" className="ui-empty-cta">＋ Criar um manual</Link>
      </section>
    </div>
  </main>;
}
