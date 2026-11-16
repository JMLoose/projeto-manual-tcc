/**
 * Catálogo de imagens padronizadas extraídas do Manual Ajustado.docx
 * fornecido para este projeto. Os textos continuam em modelo.ts.
 * Os arquivos em public/catalogo fazem parte do próprio frontend; não exigem banco.
 */
export const IMAGENS_CATALOGO: Record<string, string> = {
  emergencia: "/catalogo/emergencia.png",
  "rele-emergencia": "/catalogo/rele-emergencia.png",
  reset: "/catalogo/reset.png",
  simultaneidade: "/catalogo/simultaneidade.png",
  contator: "/catalogo/contator.png",
  seccionadora: "/catalogo/seccionadora.png",
  intertravamento: "/catalogo/intertravamento.png",
  calco: "/catalogo/calco.png",
  cortina: "/catalogo/cortina.png",
  "sinalizadora-ligado": "/catalogo/sinalizadora-ligado.png",
  "sinalizadora-posicao": "/catalogo/sinalizadora-posicao.png",
};

/** Textos do cap. 9 baseados no documento fornecido. */
export const OPERACAO_SEGURANCA = [
  {
    id: "emergencia",
    titulo: "Botões de emergência",
    descricao: "Existem vários botões de parada de emergência distribuídos na máquina. Todos possuem a mesma funcionalidade, realizar a parada rápida no sistema, evitando ferimentos ou danos.\n\n- Pressione o botão de emergência para parar.\n- Gire no sentido horário para liberar.\n\nApós o botão de emergência ser pressionado ou logo após uma energização, necessita-se resetar o sistema de segurança para verificar a integridade do circuito.\n\nAntes de resetar o sistema de segurança, é altamente recomendável:\n- Entender a motivação da parada de emergência.\n- Verificar se os riscos atuais e subsequentes foram eliminados.\n- Verificar ao redor da máquina a existência de pessoas próximas ou no interior da máquina.\n- Soltar os botões de emergência.\n- Pressionar o botão para resetar segurança até que ele apague.",
    imagem: "/catalogo/operacao-emergencia.png",
    legenda: "Botão de parada de emergência",
  },
  {
    id: "reset",
    titulo: "Reset segurança",
    descricao: "Acionar o botão de reset de segurança se faz necessário quando:\n- O sistema é ligado.\n- O botão de parada de segurança for pressionado.\n- A cortina de luz for obstruída.\n\nQuando for necessário o acionamento do botão de reset de segurança, a iluminação na cor azul estará acionada no botão.",
    imagem: "/catalogo/operacao-reset.png",
    legenda: "Botão reset segurança",
  },
  {
    id: "cortina",
    titulo: "Cortina de luz",
    descricao: "A cortina de luz é utilizada para:\n- Paralisar a operação da máquina caso o operador invadir a área.\n- Evitar a permanência do operador no interior da máquina.\n\nApós a cortina de luz ser obstruída ou logo após uma energização, necessita-se resetar o sistema de segurança para verificar a integridade do circuito.",
    imagem: "/catalogo/operacao-cortina.png",
    legenda: "Cortina de luz",
  },
] as const;
