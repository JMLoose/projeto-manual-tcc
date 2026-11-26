import { SECOES_MANUAL_ORIGINAL } from "./conteudo-original";

/**
 * Seções padronizadas da Etapa 4, transcritas/organizadas com base no Manual Ajustado.docx.
 * A redação é carregada por padrão e pode ser adaptada no formulário por manual.
 * Revisão e aprovação técnica são necessárias antes de uso oficial.
 */
export const SECOES_TECNICAS: Record<string, { titulo: string; texto: string }> = {
  ...SECOES_MANUAL_ORIGINAL,
  "12.1": {
    titulo: "Equipamentos de proteção individual (EPIs)",
    texto: "EPIs são dispositivos ou acessórios de uso individual destinados à proteção do trabalhador contra riscos à saúde e à integridade física durante a execução de suas atividades. O uso adequado dos EPIs é obrigatório e regulamentado pela NR-6.\n\n• Óculos de proteção\n• Protetores auriculares\n• Luvas de segurança\n• Calçados de segurança\n• Creme protetor para as mãos\n\nSEGURANÇA! É responsabilidade do trabalhador utilizar os EPIs fornecidos corretamente, conservá-los e comunicar qualquer irregularidade. Verifique a adequação dos EPIs à avaliação de riscos da máquina."
  },
  "12.3": {
    titulo: "Resetando alarmes",
    texto: "NOTA! Acompanhe os alarmes com as equipes de produção e manutenção.\n\nNOTA! Alguns alarmes serão resetados automaticamente quando resolvidos; outros precisarão de um comando para serem resetados. Verificar as orientações do fabricante e o funcionamento específico da máquina."
  },
  "12.4": {
    titulo: "Modo manual",
    texto: "ATENÇÃO! Somente pessoas devidamente treinadas e habilitadas devem operar este equipamento.\n\nPERIGO! Os movimentos e energias desta máquina podem provocar lesões severas e fatais se operada sob condições perigosas.\n\nPara movimentar elementos da máquina no modo manual, as condições de alarme devem estar ausentes, incluindo botões de emergência pressionados. Descreva nos subtópicos abaixo os movimentos disponíveis nesta máquina."
  },
  "12.5": {
    titulo: "Operando no modo automático",
    texto: "Antes da operação em modo automático, confirme a ausência de alarmes e o atendimento das condições de segurança e de preparação especificadas para a máquina. Detalhe nos subtópicos abaixo os procedimentos, comandos e pré-requisitos específicos do equipamento."
  },
  "12.6": {
    titulo: "Ciclo automático",
    texto: "O ciclo automático realiza operações sequenciais de acordo com as condições e os parâmetros estabelecidos para a máquina. Registre abaixo a ordem real das operações, a descrição do ciclo e eventuais procedimentos específicos de pausa ou retomada."
  },
  "16.3": {
    titulo: "Documentos de apoio",
    texto: "Esta seção apresenta referências de manuais e documentos de apoio relacionados aos componentes da máquina.\n\nNOTA! Os acessos por QR Code foram gerados na criação deste manual. Caso o responsável pelo conteúdo altere o endereço, o QR Code poderá deixar de funcionar."
  },
  "16.3.2": {
    titulo: "Telas de configuração de manutenção",
    texto: "Nessas telas se encontram os parâmetros de manutenção da máquina.\n\nATENÇÃO! O acesso às telas de manutenção pode ser protegido por senha. Os parâmetros devem ser alterados apenas por pessoal autorizado e capacitado."
  },
  "17": {
    titulo: "Lista de anexos",
    texto: "Abaixo está a relação dos documentos encaminhados junto com a máquina. Esses documentos são complementares e auxiliam a compreensão de seu funcionamento, operação, manutenção e segurança."
  },

  "6.1": {
    titulo: "Montagem e instalação da máquina",
    texto: "Para a instalação da máquina, o cliente deve preparar o local com o piso plano e nivelado. É recomendado manter uma distância de 500 mm entre paredes e a estrutura da máquina. A alimentação elétrica deverá atender aos dados descritos neste manual.\n\nNOTA! Seguir os passos da NR-12.2.4: os pisos dos locais de trabalho onde se instalam máquinas e equipamentos e das áreas de circulação devem ser resistentes às cargas a que estão sujeitos e não devem oferecer riscos de acidentes.\n\nA montagem da máquina e o comissionamento inicial são realizados pelos profissionais dos departamentos de Desenvolvimento de Máquinas e Ferramentas e Fabricação de Máquinas e Ferramentas.\n\nMediante a montagem e o funcionamento, será efetuado o treinamento da equipe requerente. A entrega final se dá pela montagem, funcionamento e treinamento.\n\nPERIGO! A montagem e a instalação da máquina devem ser realizadas somente por profissionais treinados e autorizados."
  },
  "6.2": {
    titulo: "Suspensão da máquina",
    texto: "Os equipamentos são transportados via rodoviária, marítima e/ou aérea, saindo da fábrica até o cliente. Ao chegar a máquina, o cliente é responsável por descarregar.\n\nComponentes que possuírem olhais e/ou pontos para suspensão deverão ser içados somente nesses pontos.\n\nComponentes em pallets devem ser movimentados por empilhadeiras ou paleteiras. Atentar para o peso do componente a ser transportado.\n\nPERIGO! Verificar se os equipamentos de transporte suportam o peso do componente.\n\nATENÇÃO! Durante a movimentação de cargas, manter distância no momento de suspensão e montagem. Somente profissionais habilitados poderão realizar o procedimento."
  },
  "7.1": {
    titulo: "Alimentação da máquina",
    texto: "PERIGO! A energização da máquina deve ser realizada somente por pessoal autorizado, atendendo às normas de segurança vigentes.\n\nEste equipamento deve ser alimentado em rede trifásica com neutro e terra de proteção, nos seus devidos bornes. Verifique o esquema elétrico específico da máquina antes de aplicar esta indicação.\n\nPara a alimentação deste equipamento recomenda-se cabo flexível, com seção adequada à corrente da máquina.\n\nVerificar os dados de alimentação da máquina no item 2.2 deste manual.\n\nPERIGO! Alguns componentes do painel podem permanecer energizados mesmo com a chave geral desligada.\n\nATENÇÃO! A chave geral do painel somente deverá ser manobrada com a máquina em repouso."
  },
  "7.2": {
    titulo: "Inspeções pós-energização",
    texto: "Após a energização, algumas observações importantes deverão ser realizadas:\n\n1) Verificar se a sequência de fases está correta;\n2) Testar os botões de emergência e seu funcionamento;\n3) Testar a cortina de luz e seu funcionamento, quando instalada;\n4) Verificar se as portas estão fechadas;\n5) Certificar que todos os painéis se encontram fechados;\n6) Verificar a integridade dos botões de acionamento da máquina;\n7) Verificar a possibilidade de esmagamento dos eletrodutos ao movimentar a máquina."
  },
  "7.3": {
    titulo: "Ligando a máquina",
    texto: "Para ligar a máquina, girar a chave geral no sentido horário para a posição ON. A chave geral está localizada no painel principal da máquina.\n\nNOTA! Alguns alarmes são comuns ao ligar a máquina. Verifique a tela de alarmes.\n\nNOTA! Será necessária a busca da posição básica após ligar a máquina."
  },
  "7.4": {
    titulo: "Desligando a máquina",
    texto: "Para desligar a máquina, girar a chave geral no sentido anti-horário para a posição OFF.\n\nPERIGO! Alguns componentes do painel podem permanecer energizados mesmo com a chave geral desligada.\n\nATENÇÃO! Intervenções somente deverão ser realizadas por profissionais treinados e autorizados.\n\nATENÇÃO! A chave geral do painel somente deverá ser manobrada com a máquina em repouso. Desligar a chave geral com a máquina em funcionamento poderá comprometer o funcionamento da máquina e/ou de seus componentes."
  },
  "13": {
    titulo: "Limpeza da máquina",
    texto: "Para a limpeza da máquina, não utilizar produtos corrosivos ou prejudiciais à saúde ou ao meio ambiente. Cuidar para que os produtos de limpeza sejam descartados sem poluir o meio ambiente.\n\nNão devem ser utilizados, para a limpeza, jatos de vapor, jatos de água ou ar comprimido, para evitar o risco de penetração de sujeira e produtos de limpeza nas guias e vedações.\n\nSEGURANÇA! Utilize os EPIs conforme indicado. O não cumprimento acarreta riscos à segurança e à saúde ocupacional."
  },
  "14.1": {
    titulo: "Desmontagem e desativação",
    texto: "PERIGO! A desmontagem da máquina deverá ser realizada somente por profissionais treinados e autorizados.\n\nAntes de começar a desmontagem da máquina, é necessário tomar algumas precauções:\n\n- Desligar a chave geral da máquina, conforme os itens 1.6 e 7.4 deste manual.\n- Desligar/desativar a alimentação que chega até a máquina no painel da fábrica.\n- Despressurizar sistemas hidráulicos, pneumáticos, de lubrificação e refrigeração antes de soltar tubulações ou mangueiras.\n- Remover o óleo ou graxa dos tanques/reservatórios de unidades hidráulicas, lubrificação e refrigeração.\n- Partes de peso elevado devem ser removidas com auxílio de equipamentos adequados. Verificar o item 6.2.\n\nPERIGO! Serviços em unidades hidráulicas, pneumáticas, de lubrificação e refrigeração devem ser executados apenas por profissionais treinados e autorizados.\n\nATENÇÃO! Durante a movimentação de cargas, manter distância e utilizar pessoal habilitado.\n\nSEGURANÇA! Utilize os EPIs conforme indicado."
  },
  "14.2": {
    titulo: "Descarte",
    texto: "O descarte dos componentes da máquina deverá respeitar a política WEG para descarte de resíduos.\n\nATENÇÃO! O descarte inadequado dos componentes da máquina poderá ocasionar danos ao meio ambiente."
  },
};

export const BORNES_PADRAO = [
  { id: "b0", numero: "0", cor: "Azul", designacao: "Neutro" },
  { id: "b1", numero: "1", cor: "Cinza", designacao: "Fase R (L1)" },
  { id: "b2", numero: "2", cor: "Cinza", designacao: "Fase S (L2)" },
  { id: "b3", numero: "3", cor: "Cinza", designacao: "Fase T (L3)" },
  { id: "bpe", numero: "PE/GND", cor: "Verde/Amarelo", designacao: "Aterramento de proteção" },
];

export const ROTINA_LIMPEZA_PADRAO = [
  { id: "l1", momento: "Início do turno", atividade: "Remover parcialmente o pó com auxílio de pincel.", periodicidade: "Diariamente" },
  { id: "l2", momento: "Início do turno", atividade: "Passar uma estopa ao redor da máquina.", periodicidade: "A cada 3 dias" },
  { id: "l3", momento: "Fim do turno", atividade: "Varrer em volta do ambiente de trabalho.", periodicidade: "Semanalmente" },
  { id: "l4", momento: "Fim do turno", atividade: "Verificar se os EPIs estão em estado de conservação adequado para o trabalho.", periodicidade: "Diariamente" },
];
