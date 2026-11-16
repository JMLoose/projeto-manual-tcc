import { CAPITULOS, CATALOGO, textoDoCapitulo, type Imagem, type Rascunho } from "./modelo";

// Geração inteiramente no navegador: não envia dados a servidores nem precisa de banco.
function bytesDaImagem(img: Imagem): Uint8Array<ArrayBuffer> {
  const base64 = img.dados.split(",")[1] ?? "";
  const binario = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(binario.length));
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

async function fotoComPontos(r: Rascunho): Promise<Imagem | null> {
  if (!r.imagemGeral || r.pontos.length === 0) return r.imagemGeral;
  const base = r.imagemGeral;
  const elemento = new window.Image();
  elemento.src = base.dados;
  await elemento.decode();
  const canvas = document.createElement("canvas");
  const fator = Math.min(1, 1600 / Math.max(elemento.naturalWidth, elemento.naturalHeight));
  canvas.width = Math.round(elemento.naturalWidth * fator);
  canvas.height = Math.round(elemento.naturalHeight * fator);
  const contexto = canvas.getContext("2d");
  if (!contexto) return base;
  contexto.drawImage(elemento, 0, 0, canvas.width, canvas.height);
  const raio = Math.max(16, Math.min(canvas.width, canvas.height) / 30);
  r.pontos.forEach((p, index) => {
    const x = p.x / 100 * canvas.width;
    const y = p.y / 100 * canvas.height;
    contexto.beginPath(); contexto.arc(x, y, raio, 0, Math.PI * 2);
    contexto.fillStyle = "#003b58"; contexto.fill();
    contexto.lineWidth = 4; contexto.strokeStyle = "#ffffff"; contexto.stroke();
    contexto.fillStyle = "#ffffff"; contexto.textAlign = "center"; contexto.textBaseline = "middle";
    contexto.font = `bold ${Math.floor(raio * 1.15)}px Arial`;
    contexto.fillText(String(index + 1), x, y);
  });
  return { ...base, nome: "visao-geral-numerada.png", dados: canvas.toDataURL("image/png"), largura: canvas.width, altura: canvas.height };
}

export async function exportarWord(r: Rascunho): Promise<void> {
  const D = await import("docx");
  const {
    Document, Packer, Paragraph, TextRun, HeadingLevel, TableOfContents, ImageRun,
    AlignmentType, Header, Footer, PageNumber, BorderStyle,
  } = D;
  type Bloco = InstanceType<typeof Paragraph> | InstanceType<typeof TableOfContents>;
  const blocos: Bloco[] = [];
  let numeroFigura = 0;
  const texto = (valor: string) => {
    for (const trecho of valor.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean)) {
      blocos.push(new Paragraph({ text: trecho.replace(/\n/g, " "), spacing: { after: 160 }, alignment: AlignmentType.JUSTIFIED }));
    }
  };
  const titulo1 = (valor: string) => blocos.push(new Paragraph({ text: valor, heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 180 } }));
  const titulo2 = (valor: string) => blocos.push(new Paragraph({ text: valor, heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 } }));
  const titulo3 = (valor: string) => blocos.push(new Paragraph({ text: valor, heading: HeadingLevel.HEADING_3, spacing: { before: 180, after: 80 } }));
  const figura = (imagem: Imagem | null, descricao: string, larguraMax = 470) => {
    if (!imagem) return;
    const largura = Math.max(1, imagem.largura);
    const altura = Math.max(1, imagem.altura);
    const escala = Math.min(larguraMax / largura, 310 / altura, 1);
    const w = Math.max(1, Math.round(largura * escala));
    const h = Math.max(1, Math.round(altura * escala));
    const formato = imagem.dados.startsWith("data:image/png") ? "png" : "jpg";
    blocos.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120 }, children: [new ImageRun({ data: bytesDaImagem(imagem), type: formato, transformation: { width: w, height: h } })] }));
    numeroFigura += 1;
    blocos.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 180 }, children: [new TextRun({ text: `Figura ${numeroFigura} - ${descricao}`, italics: true, size: 18 })] }));
  };

  // Capa e identificação: conteúdo demonstrativo; identidade gráfica será refinada.
  blocos.push(new Paragraph({ text: "MANUAL DE OPERAÇÃO E MANUTENÇÃO", alignment: AlignmentType.CENTER, spacing: { before: 1100, after: 500 } }));
  blocos.push(new Paragraph({ text: r.identificacao.nome || "MÁQUINA NÃO IDENTIFICADA", alignment: AlignmentType.CENTER, heading: HeadingLevel.TITLE, spacing: { after: 350 } }));
  blocos.push(new Paragraph({ text: r.identificacao.codigo || r.identificacao.patrimonio, alignment: AlignmentType.CENTER, spacing: { after: 400 } }));
  figura(r.fotoCapa, "Vista geral da máquina", 460);
  blocos.push(new Paragraph({ text: "VERSÃO DE DESENVOLVIMENTO — conteúdo técnico parcial, sujeito a revisão", alignment: AlignmentType.CENTER, spacing: { before: 500 } }));
  blocos.push(new Paragraph({ text: "IDENTIFICAÇÃO DO EQUIPAMENTO", heading: HeadingLevel.HEADING_1, pageBreakBefore: true }));
  const ids: Array<[string, string]> = [
    ["Nome técnico", r.identificacao.nome], ["Código", r.identificacao.codigo], ["Fabricante", r.identificacao.fabricante],
    ["Modelo", r.identificacao.modelo], ["Número(s) de série", r.identificacao.serie], ["Patrimônio(s)", r.identificacao.patrimonio],
    ["Revisão", r.identificacao.revisao], ["Data", r.identificacao.data], ["Idioma", r.identificacao.idioma],
  ];
  ids.forEach(([campo, valor]) => blocos.push(new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: `${campo}: `, bold: true }), new TextRun(valor || "—")] })));
  blocos.push(new Paragraph({ text: "SUMÁRIO", heading: HeadingLevel.TITLE, pageBreakBefore: true }));
  blocos.push(new TableOfContents("Sumário", { hyperlink: true, headingStyleRange: "1-3" }));
  blocos.push(new Paragraph({ text: "Caso os números de páginas não apareçam, abra o arquivo no Word e utilize Referências → Atualizar Sumário.", spacing: { before: 150 } }));

  const geralNumerada = await fotoComPontos(r);
  for (let n = 1; n <= 16; n++) {
    titulo1(`${n} ${CAPITULOS[n-1].toUpperCase()}`);
    const conteudo = textoDoCapitulo(r, n);
    if (conteudo.trim()) texto(conteudo);
    if (n === 1) {
      titulo2("1.2 Adesivos de segurança no equipamento");
      r.adesivos.forEach(img => figura(img, "Adesivo de segurança"));
      titulo2("1.6 Intervenção no equipamento");
      figura(r.fotoIntervencao, "Intervenção no equipamento");
      titulo2("1.11 Componentes de segurança");
      const selecionados = CATALOGO.filter(c => r.componentes.includes(c.id));
      selecionados.forEach((c, i) => { titulo3(`1.11.${i+1} ${c.titulo}`); texto(c.descricao); });
    }
    if (n === 2) {
      titulo2("2.2 Sobre a máquina");
      texto(`Máquina: ${r.identificacao.nome || "Não informado"}. Fabricante: ${r.identificacao.fabricante || "Não informado"}. Modelo: ${r.identificacao.modelo || "Não informado"}. Patrimônio: ${r.identificacao.patrimonio || "Não informado"}.`);
    }
    if (n === 8) {
      titulo2("8.2 Visão geral da máquina");
      figura(geralNumerada, "Visão geral com pontos de identificação");
      r.pontos.forEach((p, i) => {
        titulo3(`8.2.${i+1} ${p.titulo || `Elemento ${i+1}`}`);
        if (p.descricao.trim()) texto(p.descricao);
        figura(p.foto, p.titulo || `Elemento ${i+1}`);
      });
    }
    if (n === 9) {
      const operacao = [
        ["emergencia", "Botões de emergência", "Pressione o botão de emergência para parar. Gire no sentido horário para liberar."],
        ["reset", "Reset segurança", "Após uma parada ou energização, o sistema de segurança precisa ser rearmado conforme os procedimentos autorizados."],
        ["cortina", "Cortina de luz", "A cortina de luz supervisiona o acesso a uma zona de risco; seguir os procedimentos definidos para esta máquina."],
      ];
      let i=0;
      operacao.forEach(([id,t,descricao]) => { if(r.componentes.includes(id)) { i++; titulo2(`9.${i} ${t}`); texto(descricao); } });
    }
    if (n === 10) {
      titulo2("10.2 Operação da máquina");
      r.etapasOperacao.forEach((etapa, i) => {
        titulo3(`10.2.${i+1} ${etapa.titulo || `Etapa ${i+1}`}`);
        if (etapa.descricao.trim()) texto(etapa.descricao);
        figura(etapa.foto, etapa.titulo || `Etapa ${i+1}`);
      });
    }
    if (n === 13 || n === 14 || n === 15 || n === 16) {
      const registros = n === 13 ? r.registros13 : n === 14 ? r.registros14 : n === 15 ? r.documentos : r.anexos;
      registros.forEach((item, i) => {
        titulo2(`${n}.${i + 1} ${item.titulo || `Registro ${i + 1}`}`);
        if (item.descricao.trim()) texto(item.descricao);
        figura(item.foto, item.titulo || `Registro ${i+1}`);
      });
    }
    if ([4, 6, 7, 8, 10, 13, 14, 15, 16].includes(n) && !r.textos[String(n)]) {
      blocos.push(new Paragraph({ children: [new TextRun({ text: "[Seção em desenvolvimento: conferir integralmente o manual-base antes do uso técnico.]", color: "9B6B16", italics: true, size: 18 })], spacing: { after: 140 } }));
    }
  }

  const documento = new Document({
    creator: "Gerador de Manuais - protótipo",
    title: "Manual de Operação e Manutenção",
    description: "Protótipo de geração de manuais técnicos editáveis",
    styles: { default: { document: { run: { font: "Arial", size: 21 }, paragraph: { spacing: { line: 300 } } } } },
    sections: [{
      properties: { page: { margin: { top: 1200, bottom: 1100, left: 1200, right: 1200 } } },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, border: { bottom: { color: "2CA9C8", space: 6, style: BorderStyle.SINGLE, size: 8 } }, children: [new TextRun({ text: "MANUAL DE OPERAÇÃO E MANUTENÇÃO", color: "003B58", bold: true, size: 16 })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "Página ", size: 16 }), new TextRun({ children: [PageNumber.CURRENT], size: 16 })] })] }) },
      children: blocos,
    }],
  });
  const arquivo = await Packer.toBlob(documento);
  const url = URL.createObjectURL(arquivo);
  const link = document.createElement("a");
  const slug = (r.identificacao.nome || "manual-maquina").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
  link.href = url;
  link.download = `manual-${slug || "maquina"}-rascunho.docx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
