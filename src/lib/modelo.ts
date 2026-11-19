import textos from "./textos-base.json";
import { NORMAS_PADRAO } from "./conteudo-original";
import { BORNES_PADRAO, ROTINA_LIMPEZA_PADRAO, SECOES_TECNICAS } from "./secoes-tecnicas";

export const CAPITULOS = [
  "Instruções de segurança",
  "Informações gerais",
  "Responsabilidades gerais sobre a máquina",
  "Referências normativas",
  "Termos técnicos gerais",
  "Montagem, transporte e suspensão",
  "Energização da máquina",
  "Elementos da máquina",
  "Operando sistemas de segurança",
  "Operação",
  "Limpeza da máquina",
  "Desmontagem, desativação e descarte",
  "Problemas conhecidos e melhores práticas",
  "Manutenção",
  "Documentos de apoio",
  "Lista de anexos",
] as const;

export const CAPITULOS_PADRAO = new Set<number>([3, 4, 5, 11, 12]);

export const TEXTOS_BASE = textos as Record<string, string>;

export const CATALOGO = [
  { id: "emergencia", titulo: "Botão de emergência", descricao: "Os botões de emergência são um dos dispositivos mais comuns e importantes para acionar paradas de emergência e sinalizar situações perigosas em painéis de máquinas e equipamentos." },
  { id: "rele-emergencia", titulo: "Relés de segurança para controle de parada de emergência", descricao: "Proporcionam o controle de parada de emergência de máquinas e processos. São utilizados para supervisão de botões de emergência, sensores, cortinas de luz, entre outros dispositivos de segurança. São protegidos contra falhas e tentativas de violação, possui supervisão de contatos, duplo canal." },
  { id: "reset", titulo: "Botoeira de Reset", descricao: "A botoeira de reset é um dispositivo utilizado para reiniciar o sistema ou equipamento após a ocorrência de uma falha ou parada de segurança, permitindo que o funcionamento seja retomado somente após a confirmação manual do operador." },
  { id: "simultaneidade", titulo: "Relé de segurança para controle de simultaneidade", descricao: "Proporcionam o controle de simultaneidade de máquinas e processos. O controle de simultaneidade proporciona segurança no acionamento de máquinas, evitando que o operador coloque as mãos na área de risco, utilizados com botoeiras eletrônicas." },
  { id: "contator", titulo: "Contator de Segurança", descricao: "O contator de segurança é um dispositivo responsável por interromper ou isolar automaticamente o circuito elétrico do equipamento em situações de risco, garantindo a segurança do operador. Ele atua em conjunto com outros sistemas de proteção, acionando a desativação imediata do equipamento em casos de falha ou emergência." },
  { id: "seccionadora", titulo: "Seccionadora", descricao: "As seccionadoras são responsáveis por permitir o seccionamento de circuitos, permitindo a utilização de cadeado e plaqueta de identificação de quem está realizando a intervenção no equipamento." },
  { id: "intertravamento", titulo: "Chaves de intertravamento de segurança operada por lingueta com solenoide", descricao: "As chaves de intertravamento de segurança operada por lingueta com solenoide são indicadas para aplicações onde o desbloqueio imediato é necessário na remoção ou perda de energia. Projetada para fornecer o monitoramento de proteções móveis. Contam com contatos de ação positiva, desconexão forçada dos contatos de segurança na retirada do atuador e mecanismo anti-tamper, para evitar tentativas de corromper a integridade da função de segurança das chaves." },
  { id: "calco", titulo: "Calço de segurança", descricao: "Dispositivos de retenção mecânica, obrigatórios em prensas (conforme nota técnica 16/2005 do Ministério do Trabalho), para travar o martelo durante as atividades de manutenção ou troca de ferramenta." },
  { id: "cortina", titulo: "Cortina de luz", descricao: "Podendo ser utilizadas nas mais variadas aplicações, como proteção de mãos e dedos ou grades eletrônicas, as cortinas de luz de segurança são equipamentos optoeletrônicos que possuem unidades transmissoras e receptoras, produzindo uma cortina de luz infravermelha, capazes de supervisionar uma área útil compreendida pela distância entre essas unidades. Se a área entre as unidades for invadida, as saídas de sinal comutarão informando ao sistema de comando a ela conectado." },
  { id: "sinalizadora-ligado", titulo: "Sinalizadora de comando ligado", descricao: "Lâmpada sinalizadora localizada no painel principal que indica que a chave geral está ligada e o painel está energizado." },
  { id: "sinalizadora-posicao", titulo: "Sinalizadora de posição básica", descricao: "Lâmpada sinalizadora que indica que todas as unidades da máquina estão retornadas e que as demais condições para início de operação estão satisfeitas. Posição inicial." },
] as const;

/** Seção 1.11: nove tipos de dispositivos de segurança. */
export const COMPONENTES_SEGURANCA = CATALOGO.slice(0, 9);
/** Seção 1.12: sinalizadoras padronizadas. */
export const SINALIZADORAS = CATALOGO.slice(9);

export type DadosTecnicos = {
  descricaoBreve: string; tipoMaquina: string; aplicacao: string;
  tensaoAlimentacao: string; correnteMaxima: string; frequencia: string;
  potenciaInstalada: string; configuracaoRede: string; controle: string;
  dataFabricacao: string;
};

export function novosDadosTecnicos(): DadosTecnicos {
  return { descricaoBreve: "", tipoMaquina: "", aplicacao: "", tensaoAlimentacao: "", correnteMaxima: "",
    frequencia: "", potenciaInstalada: "", configuracaoRede: "", controle: "", dataFabricacao: "" };
}

export type Imagem = { id: string; nome: string; dados: string; largura: number; altura: number };
export type Ponto = { id: string; x: number; y: number; titulo: string; descricao: string; foto: Imagem | null };
export type Etapa = { id: string; titulo: string; descricao: string; foto: Imagem | null };
export type Registro = { id: string; titulo: string; descricao: string; foto: Imagem | null };

export type Norma = { id: string; codigo: string; descricao: string };
export type Borne = { id: string; numero: string; cor: string; designacao: string };
export type RotinaLimpeza = { id: string; momento: string; atividade: string; periodicidade: string };

/** Subtópico variável dos modos de operação e do ciclo automático. */
export type SubtopicoOperacao = Registro;
/** Bloco do fluxograma do ciclo automático (10.6), separado do passo a passo de 10.2. */
export type EtapaCiclo = { id: string; titulo: string; descricao: string };
/** Referências externas; QR gerado localmente, apenas quando a URL é válida. */
export type DocumentoApoio = Registro & { url: string; gerarQr: boolean };
/** Relação de anexos, sem tentar embutir PDFs/arquivos externos no DOCX nesta etapa. */
export type Anexo = Registro & { tipo: string; referencia: string };

export type Rascunho = {
  versao: 6;
  identificacao: {
    nome: string; codigo: string; fabricante: string; modelo: string;
    serie: string; patrimonio: string; revisao: string; data: string; idioma: string;
  };
  dadosTecnicos: DadosTecnicos;
  fotoCapa: Imagem | null;
  fotoPlaqueta: Imagem | null;
  fotoPlaquetaEletrica: Imagem | null;
  fotoPlaquetaSeguranca: Imagem | null;
  fotosEmergencia: Imagem[];
  adesivos: Imagem[];
  fotoIntervencao: Imagem | null;
  componentes: string[];
  textos: Record<string, string>;
  imagemGeral: Imagem | null;
  utilizacaoMaquina: string;
  pontos: Ponto[];
  etapasOperacao: Etapa[];
  registros13: Registro[];
  registros14: Registro[];
  documentos: DocumentoApoio[];
  anexos: Anexo[];
  subtopicosModoManual: SubtopicoOperacao[];
  subtopicosModoAutomatico: SubtopicoOperacao[];
  subtopicosCiclo: SubtopicoOperacao[];
  etapasCiclo: EtapaCiclo[];
  fotoResetAlarmes: Imagem | null;
  telasManutencao: Imagem[];
  textosSecoes: Record<string, string>;
  bornesAlimentacao: Borne[];
  rotinaLimpeza: RotinaLimpeza[];
  fotoChaveLigada: Imagem | null;
  fotoChaveDesligada: Imagem | null;
  fotoFluxogramaSeguranca: Imagem | null;
  normas: Norma[];
};

export function novoRascunho(): Rascunho {
  return {
    versao: 6,
    identificacao: { nome: "", codigo: "", fabricante: "", modelo: "", serie: "", patrimonio: "", revisao: "R00", data: new Date().toISOString().slice(0, 10), idioma: "Português" },
    dadosTecnicos: novosDadosTecnicos(), fotoPlaqueta: null, fotoPlaquetaEletrica: null, fotoPlaquetaSeguranca: null, fotosEmergencia: [],
    fotoCapa: null, adesivos: [], fotoIntervencao: null, componentes: [], textos: {},
    imagemGeral: null, utilizacaoMaquina: "", pontos: [], etapasOperacao: [], registros13: [], registros14: [], documentos: [], anexos: [],
    subtopicosModoManual: [], subtopicosModoAutomatico: [], subtopicosCiclo: [], etapasCiclo: [],
    fotoResetAlarmes: null, telasManutencao: [],
    textosSecoes: {}, bornesAlimentacao: BORNES_PADRAO.map(x=>({...x})),
    rotinaLimpeza: ROTINA_LIMPEZA_PADRAO.map(x=>({...x})), fotoChaveLigada: null, fotoChaveDesligada: null,
    fotoFluxogramaSeguranca: null, normas: NORMAS_PADRAO.map(x=>({...x})),
  };
}

export function textoDoCapitulo(r: Rascunho, numero: number) {
  return r.textos[String(numero)] ?? TEXTOS_BASE[String(numero)] ?? "";
}

export function textoDaSecao(r: Rascunho, chave: string): string {
  const texto = r.textosSecoes?.[chave] ?? SECOES_TECNICAS[chave]?.texto ?? "";
  // O modelo usa esta expressão como placeholder; evita imprimí-la literalmente.
  return chave === "1.4" ? texto.replace("Fabricante: Nome do fabricante.", `Fabricante: ${r.identificacao.fabricante || "Não informado"}.`) : texto;
}

export function novoDocumentoApoio(): DocumentoApoio {
  return { ...novoRegistro(), url: "", gerarQr: true };
}

export function novoAnexo(): Anexo {
  return { ...novoRegistro(), tipo: "Outro", referencia: "" };
}

export function novaEtapaCiclo(): EtapaCiclo {
  return { id: crypto.randomUUID(), titulo: "", descricao: "" };
}

export function novoRegistro(): Registro {
  return { id: crypto.randomUUID(), titulo: "", descricao: "", foto: null };
}

/** Abre rascunhos das Etapas 1 a 5 sem apagar informações já cadastradas. */
export function normalizarRascunho(valor: unknown): Rascunho {
  if (!valor || typeof valor !== "object") throw new Error("Arquivo JSON inválido.");
  const bruto = valor as Partial<Rascunho> & { versao?: number };
  if (![1, 2, 3, 4, 5, 6].includes(bruto.versao ?? -1) || !bruto.identificacao ||
      !Array.isArray(bruto.componentes) || !Array.isArray(bruto.pontos) ||
      !bruto.textos || typeof bruto.textos !== "object") {
    throw new Error("Rascunho inválido ou incompatível com esta versão.");
  }
  return {
    ...novoRascunho(), ...bruto, versao: 6,
    fotoFluxogramaSeguranca: bruto.fotoFluxogramaSeguranca ?? null,
    normas: Array.isArray(bruto.normas) ? bruto.normas.map((n,i)=>({id:n.id ?? `norma-${i+1}`,codigo:n.codigo ?? "",descricao:n.descricao ?? ""})) : NORMAS_PADRAO.map(n=>({...n})),
    documentos: Array.isArray(bruto.documentos) ? bruto.documentos.map(d=>({ ...d, url: d.url ?? "", gerarQr: d.gerarQr ?? true })) : [],
    anexos: Array.isArray(bruto.anexos) ? bruto.anexos.map(a=>({ ...a, tipo: a.tipo ?? "Outro", referencia: a.referencia ?? "" })) : [],
    subtopicosModoManual: Array.isArray(bruto.subtopicosModoManual) ? bruto.subtopicosModoManual : [],
    subtopicosModoAutomatico: Array.isArray(bruto.subtopicosModoAutomatico) ? bruto.subtopicosModoAutomatico : [],
    subtopicosCiclo: Array.isArray(bruto.subtopicosCiclo) ? bruto.subtopicosCiclo : [],
    etapasCiclo: Array.isArray(bruto.etapasCiclo) ? bruto.etapasCiclo : [],
    fotoResetAlarmes: bruto.fotoResetAlarmes ?? null,
    telasManutencao: Array.isArray(bruto.telasManutencao) ? bruto.telasManutencao : [],
    identificacao: { ...novoRascunho().identificacao, ...bruto.identificacao },
    dadosTecnicos: { ...novosDadosTecnicos(), ...bruto.dadosTecnicos },
    utilizacaoMaquina: typeof bruto.utilizacaoMaquina === "string" ? bruto.utilizacaoMaquina : "",
    fotosEmergencia: Array.isArray(bruto.fotosEmergencia) ? bruto.fotosEmergencia : [],
    fotoPlaqueta: bruto.fotoPlaqueta ?? null,
    fotoPlaquetaEletrica: bruto.fotoPlaquetaEletrica ?? null,
    fotoPlaquetaSeguranca: bruto.fotoPlaquetaSeguranca ?? null,
    textosSecoes: bruto.textosSecoes && typeof bruto.textosSecoes === "object" ? bruto.textosSecoes : {},
    bornesAlimentacao: Array.isArray(bruto.bornesAlimentacao) ? bruto.bornesAlimentacao : BORNES_PADRAO.map(x=>({...x})),
    rotinaLimpeza: Array.isArray(bruto.rotinaLimpeza) ? bruto.rotinaLimpeza : ROTINA_LIMPEZA_PADRAO.map(x=>({...x})),
    fotoChaveLigada: bruto.fotoChaveLigada ?? null,
    fotoChaveDesligada: bruto.fotoChaveDesligada ?? null,
  };
}
