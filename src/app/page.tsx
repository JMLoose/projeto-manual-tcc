import Link from "next/link";
import Image from "next/image";

function Icon({ kind }: { kind: "plus" | "files" }) {
  if (kind === "plus") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="1" /><path d="M8 9h8M8 13h8M8 17h5" /></svg>;
}

export default function MenuInicial() {
  return <main className="ui-page">
    <header className="ui-topbar">
      <Image className="ui-logo" src="/identidade/marca-weg.png" alt="WEG" width={43} height={30} priority />
      <div className="ui-brand-text">
        <div className="ui-brandname">Manual de Máquinas</div>
        <div className="ui-brandcaption">Adequação de Máquinas</div>
      </div>
      <span className="ui-top-label">Ambiente de desenvolvimento</span>
    </header>

    <div className="ui-container">
      <section className="ui-hero">
        <div className="ui-eyebrow">Documentação técnica</div>
        <h1>Gerenciamento de manuais</h1>
        <p>Preencha os dados das máquinas, mantenha os registros organizados e gere manuais editáveis em Word.</p>
      </section>

      <section aria-labelledby="ui-acoes-titulo" className="ui-actions-section">
        <div className="ui-section-heading"><h2 id="ui-acoes-titulo">Acessar</h2></div>
        <div className="ui-card-grid">
          <Link href="/formulario" className="ui-menu-card">
            <span className="ui-card-icon"><Icon kind="plus" /></span>
            <span className="ui-card-copy"><strong>Criar manual</strong><span>Iniciar um novo documento e preencher os 17 capítulos.</span></span>
            <span className="ui-card-arrow" aria-hidden="true">→</span>
          </Link>
          <Link href="/manuais" className="ui-menu-card">
            <span className="ui-card-icon"><Icon kind="files" /></span>
            <span className="ui-card-copy"><strong>Manuais criados</strong><span>Consultar, editar, gerar Word ou excluir manuais salvos.</span></span>
            <span className="ui-card-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <p className="ui-system-note">Os manuais são salvos no PostgreSQL local. Utilize o backup em JSON quando necessário.</p>
    </div>
  </main>;
}
