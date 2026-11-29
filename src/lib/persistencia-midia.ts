import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

// Local e privado: não é servido pelo diretório public/ nem entra no Git.
const PASTA = path.join(process.cwd(), "storage", "manuais");
const REFERENCIA = /^@midia:([a-f0-9]{64})\.(png|jpg|webp)$/;
const DATA_URL = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/;
const MAX_IMAGEM_BYTES = 25 * 1024 * 1024;

function pastaDeManual(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Identificador de manual inválido.");
  return path.join(PASTA, id);
}

async function percorrer(valor: unknown, transformar: (dados: string) => Promise<string>): Promise<unknown> {
  if (Array.isArray(valor)) {
    const itens: unknown[] = [];
    // Sequencial para não converter/gravar centenas de páginas de PDF simultaneamente.
    for (const item of valor) itens.push(await percorrer(item, transformar));
    return itens;
  }
  if (valor && typeof valor === "object") {
    const obj = valor as Record<string, unknown>;
    const novo: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      // Todos os campos de imagens do modelo usam { id, nome, dados, largura, altura }.
      novo[k] = k === "dados" && typeof v === "string" && typeof obj.largura === "number" && typeof obj.altura === "number"
        ? await transformar(v) : await percorrer(v, transformar);
    }
    return novo;
  }
  return valor;
}

/** Salva imagens do rascunho em arquivos e grava apenas referências no PostgreSQL. */
export async function guardarImagens(id: string, rascunho: unknown): Promise<unknown> {
  const pasta = pastaDeManual(id);
  await mkdir(pasta, { recursive: true });
  return percorrer(rascunho, async (dados) => {
    if (REFERENCIA.test(dados)) return dados;
    const match = DATA_URL.exec(dados);
    if (!match) throw new Error("Imagem em formato não suportado. Utilize arquivos PNG ou JPG.");
    const extensao = match[1] === "jpeg" || match[1] === "jpg" ? "jpg" : match[1];
    const bytes = Buffer.from(match[2], "base64");
    if (bytes.byteLength > MAX_IMAGEM_BYTES) throw new Error("Uma imagem excede 25 MB; reduza sua resolução.");
    const hash = createHash("sha256").update(bytes).digest("hex");
    const nome = `${hash}.${extensao}`;
    await writeFile(path.join(pasta, nome), bytes); // nome seguro, produzido pelo hash
    return `@midia:${nome}`;
  });
}

/** Recupera imagens como data URLs para manter o formulário e o gerador Word intactos. */
export async function recuperarImagens(id: string, rascunho: unknown): Promise<unknown> {
  const pasta = pastaDeManual(id);
  return percorrer(rascunho, async (dados) => {
    const match = REFERENCIA.exec(dados);
    if (!match) return dados; // compatível com rascunhos JSON antigos
    const nome = `${match[1]}.${match[2]}`;
    const bytes = await readFile(path.join(pasta, nome));
    const mime = match[2] === "jpg" ? "jpeg" : match[2];
    return `data:image/${mime};base64,${bytes.toString("base64")}`;
  });
}

/** Apaga somente imagens não mais utilizadas, após atualizar o banco com sucesso. */
export async function limparImagensNaoUsadas(id: string, conteudo: unknown): Promise<void> {
  const usados = new Set<string>();
  const buscar = (v: unknown): void => {
    if (typeof v === "string") { const m = REFERENCIA.exec(v); if (m) usados.add(`${m[1]}.${m[2]}`); }
    else if (Array.isArray(v)) v.forEach(buscar);
    else if (v && typeof v === "object") Object.values(v).forEach(buscar);
  };
  buscar(conteudo);
  const pasta = pastaDeManual(id);
  for (const nome of await readdir(pasta).catch(() => [])) {
    if (/^[a-f0-9]{64}\.(png|jpg|webp)$/.test(nome) && !usados.has(nome)) await rm(path.join(pasta, nome), { force: true });
  }
}

export async function apagarPastaManual(id: string): Promise<void> {
  await rm(pastaDeManual(id), { recursive: true, force: true });
}
