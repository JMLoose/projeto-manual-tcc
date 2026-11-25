/**
 * Dispositivos padronizados retirados de Manual_122264.docx, pp. 32–33.
 * As fotografias acompanham o código e são usadas somente nesta seção.
 * Não confundir com os dispositivos selecionados no capítulo 1.
 */
export const NUMERO_INTERFACE = 9;
export const NUMERO_SEGURANCA_OPERACIONAL = 10;
export const NUMERO_USUARIO = 11;

export type GrupoInterface = "botoes" | "seletoras" | "sinalizadoras";
export const GRUPOS_INTERFACE: { id: GrupoInterface; titulo: string }[] = [
  { id: "botoes", titulo: "Botões" },
  { id: "seletoras", titulo: "Seletoras" },
  { id: "sinalizadoras", titulo: "Sinalizadoras" },
];
export type CatalogoInterface = {
  id: string; grupo: GrupoInterface; titulo: string; descricao: string;
  imagem: string; aviso?: string;
};
export const CATALOGO_INTERFACE: CatalogoInterface[] = [
  {
    id: "botao-emergencia", grupo: "botoes", titulo: "Botão de emergência (parada de emergência)",
    imagem: "/interface-operacao/botao-emergencia.png",
    descricao: "Botão de parada de emergência da máquina. Este botão deve ser acionado quando uma situação de perigo ou irregularidade for identificada. A máquina fará uma parada segura desativando componentes responsáveis por apresentar potencialidades de risco.",
    aviso: "ATENÇÃO! O botão de parada de emergência não deve ser acionado para parada normal da máquina.",
  },
  {
    id: "botao-operar", grupo: "botoes", titulo: "Botão operar", imagem: "/interface-operacao/botao-operar.png",
    descricao: "Botão responsável em colocar a máquina em funcionamento automático e, no modo manual.",
  },
  {
    id: "botao-parar", grupo: "botoes", titulo: "Botão parar", imagem: "/interface-operacao/botao-parar.png",
    descricao: "Botão responsável pela parada/pausa do ciclo da máquina no modo automático e modo manual.",
  },
  {
    id: "botao-reset", grupo: "botoes", titulo: "Botão reset seguranças", imagem: "/interface-operacao/botao-reset.png",
    descricao: "Botão responsável por reinicializar paradas de emergência, aberturas de portas e interrupção da cortina de luz, liberando a máquina para operação.",
  },
  {
    id: "botao-liberar-porta", grupo: "botoes", titulo: "Botão libera abertura das portas", imagem: "/interface-operacao/botao-liberar-porta.png",
    descricao: "Botão responsável por liberar a aberturas das portas, ao aciona-lo, o usuário possuirá um tempo para fazer a abertura da porta, o led estará intermitente, após este tempo caso o usuário não tenha aberto a porta, a mesma será bloqueada automaticamente. Caso a porta tenha sido aberta, o led ficará acesso continuamente até o fechamento da porta e acionamento do reset seguranças.",
  },
  {
    id: "seletora-manual-auto", grupo: "seletoras", titulo: "Seletora manual/automático", imagem: "/interface-operacao/seletora-manual-auto.png",
    descricao: "Seletora fixa (duas posições) que serve para escolher o modo de operação do equipamento: modo manual ou modo automático.",
  },
  {
    id: "seletora-movimento", grupo: "seletoras", titulo: "Seletora avança / 0 / recua movimento", imagem: "/interface-operacao/seletora-movimento.png",
    descricao: "Seletora com retorno ao centro (três posições) que possui a função de movimentar a parte da máquina selecionada na IHM. O usuário deve selecionar o eixo ou o componente da máquina que deseja movimentar e utilizar esta seletora para executar o movimento. Uso exclusivo em modo manual.",
  },
  {
    id: "sinalizadora-ligado", grupo: "sinalizadoras", titulo: "Sinalizadora de comando ligado", imagem: "/interface-operacao/sinalizadora-ligado.png",
    descricao: "Lâmpada sinalizadora localizada no painel principal que indica que a chave geral está ligada e o painel está energizado.",
  },
  {
    id: "sinalizadora-posicao", grupo: "sinalizadoras", titulo: "Sinalizadora de posição básica", imagem: "/interface-operacao/sinalizadora-posicao.png",
    descricao: "Lâmpada sinalizadora que indica que todas as unidades da máquina estão retornadas e que as demais condições para início de operação estão satisfeitas. Posição inicial.",
    aviso: "NOTA! A máquina apenas permite o início do ciclo em automático se houver a sinalização de posição básica.",
  },
];

export const TORRE_LUMINOSA = {
  titulo: "Torre luminosa",
  imagem: "/interface-operacao/torre-luminosa.png",
  descricao: "A torre luminosa indica o estado da máquina.\n\nSirene: sinal sonoro, indicar algum alerta ao usuário.\nLuz vermelha: sinal luminoso, máquina operando (atenção).\nLuz amarela: sinal luminoso, máquina com alarme ativo.\nLuz verde: sinal luminoso, máquina parada.",
};

/** Referência gerada em vez de manter literalmente 'XX' no documento. */
export function descricaoIhm(numeroCapituloUsuario = NUMERO_USUARIO): string {
  return `A IHM está localizada no painel de comando. Nela constam todas as funções, parametrizações e controles da máquina. As funções detalhadas da operação estão descritas no item ${numeroCapituloUsuario} deste manual.`;
}

/**
 * Numeração compacta: grupos não selecionados não criam saltos no Word.
 * Ex.: se houver apenas Seletoras e IHM, tornam-se 9.1 e 9.2.
 */
export function gruposInterfacePresentes(selecionados: string[], personalizados: { grupo: GrupoInterface }[], torre: boolean, ihm: boolean) {
  const ativos: Array<{ id: GrupoInterface | "torre" | "ihm"; titulo: string }> = [];
  for (const g of GRUPOS_INTERFACE) {
    if (CATALOGO_INTERFACE.some(c=>c.grupo===g.id && selecionados.includes(c.id)) || personalizados.some(c=>c.grupo===g.id))
      ativos.push({ ...g });
  }
  if (torre) ativos.push({id:"torre",titulo:"Torre luminosa"});
  if (ihm) ativos.push({id:"ihm",titulo:"IHM"});
  // Use índice, não ponto flutuante, para formar prefixos de título.
  return ativos.map((grupo, i)=>({ ...grupo, prefixo: `${NUMERO_INTERFACE}.${i+1}` }));
}
