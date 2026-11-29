import type { Rascunho } from "@/lib/modelo";

export function prepararEntrada(input: unknown): Rascunho {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Rascunho inválido.");
  const dados = input as Record<string, unknown>;
  if (!dados.identificacao || typeof dados.identificacao !== "object" || Array.isArray(dados.identificacao)) {
    throw new Error("O rascunho precisa conter a identificação da máquina.");
  }
  const ident = dados.identificacao as Record<string, unknown>;
  if (typeof ident.nome !== "string") throw new Error("Nome da máquina inválido.");
  return input as Rascunho;
}

export function resumoManual(rascunho: Rascunho) {
  return {
    nome: rascunho.identificacao.nome.trim() || "Manual sem nome",
    patrimonio: String(rascunho.identificacao.patrimonio || "").trim().slice(0, 120),
    modelo: String(rascunho.identificacao.modelo || "").trim().slice(0, 120),
    codigo: String(rascunho.identificacao.codigo || "").trim().slice(0, 120),
  };
}

/** Erros de conexão não devem expor senha ou DATABASE_URL na interface. */
export function mensagemSegura(e: unknown): string {
  if (e instanceof Error && /rascunho|imagem|identificação|excede/i.test(e.message)) return e.message;
  console.error("Falha no banco/arquivos:", e instanceof Error ? e.name : "erro inesperado");
  return "Falha de acesso ao PostgreSQL ou aos arquivos locais. Confira DATABASE_URL, serviço PostgreSQL e permissões da pasta storage.";
}
