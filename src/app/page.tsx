import Link from "next/link";

function Icon({kind}:{kind:"plus"|"files"|"info"}) {
  if (kind === "plus") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 7v10M7 12h10"/></svg>;
  if (kind === "files") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h9l4 4v12H7z"/><path d="M16 4v5h4M10 13h7M10 17h7M4 8v12"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7.5h.01"/></svg>;
}

export default function MenuInicial() {
  return <main className="ui-page">
    <header className="ui-topbar">
      <div className="ui-brandmark" aria-hidden="true">M</div>
      <div><div className="ui-brandname">Manual de Máquinas</div><div className="ui-brandcaption">Adequação de Máquinas · Gerador de documentação técnica</div></div>
      <span className="ui-top-label">Ambiente de desenvolvimento</span>
    </header>
    <div className="ui-container">
      <section className="ui-hero">
        <div className="ui-eyebrow">Sistema de manuais</div>
        <h1>Elaboração e gerenciamento de manuais</h1>
        <p>Crie documentação de operação e manutenção, organize os dados da máquina e gere um documento Word editável.</p>
      </section>
      <div className="ui-section-heading"><h2>O que deseja fazer?</h2><span>Escolha uma opção para continuar</span></div>
      <div className="ui-card-grid">
        <Link href="/formulario" className="ui-menu-card">
          <div className="ui-card-top"><span className="ui-card-icon"><Icon kind="plus"/></span><span className="ui-card-number">01</span></div>
          <strong>Criar manual</strong>
          <p>Preencha os 17 capítulos, adicione fotografias e documentos e gere o manual no formato Word.</p>
          <span className="ui-card-action">Abrir formulário <span aria-hidden="true">→</span></span>
        </Link>
        <Link href="/manuais" className="ui-menu-card">
          <div className="ui-card-top"><span className="ui-card-icon"><Icon kind="files"/></span><span className="ui-card-number">02</span></div>
          <strong>Manuais criados</strong>
          <p>Área de consulta, edição e exclusão. Os registros serão exibidos após a integração com o PostgreSQL.</p>
          <span className="ui-card-action">Ver manuais <span aria-hidden="true">→</span></span>
        </Link>
      </div>
      <aside className="ui-menu-note"><Icon kind="info"/><p><strong>Antes da integração com o banco:</strong> o formulário funciona, mas ainda não salva os manuais automaticamente. Utilize <strong>Salvar rascunho JSON</strong> para guardar o trabalho.</p></aside>
    </div>
  </main>;
}
