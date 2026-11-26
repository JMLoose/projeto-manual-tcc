import { layoutPaginaPdfA4 } from "./layout-pagina-pdf";
import { CAPITULOS, COMPONENTES_SEGURANCA, SINALIZADORAS, TEXTOS_BASE, textoDoCapitulo, textoDaSecao, ORIENTACOES_OPERACAO, INTRO_MANUTENCAO, AVISO_MANUTENCAO, type DadosFabricante, type Imagem, type Rascunho } from "./modelo";
import { IMAGENS_CATALOGO, OPERACAO_SEGURANCA } from "./catalogo";
import { CATALOGO_INTERFACE, GRUPOS_INTERFACE, TORRE_LUMINOSA, descricaoIhm, gruposInterfacePresentes, NUMERO_USUARIO } from "./interface-operacao";
import { COLUNAS_RESPONSABILIDADES, RESPONSABILIDADES_PADRAO } from "./conteudo-original";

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

/** Carrega o catálogo servido localmente pelo Next.js; nenhum servidor externo é consultado. */
async function carregarImagemPadrao(caminho: string): Promise<Imagem> {
  const resposta = await fetch(caminho);
  if (!resposta.ok) throw new Error(`Imagem padronizada indisponível: ${caminho}`);
  const blob = await resposta.blob();
  const dados = await new Promise<string>((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(String(leitor.result));
    leitor.onerror = () => reject(new Error(`Erro ao abrir ${caminho}`));
    leitor.readAsDataURL(blob);
  });
  const imagem = new window.Image();
  imagem.src = dados;
  await imagem.decode();
  return { id: caminho, nome: caminho.split("/").pop() || "imagem.png", dados,
    largura: imagem.naturalWidth, altura: imagem.naturalHeight };
}

export async function exportarWord(r: Rascunho): Promise<void> {
  const D = await import("docx");
  const {
    Document, Packer, Paragraph, TextRun, HeadingLevel, TableOfContents, ImageRun,
    AlignmentType, Header, Footer, PageNumber, BorderStyle, Table, TableRow, TableCell, WidthType, ExternalHyperlink, PageOrientation,
  } = D;
  type Bloco = InstanceType<typeof Paragraph> | InstanceType<typeof TableOfContents> | InstanceType<typeof Table>;
  // Cada seção do Word pode ter sua própria orientação, preservando A4.
  // As seções de anexos não repetem o cabeçalho/rodapé do manual, dando mais área ao desenho.
  type Secao = ConstructorParameters<typeof Document>[0]["sections"][number];
  const secoes: Secao[] = [];
  let blocos: Bloco[] = [];
  let paginasSecaoPdf: Bloco[] | null = null;
  let orientacaoSecaoPdf: "vertical" | "horizontal" | null = null;
  const novaSecaoNormal = () => {
    if (blocos.length === 0) return;
    const conteudo = blocos;
    secoes.push({
      properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT }, margin: { top: 1200, bottom: 1100, left: 1200, right: 1200 } } },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, border: { bottom: { color: "2CA9C8", space: 6, style: BorderStyle.SINGLE, size: 8 } }, children: [new TextRun({ text: "MANUAL DE OPERAÇÃO E MANUTENÇÃO", color: "003B58", bold: true, size: 16 })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "Página ", size: 16 }), new TextRun({ children: [PageNumber.CURRENT], size: 16 })] })] }) },
      children: conteudo,
    });
    blocos = [];
    paginasSecaoPdf = null;
    orientacaoSecaoPdf = null;
  };
  const imagensNecessarias = [
    ...COMPONENTES_SEGURANCA.filter(c => r.componentes.includes(c.id)).map(c => IMAGENS_CATALOGO[c.id]),
    ...SINALIZADORAS.filter(c => r.componentes.includes(c.id)).map(c => IMAGENS_CATALOGO[c.id]),
    ...OPERACAO_SEGURANCA.filter(c => r.componentes.includes(c.id)).map(c => c.imagem),
    ...CATALOGO_INTERFACE.filter(c => r.interfaceOperacaoSelecionados.includes(c.id)).map(c=>c.imagem),
    ...(r.possuiTorreLuminosa ? [TORRE_LUMINOSA.imagem] : []),
    "/ilustracoes/suspensao-olhal.png", "/ilustracoes/uso-empilhadeira.png",
  ];
  const imagensPadrao = new Map<string, Imagem>();
  await Promise.all([...new Set(imagensNecessarias)].map(async caminho => {
    imagensPadrao.set(caminho, await carregarImagemPadrao(caminho));
  }));
  let numeroFigura = 0;
  const texto = (valor: string) => {
    for (const trecho of valor.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean)) {
      const linhas = trecho.split("\n").map(s=>s.trim()).filter(Boolean);
      // Mantém os passos numerados e itens com travessão como parágrafos separados no Word.
      const textoEmLista = linhas.length > 1 && linhas.every(l=>/^(?:[-•]\s+|\d+[).]\s+)/.test(l));
      if (textoEmLista) {
        linhas.forEach(linha=>blocos.push(new Paragraph({ text: linha, indent: { left: 420 }, spacing: { after: 90 } })));
      } else {
        blocos.push(new Paragraph({ text: linhas.join(" "), spacing: { after: 160 }, alignment: AlignmentType.JUSTIFIED }));
      }
    }
  };
  const tabelaDados = (dados: Array<[string, string]>) => {
    blocos.push(new Table({ width: { size: 9300, type: WidthType.DXA },
      rows: dados.map(([nome, valor]) => new TableRow({ children: [
        new TableCell({ width: { size: 3400, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: nome, bold: true })] })] }),
        new TableCell({ width: { size: 5900, type: WidthType.DXA }, children: [new Paragraph({ text: valor.trim() || "Não informado" })] }),
      ] })),
    }));
    blocos.push(new Paragraph({ text: "", spacing: { after: 120 } }));
  };
  /** Imagem e descrição no mesmo bloco, sem numeração de figura, como no catálogo-base. */
  const componenteComImagem = (titulo: string, descricao: string, imagem: Imagem | null | undefined) => {
    if (!imagem) {
      texto(descricao || "Descrição pendente");
      texto("[Fotografia do componente pendente]");
      return;
    }
    const wOrig = Math.max(1, imagem.largura);
    const hOrig = Math.max(1, imagem.altura);
    const escala = Math.min(123 / wOrig, 112 / hOrig, 1);
    const w = Math.max(1, Math.round(wOrig * escala));
    const h = Math.max(1, Math.round(hOrig * escala));
    blocos.push(new Table({ width: { size: 9200, type: WidthType.DXA }, rows: [new TableRow({ children: [
      new TableCell({ width: { size: 2400, type: WidthType.DXA }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ data: bytesDaImagem(imagem), type: imagem.dados.startsWith("data:image/png") ? "png" : "jpg", transformation: { width: w, height: h } })] })] }),
      new TableCell({ width: { size: 6800, type: WidthType.DXA }, children:
        (descricao || "Descrição pendente").split("\n").filter(Boolean).map(parte=>new Paragraph({ text: parte, alignment: AlignmentType.JUSTIFIED, spacing:{after:70} })) }),
    ] })] }));
    blocos.push(new Paragraph({ text: "", spacing: { after: 85 } }));
  };
  const tabelaTresColunas = (cabecalhos: [string,string,string], linhas: Array<[string,string,string]>) => {
    if (!linhas.length) return;
    const celula = (conteudo: string, cabecalho = false) => new TableCell({
      shading: cabecalho ? { fill: "E9F5F9" } : undefined,
      children: [new Paragraph({ children: [new TextRun({ text: conteudo.trim() || "—", bold: cabecalho })] })],
    });
    blocos.push(new Table({ width: { size: 9300, type: WidthType.DXA },
      rows: [new TableRow({ children: cabecalhos.map(c=>celula(c,true)) }),
        ...linhas.map(linha=>new TableRow({ children: linha.map(c=>celula(c)) }))],
    }));
    blocos.push(new Paragraph({ text: "", spacing: { after: 120 } }));
  };
  const tabelaNormas = (linhas: Array<[string,string]>) => {
    const celula=(v:string,cabecalho=false)=>new TableCell({
      shading:cabecalho?{fill:"E8F4F8"}:undefined,
      children:[new Paragraph({children:[new TextRun({text:v.trim() || "—",bold:cabecalho})]})],
    });
    blocos.push(new Table({width:{size:9300,type:WidthType.DXA},rows:[
      new TableRow({children:[celula("Norma / referência",true),celula("Descrição",true)]}),
      ...linhas.map(l=>new TableRow({children:[celula(l[0]),celula(l[1])] })),
    ]}));
    blocos.push(new Paragraph({text:"",spacing:{after:140}}));
  };
  /** Tabela de problemas: modelo de duas colunas, mesmo padrão de Normas. */
  const tabelaProblemas = (linhas: Array<[string,string]>) => {
    const celula = (valor:string, cabecalho=false) => new TableCell({
      shading: cabecalho ? {fill:"E8F4F8"} : undefined,
      children:[new Paragraph({children:[new TextRun({text:valor.trim()||"—",bold:cabecalho})]})],
    });
    blocos.push(new Table({width:{size:9300,type:WidthType.DXA},rows:[
      new TableRow({children:[celula("Problema",true),celula("Causa",true)]}),
      ...linhas.map(par=>new TableRow({children:[celula(par[0]),celula(par[1])]})),
    ]}));
    blocos.push(new Paragraph({text:"",spacing:{after:140}}));
  };
  /**
   * Uma folha A4 do PDF corresponde a uma página A4 no Word.
   * Ao invés de comprimir a figura na área de texto do manual, trocamos a seção
   * (portrait/landscape) e reservamos quase toda a folha para a imagem.
   * Grupos consecutivos da mesma orientação compartilham uma seção para não criar
   * centenas de seções de documento à toa.
   */
  const paginaPdfNoWord = (img: Imagem, pagina: number, total: number, documento = "Anexo") => {
    const layout = layoutPaginaPdfA4(img.largura, img.altura);
    // Ao sair de um capítulo comum, fechamos sua seção vertical antes de criar
    // outra seção para as páginas PDF. Isso também evita páginas em branco.
    if (blocos.length) novaSecaoNormal();
    const continuaMesmaOrientacao = paginasSecaoPdf !== null && orientacaoSecaoPdf === layout.orientacao;
    if (!continuaMesmaOrientacao) {
      const paginas: Bloco[] = [];
      secoes.push({
        properties: {
          page: {
            size: {
              // A biblioteca docx troca width/height quando orientation=LANDSCAPE.
              // Passar sempre as medidas A4 em retrato evita troca dupla.
              width: 11906,
              height: 16838,
              orientation: layout.orientacao === "horizontal" ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
            },
            margin: {
              top: layout.margem, bottom: layout.margem,
              left: layout.margem, right: layout.margem,
              header: 0, footer: 0,
            },
          },
        },
        // Cabeçalho e rodapé vazios: preserva o desenho em folha própria.
        headers: { default: new Header({ children: [new Paragraph("")] }) },
        footers: { default: new Footer({ children: [new Paragraph("")] }) },
        children: paginas,
      });
      paginasSecaoPdf = paginas;
      orientacaoSecaoPdf = layout.orientacao;
    }
    const imagemParagrafo = new Paragraph({
      // A troca de seção já cria uma página nova; apenas as páginas consecutivas
      // da mesma orientação precisam de quebra explícita.
      pageBreakBefore: continuaMesmaOrientacao,
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
      children: [new ImageRun({
        data: bytesDaImagem(img),
        type: img.dados.startsWith("data:image/png") ? "png" : "jpg",
        transformation: { width: layout.imagemLargura, height: layout.imagemAltura },
        altText: {
          title: `${documento} - página ${pagina}/${total}`,
          description: `Página ${pagina} de ${total} de ${documento}, inserida em A4 ${layout.orientacao}`,
          name: `${documento} ${pagina}`,
        },
      })],
    });
    paginasSecaoPdf!.push(imagemParagrafo);
  };
  const tabelaResponsabilidades = () => {
    const cabecalho = ["Parte envolvida",...COLUNAS_RESPONSABILIDADES];
    const status = (v: string) => v === "habilitado" ? "✓" : v === "nao-habilitado" ? "✕" : "●";
    const celula = (valor: string, destaque = false) => new TableCell({
      shading: destaque ? { fill: "E8F4F8" } : undefined,
      children: [new Paragraph({ text: valor, alignment: AlignmentType.CENTER })],
    });
    blocos.push(new Table({ width: {size:9300,type:WidthType.DXA}, rows: [
      new TableRow({ children: cabecalho.map(v=>celula(v,true)) }),
      ...RESPONSABILIDADES_PADRAO.map(linha=>new TableRow({children:[celula(linha.parte),...linha.situacoes.map(v=>celula(status(v)))]})),
    ] }));
    blocos.push(new Paragraph({ text: "✓ Habilitado para a função.  ✕ Não habilitado para a função.  ● Responsável em garantir os procedimentos seguros.", spacing:{before:100,after:180} }));
  };
  const titulo1 = (valor: string) => blocos.push(new Paragraph({ text: valor, heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 180 } }));
  const titulo2 = (valor: string) => blocos.push(new Paragraph({ text: valor, heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 } }));
  const titulo3 = (valor: string) => blocos.push(new Paragraph({ text: valor, heading: HeadingLevel.HEADING_3, spacing: { before: 180, after: 80 } }));
  const titulo4 = (valor: string) => blocos.push(new Paragraph({ text: valor, heading: HeadingLevel.HEADING_4, spacing: { before: 130, after: 70 } }));
  const fabricanteParaTabela = (dados:DadosFabricante) => {
    tabelaDados([
      ["Fabricante",dados.nome],["Endereço",dados.endereco], ["Bairro",dados.bairro],
      ["Cidade",dados.cidade], ["Estado",dados.estado], ["País",dados.pais],
      ["CEP",dados.cep], ["CNPJ",dados.cnpj], ["Inscrição Estadual",dados.inscricaoEstadual],
      ["Registro CREA",dados.registroCrea],["Telefone",dados.telefone],["Site",dados.site],
    ]);
  };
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

  const urlValida = (url: string): boolean => {
    try { return ["http:", "https:"].includes(new URL(url).protocol); } catch { return false; }
  };
  /** O QR Code é gerado no navegador, sem serviços externos (npm install qrcode). */
  const qrLocal = async (url: string): Promise<Imagem> => {
    const modulo = await import("qrcode");
    const qr = modulo.default ?? modulo;
    const dados = await qr.toDataURL(url, { width: 250, margin: 1, errorCorrectionLevel: "M" });
    return { id: crypto.randomUUID(), nome: "qr-code.png", dados, largura: 250, altura: 250 };
  };

  // Capa e identificação: conteúdo demonstrativo; identidade gráfica será refinada.
  blocos.push(new Paragraph({ text: "MANUAL DE OPERAÇÃO E MANUTENÇÃO", alignment: AlignmentType.CENTER, spacing: { before: 1100, after: 500 } }));
  blocos.push(new Paragraph({ text: r.identificacao.nome || "MÁQUINA NÃO IDENTIFICADA", alignment: AlignmentType.CENTER, heading: HeadingLevel.TITLE, spacing: { after: 350 } }));
  blocos.push(new Paragraph({ text: r.identificacao.codigo || r.identificacao.patrimonio, alignment: AlignmentType.CENTER, spacing: { after: 400 } }));
  figura(r.fotoCapa, "Vista geral da máquina", 460);
  blocos.push(new Paragraph({ text: "VERSÃO DE DESENVOLVIMENTO — conteúdo técnico parcial, sujeito a revisão", alignment: AlignmentType.CENTER, spacing: { before: 500 } }));
  blocos.push(new Paragraph({ text: "IDENTIFICAÇÃO DO EQUIPAMENTO", heading: HeadingLevel.HEADING_1, pageBreakBefore: true }));
  const ids: Array<[string, string]> = [
    ["Nome técnico", r.identificacao.nome], ["Código", r.identificacao.codigo], ["Fabricante", r.dadosFabricanteWeg.nome + (r.incluirOutroFabricante ? ` / ${r.dadosOutroFabricante.nome || "Outro fabricante"}` : "")],
    ["Modelo", r.identificacao.modelo], ["Número(s) de série", r.identificacao.serie], ["Patrimônio(s)", r.identificacao.patrimonio],
    ["Revisão", r.identificacao.revisao], ["Data", r.identificacao.data], ["Idioma", r.identificacao.idioma],
  ];
  ids.forEach(([campo, valor]) => blocos.push(new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: `${campo}: `, bold: true }), new TextRun(valor || "—")] })));
  blocos.push(new Paragraph({ text: "SUMÁRIO", heading: HeadingLevel.TITLE, pageBreakBefore: true }));
  blocos.push(new TableOfContents("Sumário", { hyperlink: true, headingStyleRange: "1-4" }));
  blocos.push(new Paragraph({ text: "Caso os números de páginas não apareçam, abra o arquivo no Word e utilize Referências → Atualizar Sumário.", spacing: { before: 150 } }));

  const geralNumerada = await fotoComPontos(r);
  for (let n = 1; n <= CAPITULOS.length; n++) {
    titulo1(`${n} ${CAPITULOS[n-1].toUpperCase()}`);
    // Para capítulos estruturados, não repita o texto introdutório parcial da Etapa 3.
    const estruturado = [2, 3, 5, 6, 7, 11, 13, 14, 15, 16, 17].includes(n);
    const conteudo = textoDoCapitulo(r, n);
    if (!estruturado && conteudo.trim()) texto(conteudo);
    if (estruturado && ![2, 3, 5, 11, 15, 16, 17].includes(n) && r.textos[String(n)]?.trim() && r.textos[String(n)] !== TEXTOS_BASE[String(n)]) {
      blocos.push(new Paragraph({ children: [new TextRun({ text: "Observações adicionais (rascunho anterior)", bold: true })] }));
      texto(r.textos[String(n)]);
    }
    if (n === 1) {
      titulo2("1.1 Avisos de segurança no manual");
      texto(textoDaSecao(r,"1.1"));
      titulo2("1.2 Adesivos de segurança no equipamento");
      texto(textoDaSecao(r,"1.2"));
      r.adesivos.forEach(img=>figura(img,"Adesivo de segurança"));
      titulo2("1.3 Recomendações preliminares");
      texto(textoDaSecao(r,"1.3"));
      titulo2("1.4 Identificação e responsabilidades das partes envolvidas");
      texto(textoDaSecao(r,"1.4"));
      tabelaResponsabilidades();
      titulo2("1.5 Equipamentos de proteção individual");
      texto(textoDaSecao(r,"1.5"));
      titulo2("1.6 Intervenção no equipamento");
      texto(textoDaSecao(r,"1.6"));
      figura(r.fotoIntervencao,"Intervenção no equipamento");
      titulo2("1.7 Funções de segurança");
      texto(textoDaSecao(r,"1.7"));
      titulo2("1.8 Riscos residuais");
      texto(textoDaSecao(r,"1.8"));
      titulo2("1.9 Indicação de segurança");
      texto(textoDaSecao(r,"1.9"));
      titulo2("1.10 Procedimentos em caso de emergência");
      texto(textoDaSecao(r,"1.10"));
      titulo2("1.11 Componentes de segurança");
      texto(textoDaSecao(r,"1.11"));
      COMPONENTES_SEGURANCA.filter(c=>r.componentes.includes(c.id)).forEach((c,i)=>{
        titulo3(`1.11.${i+1} ${c.titulo}`);
        componenteComImagem(c.titulo,c.descricao,imagensPadrao.get(IMAGENS_CATALOGO[c.id]));
      });
      const sinalizadoras=SINALIZADORAS.filter(c=>r.componentes.includes(c.id));
      if(sinalizadoras.length) titulo2("1.12 Sinalizadoras");
      sinalizadoras.forEach((c,i)=>{
        titulo3(`1.12.${i+1} ${c.titulo}`);
        componenteComImagem(c.titulo,c.descricao,imagensPadrao.get(IMAGENS_CATALOGO[c.id]));
      });
      titulo2("1.13 Limitações técnicas para o uso seguro do equipamento");
      texto(textoDaSecao(r,"1.13"));
      titulo2("1.14 Medidas de proteção e redução de riscos");
      texto(textoDaSecao(r,"1.14"));
      if(r.fotosEmergencia.length) {
        titulo3("1.14.1 Instalação de botoeiras de emergência");
        texto(textoDaSecao(r,"1.14.1"));
        r.fotosEmergencia.forEach((foto,i)=>figura(foto,`Botoeira de emergência - imagem ${i+1}`));
      }
      titulo2("1.15 Seccionadora");
      texto(textoDaSecao(r,"1.15"));
      if(r.fotoFluxogramaSeguranca) {
        titulo2("1.16 Fluxograma de operação do sistema de segurança");
        figura(r.fotoFluxogramaSeguranca,"Fluxograma do sistema de segurança da máquina");
      }
    }
    if (n === 2) {
      titulo2("2.1 Sobre o manual");
      texto(textoDaSecao(r,"2.1"));
      titulo2("2.2 Sobre a máquina");
      const t=r.dadosTecnicos;
      tabelaDados([
        ["Patrimônio",r.identificacao.patrimonio], ["Descrição breve",t.descricaoBreve],
        ["Tipo de máquina",t.tipoMaquina], ["Aplicação",t.aplicacao],
        ["Número de série",r.identificacao.serie], ["Modelo",r.identificacao.modelo],
        ["Tensão de alimentação",t.tensaoAlimentacao], ["Corrente máxima de consumo",t.correnteMaxima],
        ["Frequência",t.frequencia], ["Potência instalada",t.potenciaInstalada],
        ["Configuração da rede elétrica",t.configuracaoRede], ["Controle",t.controle],
        ["Data de fabricação",t.dataFabricacao],
      ]);
      titulo2("2.3 Sobre o fabricante");
      titulo3("2.3.1 WEG Equipamentos Elétricos S.A. — fabricante padrão");
      fabricanteParaTabela(r.dadosFabricanteWeg);
      if (r.incluirOutroFabricante) {
        titulo3("2.3.2 Outro fabricante");
        fabricanteParaTabela(r.dadosOutroFabricante);
      }
      titulo2("2.4 Etiqueta de identificação");
      texto(textoDaSecao(r,"2.4"));
      figura(r.fotoPlaqueta,"Etiqueta de identificação da máquina");
      figura(r.fotoPlaquetaEletrica,"Etiqueta de identificação elétrica (painel principal)");
      figura(r.fotoPlaquetaSeguranca,"Etiqueta de identificação elétrica (painel de segurança)");
      if(r.textos["2"]?.trim() && r.textos["2"] !== TEXTOS_BASE["2"]){
        titulo2("2.5 Observações adicionais"); texto(r.textos["2"]);
      }
    }
    if (n === 3) {
      texto(textoDoCapitulo(r,3));
      titulo2("3.1 Obrigações do cliente");
      texto(textoDaSecao(r,"3.1"));
    }
    if (n === 4) {
      texto(textoDoCapitulo(r,4));
      tabelaNormas(r.normas.filter(item=>item.codigo.trim() || item.descricao.trim())
        .map(item=>[item.codigo,item.descricao]));
    }
    if (n === 5) {
      titulo2("5.1 Termos técnicos");
      texto(textoDaSecao(r,"5.1"));
      titulo2("5.2 Siglas e abreviações");
      texto(textoDaSecao(r,"5.2"));
      if(r.textos["5"]?.trim()){
        titulo2("5.3 Observações adicionais do rascunho");
        texto(r.textos["5"]);
      }
    }
    if (n === 6) {
      titulo2("6.1 Montagem e instalação da máquina");
      texto(textoDaSecao(r, "6.1"));
      titulo2("6.2 Suspensão da máquina");
      texto(textoDaSecao(r, "6.2"));
      figura(imagensPadrao.get("/ilustracoes/suspensao-olhal.png") ?? null, "Uso de olhal de elevação", 290);
      figura(imagensPadrao.get("/ilustracoes/uso-empilhadeira.png") ?? null, "Uso de empilhadeira", 290);
    }
    if (n === 7) {
      titulo2("7.1 Alimentação da máquina");
      texto(textoDaSecao(r, "7.1"));
      tabelaTresColunas(["Número do borne", "Cor do borne", "Designação"],
        r.bornesAlimentacao.map(b=>[b.numero,b.cor,b.designacao]));
      titulo2("7.2 Inspeções pós-energização");
      texto(textoDaSecao(r, "7.2"));
      titulo2("7.3 Ligando a máquina");
      texto(textoDaSecao(r, "7.3"));
      figura(r.fotoChaveLigada, "Ligando a máquina — chave geral na posição ON");
      titulo2("7.4 Desligando a máquina");
      texto(textoDaSecao(r, "7.4"));
      figura(r.fotoChaveDesligada, "Desligando a máquina — chave geral na posição OFF");
    }
    if (n === 13) {
      texto(textoDaSecao(r, "13"));
      tabelaTresColunas(["Momento", "Atividade de limpeza", "Periodicidade"],
        r.rotinaLimpeza.map(item=>[item.momento,item.atividade,item.periodicidade]));
    }
    if (n === 14) {
      titulo2("14.1 Desmontagem e desativação");
      texto(textoDaSecao(r, "14.1"));
      titulo2("14.2 Descarte");
      texto(textoDaSecao(r, "14.2"));
    }
    if (n === 8) {
      texto("PERIGO! Intervenções em qualquer elemento da máquina, mencionado aqui ou não, devem ser realizadas por pessoal treinado e autorizado, observando as medidas de segurança específicas para a tarefa em questão.\n\nSEGURANÇA! Utilize os EPIs conforme indicado.");
      titulo2("8.1 Utilização da máquina");
      if(r.utilizacaoMaquina?.trim()) texto(r.utilizacaoMaquina);
      titulo2("8.2 Visão geral da máquina");
      figura(geralNumerada, "Visão geral com pontos de identificação");
      if (r.pontos.length) tabelaDados(r.pontos.map((p, i) => [`Ponto ${i+1}`, p.titulo || `Elemento ${i+1}`]));
      r.pontos.forEach((p, i) => {
        titulo3(`8.2.${i+1} ${p.titulo || `Elemento ${i+1}`}`);
        if (p.descricao.trim()) texto(p.descricao);
        figura(p.foto, p.titulo || `Elemento ${i+1}`);
      });
    }
    if (n === 9) {
      const grupos=gruposInterfacePresentes(r.interfaceOperacaoSelecionados,r.componentesInterfacePersonalizados,r.possuiTorreLuminosa,r.possuiIhm);
      for (const grupo of grupos) {
        titulo2(`${grupo.prefixo} ${grupo.titulo}`);
        if (GRUPOS_INTERFACE.some(g=>g.id===grupo.id)) {
          const predefinidos=CATALOGO_INTERFACE.filter(c=>c.grupo===grupo.id && r.interfaceOperacaoSelecionados.includes(c.id));
          const personalizados=r.componentesInterfacePersonalizados.filter(c=>c.grupo===grupo.id);
          [...predefinidos,...personalizados].forEach((item,i)=>{
            titulo3(`${grupo.prefixo}.${i+1} ${item.titulo || `Componente ${i+1}`}`);
            const descricao=item.descricao.trim() || "[Descrição do componente pendente]";
            if("imagem" in item) componenteComImagem(item.titulo,descricao,imagensPadrao.get(item.imagem));
            else componenteComImagem(item.titulo,descricao,item.foto);
            if("aviso" in item && item.aviso) texto(item.aviso);
          });
        } else if(grupo.id==="torre") {
          componenteComImagem(TORRE_LUMINOSA.titulo,TORRE_LUMINOSA.descricao,imagensPadrao.get(TORRE_LUMINOSA.imagem));
        } else if(grupo.id==="ihm") {
          texto(descricaoIhm(NUMERO_USUARIO));
          figura(r.fotoIhm,"Interface homem-máquina");
          if(!r.fotoIhm) texto("[Fotografia da IHM pendente]");
        }
      }
      if(!grupos.length) texto("Nenhum componente de interface de operação foi selecionado para esta máquina.");
    }
    if (n === 11) {
      if (!r.possuiIhm) {
        texto("Não se aplica a este equipamento.");
      } else if(!r.telasUsuario.length) {
        texto("[Telas da IHM ainda não cadastradas.]");
      } else {
        r.telasUsuario.forEach((item,i)=>{
          titulo2(`${NUMERO_USUARIO}.${i+1} ${item.titulo.trim() || `Tela ${i+1}`}`);
          texto(item.descricao.trim() || "[Descrição da tela pendente]");
          figura(item.foto,item.titulo.trim() || `Tela da IHM ${i+1}`);
          if(!item.foto) texto("[Fotografia da tela pendente]");
        });
      }
    }
    if (n === 10) {
      const selecao = OPERACAO_SEGURANCA.filter(item => r.componentes.includes(item.id));
      selecao.forEach((item, i) => {
        titulo2(`10.${i + 1} ${item.titulo}`);
        texto(item.descricao);
        figura(imagensPadrao.get(item.imagem) ?? null, item.legenda);
      });
    }
    if (n === 12) {
      titulo2("12.1 EPIs");
      texto(textoDaSecao(r, "12.1"));
      titulo2("12.2 Operação da máquina");
      if (r.etapasOperacao.length) blocos.push(new Paragraph({ text: "Fluxo sequencial de operação", alignment: AlignmentType.CENTER,
        spacing: { before: 100, after: 180 } }));
      r.etapasOperacao.forEach((etapa, i) => {
        titulo3(`12.2.${i+1} ${etapa.titulo || `Etapa ${i+1}`}`);
        const descricao = etapa.descricao.trim() || "[Descrição da etapa pendente]";
        blocos.push(new Table({ width: { size: 9150, type: WidthType.DXA }, rows: [
          new TableRow({ children: [new TableCell({ shading: { fill: "EFF8FC" },
            children: [
              new Paragraph({ children: [new TextRun({ text: `ETAPA ${i+1} — ${etapa.titulo || "Sem título"}`, bold: true, color: "003B58" })], spacing: { after: 90 } }),
              ...descricao.split(/\n\s*\n/).filter(Boolean).map(paragrafo=>new Paragraph({ text: paragrafo.replace(/\n/g," "), alignment: AlignmentType.JUSTIFIED, spacing: { after: 95 } })),
            ],
          })] }),
        ] }));
        figura(etapa.foto, `Etapa ${i+1} - ${etapa.titulo || "Procedimento de operação"}`);
        if (i < r.etapasOperacao.length - 1) blocos.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 90, after: 100 },
          children: [new TextRun({ text: "↓", bold: true, size: 32, color: "167E9B" })] }));
      });
      titulo2("12.3 Resetando alarmes");
      texto(textoDaSecao(r, "12.3"));
      figura(r.fotoResetAlarmes, "Resetando alarmes");
      const subtopicos = (prefixo: string, itens: typeof r.subtopicosModoManual) => {
        itens.forEach((item, i)=>{
          titulo3(`${prefixo}.${i+1} ${item.titulo || `Procedimento ${i+1}`}`);
          if (item.descricao.trim()) texto(item.descricao);
          figura(item.foto, item.titulo || `Procedimento ${i+1}`);
        });
      };
      titulo2("12.4 Modo manual");
      texto(textoDaSecao(r, "12.4"));
      subtopicos("12.4", r.subtopicosModoManual);
      titulo2("12.5 Operando no modo automático");
      texto(textoDaSecao(r, "12.5"));
      subtopicos("12.5", r.subtopicosModoAutomatico);
      titulo2("12.6 Ciclo automático");
      texto(textoDaSecao(r, "12.6"));
      if (r.etapasCiclo.length) {
        blocos.push(new Paragraph({ text: "Sequência das etapas do ciclo automático", spacing: { before: 180, after: 120 } }));
        r.etapasCiclo.forEach((etapa,i)=>{
          blocos.push(new Table({ width:{ size:9150, type:WidthType.DXA }, rows:[new TableRow({ children:[new TableCell({ shading:{fill:"EFF8FC"},children:[
            new Paragraph({ children:[new TextRun({ text:`${i+1}. ${etapa.titulo || `Etapa ${i+1}`}`, bold:true,color:"003B58" })] }),
            new Paragraph({ text:etapa.descricao || "[Descrição não informada]", spacing:{after:70} }),
          ] })] })] }));
          if(i<r.etapasCiclo.length-1) blocos.push(new Paragraph({ alignment:AlignmentType.CENTER,children:[new TextRun({text:"↓",size:30,color:"167E9B"})],spacing:{before:70,after:70} }));
        });
      }
      subtopicos("12.6",r.subtopicosCiclo);
    }
    if (n === 15) {
      titulo2("15.1 Problemas mais frequentes");
      texto("Lista dos problemas mais frequentes que a máquina pode ter e suas causas:");
      tabelaProblemas(r.problemasFrequentes.filter(p=>p.problema.trim()||p.causa.trim()).map(p=>[p.problema,p.causa]));
      titulo2("15.2 Problemas mais perigosos");
      texto("Lista dos problemas mais perigosos que a máquina pode ter e suas causas:");
      tabelaProblemas(r.problemasPerigosos.filter(p=>p.problema.trim()||p.causa.trim()).map(p=>[p.problema,p.causa]));
      titulo2("15.3 Atenção à operação e configuração");
      texto(ORIENTACOES_OPERACAO);
      if(r.textos["15"]?.trim()) {
        titulo2("15.4 Observações preservadas de rascunho anterior");
        texto(r.textos["15"]);
      }
      if(r.registros13.length) {
        titulo2(`${r.textos["15"]?.trim()?"15.5":"15.4"} Informações preservadas de rascunho anterior`);
        r.registros13.forEach(item=>{
          if(item.titulo.trim()) texto(item.titulo);
          if(item.descricao.trim()) texto(item.descricao);
          figura(item.foto,item.titulo||"Registro anterior");
        });
      }
    }
    if (n === 16) {
      texto(INTRO_MANUTENCAO);
      blocos.push(new Table({width:{size:9300,type:WidthType.DXA},rows:[new TableRow({children:[
        new TableCell({shading:{fill:"FFF3E5"},children:[new Paragraph({children:[new TextRun({text:"PERIGO!",bold:true,color:"A52323"})],spacing:{after:80}}),new Paragraph({text:AVISO_MANUTENCAO})]}),
      ]})]}));
      blocos.push(new Paragraph({text:"",spacing:{after:130}}));
      titulo2("16.1 Manutenção periódica");
      if(["texto","ambos"].includes(r.manutencaoModo) && r.manutencaoDescricao.trim()) texto(r.manutencaoDescricao);
      if(["pdf","ambos"].includes(r.manutencaoModo)) {
        const pdf=r.manutencaoPdf;
        if(pdf?.paginas?.length) pdf.paginas.forEach((img,i)=>paginaPdfNoWord(img,i+1,pdf.paginas.length,"Manutenção periódica"));
        else texto("[Arquivo PDF de manutenção não anexado.]");
      }
      let numeroLegado=0;
      if(r.textos["16"]?.trim() && r.textos["16"]!==TEXTOS_BASE["16"]) {
        titulo3(`16.1.${++numeroLegado} Observações preservadas de rascunho anterior`);
        texto(r.textos["16"]);
      }
      if(r.registros14.length) {
        titulo3(`16.1.${++numeroLegado} Registros de manutenção preservados de rascunho anterior`);
        r.registros14.forEach(item=>{
          if(item.titulo.trim()) texto(item.titulo);
          if(item.descricao.trim()) texto(item.descricao);
          figura(item.foto,item.titulo||"Registro de manutenção anterior");
        });
      }
      titulo2("16.2 Tipos de manutenção");
      texto("A manutenção pode ser separada em três categorias, sendo elas: corretiva, preventiva e preditiva.");
      titulo3("16.2.1 Manutenção corretiva");
      texto("É definida pela necessidade imediata de se reparar a máquina após um incidente inesperado, que tenha levado a uma quebra na máquina.");
      titulo3("16.2.2 Manutenção preventiva");
      texto("Se deve pelos cuidados tomados para estender a vida útil da máquina, também ocorre quando se percebe que existe a possibilidade de ocorrer algum incidente que possa parar a máquina.");
      titulo3("16.2.3 Manutenção preditiva");
      texto("Ocorre ao realizar um estudo sobre a máquina, definindo toda sua vida útil, quando se realizar manutenção preventiva até sua troca, evitando a quebra por desgaste.");
      titulo2("16.3 Documentos de apoio");
      texto(textoDaSecao(r,"16.3"));
      if(r.documentos.length) titulo3("16.3.1 Referências de documentos e manuais");
      for (let i=0;i<r.documentos.length;i++) {
        const item=r.documentos[i];
        titulo4(`16.3.1.${i+1} ${item.titulo || "Documento de apoio"}`);
        if (item.descricao.trim()) texto(item.descricao);
        const url=item.url.trim();
        if (urlValida(url)) {
          blocos.push(new Paragraph({ children:[new ExternalHyperlink({ link:url, children:[new TextRun({text:url,style:"Hyperlink",color:"0563C1",underline:{color:"0563C1"}})] })],spacing:{after:100} }));
          if (item.gerarQr) figura(await qrLocal(url),`QR Code — ${item.titulo || "Documento de apoio"}`,155);
        } else if(url) {
          blocos.push(new Paragraph({text:`URL inválida (revisar): ${url}`,spacing:{after:130}}));
        }
        figura(item.foto,item.titulo || "Documento de apoio");
      }
      if(r.telasManutencao.length || r.textosSecoes["16.3.2"]?.trim()) {
        titulo3("16.3.2 Telas de configuração de manutenção");
        texto(textoDaSecao(r,"16.3.2"));
        r.telasManutencao.forEach((foto,i)=>figura(foto,`Tela de manutenção ${i+1}`));
      }
    }
    if (n === 17) {
      texto(textoDaSecao(r,"17"));
      for (const [i,item] of r.anexos.entries()) {
        const nome=item.titulo.trim()||item.tipo.trim()||`Documento ${i+1}`;
        blocos.push(new Paragraph({text:`- ${nome}: ${item.referencia.trim()||"Código não informado"}`,spacing:{after:80}}));
      }
      // Após a relação, os PDFs inteiros são adicionados na ordem cadastrada.
      const comPdf=r.anexos.filter(a=>a.pdf?.paginas?.length);
      if(comPdf.length) titulo2("17.1 Documentos anexados");
      for(let i=0;i<comPdf.length;i++) {
        const item=comPdf[i];
        const nome=item.titulo.trim()||item.tipo.trim()||`Anexo ${i+1}`;
        const pdf=item.pdf!;
        // Os nomes/códigos já aparecem na relação acima. Evitamos criar uma
        // página vertical quase vazia com o título antes de cada PDF.
        pdf.paginas.forEach((pagina,j)=>paginaPdfNoWord(pagina,j+1,pdf.paginas.length,nome));
      }
      // Uma imagem associada a um anexo legado continua disponível para não perder dados.
      for(const item of r.anexos) {
        if(item.foto) figura(item.foto,item.titulo||"Imagem de anexo anterior");
        if(item.descricao.trim()) texto(`Observações de ${item.titulo||item.tipo}: ${item.descricao}`);
      }
      if(r.textos["17"]?.trim() && r.textos["17"]!==TEXTOS_BASE["17"]) {
        texto(r.textos["17"]);
      }
    }
  }

  // Retoma automaticamente o A4 vertical quando o conteúdo do manual continua.
  novaSecaoNormal();
  const documento = new Document({
    creator: "Gerador de Manuais - protótipo",
    title: "Manual de Operação e Manutenção",
    description: "Protótipo de geração de manuais técnicos editáveis",
    styles: { default: { document: { run: { font: "Arial", size: 21 }, paragraph: { spacing: { line: 300 } } } } },
    sections: secoes,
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
