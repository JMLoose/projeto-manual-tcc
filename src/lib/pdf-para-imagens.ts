import type { Imagem, PdfManutencao } from "./modelo";

/**
 * Renderiza o PDF no navegador; só armazena as páginas em JPG.
 * A apresentação original (inclusive tabelas, cores e imagens) é preservada,
 * mas o conteúdo do PDF não será editável dentro do Word.
 */
export async function pdfParaImagens(
  arquivo: File,
  progresso?: (atual: number, total: number) => void,
): Promise<PdfManutencao> {
  if (!arquivo.name.toLowerCase().endsWith(".pdf") && arquivo.type !== "application/pdf") {
    throw new Error("Escolha um arquivo PDF válido.");
  }
  if (arquivo.size > 20 * 1024 * 1024) throw new Error("O PDF deve ter no máximo 20 MB.");
  // Carregamento somente após o usuário escolher um PDF.
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  // O worker deve ser copiado da MESMA versão do pdfjs-dist instalada.
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
  const buffer = new Uint8Array(await arquivo.arrayBuffer());
  const task = pdfjs.getDocument({ data: buffer });
  let pdf: Awaited<typeof task.promise> | null = null;
  try {
    pdf = await task.promise;
    if (pdf.numPages > 200) throw new Error(`Este PDF tem ${pdf.numPages} páginas; o limite atual é 200.`);
    const paginas: Imagem[] = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      progresso?.(n, pdf.numPages);
      const pagina = await pdf.getPage(n);
      const original = pagina.getViewport({ scale: 1 });
      const viewport = pagina.getViewport({ scale: Math.min(1700 / original.width, 2400 / original.height) });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const contexto = canvas.getContext("2d", { alpha: false });
      if (!contexto) throw new Error("Navegador não permitiu criar a imagem da página do PDF.");
      contexto.fillStyle = "white";
      contexto.fillRect(0, 0, canvas.width, canvas.height);
      await pagina.render({ canvasContext: contexto, viewport, canvas }).promise;
      const dados = canvas.toDataURL("image/jpeg", 0.87);
      paginas.push({id: crypto.randomUUID(),nome:`${arquivo.name} - página ${n}`,dados,
        largura:canvas.width,altura:canvas.height});
      pagina.cleanup();
      canvas.width = 0;
      canvas.height = 0;
      // Permite que o navegador atualize a interface durante PDFs longos.
      if (n % 4 === 0) await new Promise<void>(resolve => setTimeout(resolve, 0));
    }
    return { nome: arquivo.name, paginas };
  } catch (erro) {
    const msg=erro instanceof Error?erro.message:"Erro ao processar PDF.";
    if (/password/i.test(msg)) throw new Error("Este PDF tem senha ou restrições. Abra uma cópia sem senha para importar.");
    throw erro;
  } finally {
    if (pdf) await pdf.destroy();
    else await task.destroy();
  }
}
