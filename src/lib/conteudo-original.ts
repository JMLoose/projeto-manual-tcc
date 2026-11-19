/**
 * Conteúdos fixos transcritos do Manual Ajustado.docx fornecido pelo usuário.
 * São padrões editáveis por rascunho; textos específicos de DOOSAN não são usados
 * como padrão para outras máquinas. Revisar tecnicamente antes de publicar.
 */
export const SECOES_MANUAL_ORIGINAL: Record<string, { titulo: string; texto: string }> = {
  "1.1": {
    "titulo": "Avisos de segurança no manual",
    "texto": "Neste manual são utilizados os seguintes avisos de segurança:\n\nPERIGO!\nNão considerar os procedimentos recomendados neste aviso pode levar à morte, ferimentos graves e danos materiais consideráveis.\n\nATENÇÃO!\nNão considerar os procedimentos recomendados neste aviso pode levar a danos materiais.\n\nSEGURANÇA!\nIndica uso recomendado de EPIs.\n\nNOTA!\nEste aviso fornece informações importantes sobre conservação e bom aproveitamento do equipamento."
  },
  "1.2": {
    "titulo": "Adesivos de segurança no equipamento",
    "texto": "A máquina possui adesivos de segurança. O não cumprimento dos avisos pode acarretar em acidentes e riscos à saúde ocupacional."
  },
  "1.3": {
    "titulo": "Recomendações preliminares",
    "texto": "PERIGO!\nSomente pessoas com qualificação adequada devem planejar ou implementar a instalação, operação e manutenção deste equipamento.\n\nPERIGO!\nEstas pessoas devem seguir todas as instruções de segurança contidas neste manual e/ou definidas por normas locais.\n\nPERIGO!\nNão seguir as instruções de segurança pode resultar em risco de vida e/ou danos no equipamento.\n\nNOTA!\nPara os propósitos deste manual, pessoas qualificadas são aquelas treinadas de forma a estarem aptas para:\nInstalar, aterrar, energizar e operar a máquina de acordo com este manual e os procedimentos legais de segurança vigentes.\nUtilizar os equipamentos de proteção de acordo com as normas estabelecidas.\nPrestar serviços de primeiros socorros.\n\nNOTA!\nLeia completamente o manual do usuário antes de instalar ou operar a máquina."
  },
  "1.4": {
    "titulo": "Identificação e responsabilidades das partes envolvidas",
    "texto": "Fabricante: Nome do fabricante.\n\nProprietário: É qualquer pessoa física ou jurídica que tenha documentação legal de posse da máquina/equipamento e que utilize na sua linha de produção ou em terceiros. Responsável pela segurança e saúde dos operadores e manutentores durante o uso da máquina/equipamento em seu estabelecimento e corresponsável em estabelecimento e funcionários de terceiros.\n\nCliente: Responsável pela máquina/equipamento.\n\nCapacitados autorizados: Operadores que realizam trabalhos com esta máquina treinados por profissional qualificado sob a supervisão de um habilitado (registro no CREA) ou por um profissional habilitado conforme definição.\n\nHabilitado: Profissional qualificado e com registro no conselho de classe.\n\nQualificado: Profissional com experiência comprovada no tema e que trabalhe sob a supervisão de um profissional habilitado.\n\nManutenção: Profissional da área de manutenção capacitado, qualificado e autorizado que trabalhe sob a supervisão de um profissional habilitado.\n\nAbaixo estão representadas as limitações de responsabilidade de cada parte envolvida."
  },
  "1.5": {
    "titulo": "Equipamentos de proteção individual",
    "texto": "Os equipamentos de proteção individual (EPI) devem possuir as certificações e atender as normas vigentes, devem ser utilizados de maneira correta, reduzindo ao mínimo o risco à saúde. Fica sob responsabilidade do cliente o fornecimento dos EPIs aos seus colaboradores."
  },
  "1.6": {
    "titulo": "Intervenção no equipamento",
    "texto": "Ao realizar qualquer tipo de intervenção na máquina, deve-se travar a chave seccionadora com a utilização de um cadeado e plaqueta de identificação de quem está realizando a intervenção.\n\nNOTA!\nSeguir os passos da NR-10.5 a respeito de segurança em instalações elétricas desenergizadas."
  },
  "1.7": {
    "titulo": "Funções de segurança",
    "texto": "A máquina possui funções de segurança, assim como representações esquemáticas de segurança. Esta informação está localizada no esquema elétrico em anexo."
  },
  "1.8": {
    "titulo": "Riscos residuais",
    "texto": "Esta máquina foi sujeita a avaliação de risco. Conforme avaliação, na medida do possível os riscos foram eliminados e, por definições de projetos onde tecnicamente não foi possível eliminar o risco, foram reduzidos através de dispositivos de segurança e recomendações para procedimentos seguros."
  },
  "1.9": {
    "titulo": "Indicação de segurança",
    "texto": "Os dispositivos de segurança instalados são testados na entrega da máquina e estão em conformidade com as normas de segurança vigentes.\n\nOs itens de segurança deverão ser testados de acordo com os intervalos de manutenção determinados.\n\nQualquer alteração e/ou integração de dispositivos ao comando da máquina, remoção dos equipamentos de segurança ou outra modificação que coloque o operador e a máquina em situação de risco são de inteira responsabilidade do cliente.\n\nAlterações que possam afetar a segurança do operador devem ser precedidas de nova análise de risco, feito por um engenheiro e emissão de nova ART. A declaração da conformidade expedida pelo fabricante será invalida.\n\nUtilizar o calço de retenção mecânica, que faz parte da máquina, para qualquer situação de setup e manutenção.\n\nCertifique-se de que a máquina e equipamentos auxiliares estejam devidamente aterrados.\n\nSenhas que permitem o acesso a ajustes protegidos, devem ser mantidas em sigilo absoluto. Somente pessoas que possuam a permissão para modificar tais parâmetros e que possuam treinamento para isto devem ter acesso as configurações. As operações normais da máquina não requerem senha. Lembrando que ajustes errados podem causar falhas que põem pessoas em risco, além de poder causar danos materiais.\n\nPara segurança do operador, uma vez detectada qualquer anormalidade elétrica, mecânica, pneumática ou hidráulica, a operação da máquina deverá ser interrompida até que a mesma seja efetivamente reparada pelos responsáveis pela manutenção.\n\nATENÇÃO!\nQualquer modificação e/ou eliminação de sistemas de segurança do equipamento será de inteira responsabilidade do cliente.\n\nATENÇÃO!\nNunca retirar grades ou outras barreiras físicas de proteção, se for necessário deve-se envolver a equipe responsável pela manutenção e equipe responsável pela segurança para que medidas adicionais de segurança sejam tomadas."
  },
  "1.10": {
    "titulo": "Procedimentos em caso de emergência",
    "texto": "Em caso de emergência com a máquina, alguns procedimentos devem ser tomados para evitar riscos aos operadores. Deve-se seguir os procedimentos e normas internas da empresa. Abaixo estão listadas recomendações como boas práticas:\n\n- Em qualquer condição de acidente, acione o sistema de emergência da máquina.\n\n- Não fique perto de zonas de perigo/risco.\n\n- Informe imediatamente os setores responsáveis manutenção, chefe imediato e brigadista.\n\n- Siga plano de atendimento emergência da empresa\n\n- Em caso de danos a máquina e/ou dispositivos de segurança, comunique o setor de manutenção para a reposição de peças.\n\n- Informe segurança do trabalho para auxiliar na investigação da causa real, tomando as providencias necessárias para evitar a reincidência."
  },
  "1.11": {
    "titulo": "Componentes de segurança",
    "texto": "Componentes de segurança, tem a finalidade de identificar os equipamentos de segurança presentes na máquina e seu funcionamento. Abaixo uma lista com os componentes de segurança, tem a finalidade de identificar os equipamentos de segurança presentes na máquina e seu funcionamento."
  },
  "1.13": {
    "titulo": "Limitações técnicas para o uso seguro do equipamento",
    "texto": "Com o intuito de garantir o adequado funcionamento do equipamento, em termos de segurança e operacionalidade, deve-se:\n\n• Prestar as manutenções preventivas e corretivas nos dispositivos de proteção, a fim de conservá-los, conforme orientações do(s) fabricante(s) dos dispositivos;\n• Assegurar perfeito estado de conservação das medidas protetivas adotadas;\n• Manter portas de painéis elétricos e de locais de manutenção trancadas com cadeado e/ou chave, permitindo apenas o acesso de pessoas autorizadas;\n• Garantir o suprimento das fontes de energias externas (energia elétrica, pneumática etc.) dentro dos valores nominais de operação da máquina;\n• Observar as recomendações de operação e manutenção apontadas neste manual e no manual do fabricante do equipamento."
  },
  "1.14": {
    "titulo": "Medidas de proteção e redução de riscos",
    "texto": "A presente seção do manual tem o objetivo de apresentar as medidas de proteção adotadas na máquina,\n\nObservando as orientações do item 1.12 do manual."
  },
  "1.14.1": {
    "titulo": "Instalação de botoeiras de emergência",
    "texto": "Botões de emergência foram instalados em pontos estratégicos para interromper o ciclo da máquina em caso de risco. Devem estar interligados e monitorados por relé de segurança, conforme NR-12. É exigido monitoramento de dois canais com contatos NF duplos."
  },
  "1.15": {
    "titulo": "Seccionadora",
    "texto": "As seccionadoras são responsáveis por permitir o seccionamento de circuitos, permitindo a utilização de cadeado e plaqueta de identificação de quem está realizando a intervenção no equipamento, evitando que a máquina seja acidentalmente energizada durante a manutenção."
  },
  "2.1": {
    "titulo": "Sobre o manual",
    "texto": "O objetivo principal deste manual é orientar os procedimentos de energização, preparação, operação e manutenção do equipamento, a fim de se obter um melhor aproveitamento do mesmo.\n\nEste manual pode ser atualizado e/ou modificado sem aviso prévio."
  },
  "2.4": {
    "titulo": "Etiqueta de identificação",
    "texto": "Toda máquina é identificada com uma etiqueta (plaqueta), conforme a que está abaixo. Esta etiqueta permite identificar qual é o tipo da máquina, entre outros dados:\n\n• Tipo da máquina;\n• Número de série da máquina;\n• Modelo da máquina;\n• Data de fabricação;\n• Número do documento do projeto elétrico;\n• Peso da máquina;\n• Capacidade da máquina;\n• Dados de alimentação da máquina.\n\nTambém temos a etiqueta de identificação elétrica, que fica fixada na parte interna da porta do painel principal da máquina:\n\nTambém temos a etiqueta de identificação elétrica, que fica fixada na parte interna da porta do painel de controle de segurança da máquina:\n\nVerifique se os dados das etiquetas de identificação são os mesmos que os que constam na capa deste manual e da capa do projeto elétrico. Esta verificação é necessária para assegurar que os documentos pertencem à máquina."
  },
  "3.1": {
    "titulo": "Obrigações do cliente",
    "texto": "Para o funcionamento correto da máquina e sua vida útil estendida e trabalho seguro na máquina, o cliente deve:\n\n- Usar a máquina somente para os fins destinados.\n\n- Seguir as instruções dadas neste manual.\n\n- Trabalhar sempre com segurança.\n\n- Manter sua equipe treinada.\n\n- Operar a máquina conforme recomendado.\n\n- Proceder com a limpeza conforme indicado.\n\n- Promover a manutenção.\n\n- Não alterar o equipamento."
  },
  "5.1": {
    "titulo": "Termos técnicos",
    "texto": "Alimentação Principal – O mesmo que energizar a máquina, fornecendo eletricidade para o equipamento.\n\nAlfanumérico – São imagens limitadas a letras e números, ou caracteres.\n\nInterface Homem-Máquina – Equipamento eletrônico dedicado a informar o usuário sobre aspectos da máquina, receber parâmetros (ou dados) para preparação e comandos para operação. Consiste em uma tela (alfanumérica ou gráfica) onde as informações são transmitidas. Pode ter também um teclado para entrada de caracteres e/ou navegação.\n\nLED – Diodos emissores de luz. São pequenos emissores de luz, usados para indicação de Estados em um circuito eletrônico. Transmissores\n\nProfibus – É uma rede de comunicação industrial dedicada a conectar diversos dispositivos eletrônicos como controladores lógicos, servo drives, inversores, IHM, entre outros.\n\nReset – Reinicie ou reinicie qualquer equipamento eletrônico.\n\nUnidade hidráulica – Conjunto de componentes mecânicos e elétricos configurados para utilizar o óleo sob pressão para realizar movimentos mecânicos."
  },
  "5.2": {
    "titulo": "Siglas e abreviações",
    "texto": "A: ampere.\n\nCPU: “Central Processing Unit”, unidade central de processamento.\n\ng: grama.\n\nGND: “Ground”, aterramento.\n\nh: hora.\n\nIHM – Interface Homem-Máquina.\n\nPLC – Controlador Lógico Programável\n\nI/Os: “Inputs/Outputs”, entradas/saídas.\n\nkg: quilograma = 103 gramas.\n\nLED: “Light Emitting Diode”, diodo emissor de luz.\n\nmA: miliampere = 10-3 ampère.\n\nmin: minuto.\n\nms: milissegundo = 10-3 segundo.\n\nm/s: metro por segundo.\n\nPE: “Protective Earth”, terra de proteção.\n\nRTC: “Real-time Clock”, relógio de tempo real.\n\ns: segundos.\n\nUSB: \"Universal Serial Bus\" - interface de comunicação serial concebido para funcionar de\n\nacordo com o conceito \"Plug and Play\".\nV: volts.\n\nWPS: software de programação do PLC200, PLC201 e PLC300"
  }
};

/** Lista documental de referências normativas do manual-base. Não verifica vigência. */
export const NORMAS_PADRAO: Array<{ id: string; codigo: string; descricao: string }> = [
  {
    "id": "norma-1",
    "codigo": "ABNT NBR 16746:2019",
    "descricao": "Segurança de máquinas - Manual de instruções - Princípios gerais de elaboração"
  },
  {
    "id": "norma-2",
    "codigo": "ABNT NBR 5410:2004",
    "descricao": "Instalações elétricas de baixa tensão"
  },
  {
    "id": "norma-3",
    "codigo": "ABNT NBR ISO 13850:2021",
    "descricao": "Segurança de máquinas - Função de parada de emergência - Princípios para projeto"
  },
  {
    "id": "norma-4",
    "codigo": "ABNT NBR 14153:2022",
    "descricao": "Segurança de máquinas - Partes de sistemas de comando relacionados à segurança – Princípios gerais para projeto"
  },
  {
    "id": "norma-5",
    "codigo": "ABNT NBR ISO 13849-1:2019",
    "descricao": "Segurança de máquinas - Partes de sistemas de comando relacionadas à segurança  Parte 1: Princípios gerais de projeto"
  },
  {
    "id": "norma-6",
    "codigo": "ABNT NBR ISO 13849-2:2019",
    "descricao": "Segurança de máquinas - Partes de sistemas de comando relacionadas à segurança  Parte 2: Validação"
  },
  {
    "id": "norma-7",
    "codigo": "ABNT NBR ISO 13857:2021",
    "descricao": "Segurança de Máquinas - Distâncias de segurança para impedir o acesso a zonas de perigo pelos membros superiores e inferiores"
  },
  {
    "id": "norma-8",
    "codigo": "ABNT NBR ISO 12100:2013",
    "descricao": "Segurança de máquinas - Princípios gerais de projeto - Apreciação e redução de riscos"
  },
  {
    "id": "norma-9",
    "codigo": "ABNT NBR NM-ISO 13854:2003",
    "descricao": "Segurança de máquinas - Folgas mínimas para evitar esmagamento de partes do corpo humano"
  },
  {
    "id": "norma-10",
    "codigo": "ABNT NBR ISO 14118:2022",
    "descricao": "Segurança de máquinas — Prevenção de partida inesperada"
  },
  {
    "id": "norma-11",
    "codigo": "ABNT NBR IEC 60204-1:2020",
    "descricao": "Segurança de máquinas - Equipamentos elétricos de máquinas  Parte 1: Requisitos gerais"
  },
  {
    "id": "norma-12",
    "codigo": "ABNT NBR IEC0 61439-1:2016",
    "descricao": "Conjunto de manobra e comando de baixa tensão  Parte 1: Regras gerais"
  },
  {
    "id": "norma-13",
    "codigo": "ABNT NBR ISO 13849 1",
    "descricao": "Prensas pneumática - estabelece os requisitos para a segurança de partes de sistemas de controle de máquinas, definindo diretrizes para o projeto e integração dessas peças."
  },
  {
    "id": "norma-14",
    "codigo": "ABNT NBR ISO 14119:2021",
    "descricao": "Segurança de máquinas - Dispositivos de intertravamento associados às proteções - Princípios de projeto e seleção"
  },
  {
    "id": "norma-15",
    "codigo": "NR-12",
    "descricao": "Segurança no trabalho em máquinas e equipamentos"
  },
  {
    "id": "norma-16",
    "codigo": "NR-10",
    "descricao": "Segurança em instalações e serviços em eletricidade"
  }
];

/** Matriz transcrita dos símbolos da tabela da seção 1.4. */
export const RESPONSABILIDADES_PADRAO = [
  {
    "parte": "Fabricante",
    "situacoes": [
      "habilitado",
      "responsavel",
      "responsavel",
      "responsavel",
      "responsavel",
      "habilitado"
    ]
  },
  {
    "parte": "Proprietário",
    "situacoes": [
      "responsavel",
      "responsavel",
      "responsavel",
      "responsavel",
      "responsavel",
      "responsavel"
    ]
  },
  {
    "parte": "Cliente",
    "situacoes": [
      "responsavel",
      "responsavel",
      "responsavel",
      "responsavel",
      "responsavel",
      "responsavel"
    ]
  },
  {
    "parte": "Capacitado autorizado",
    "situacoes": [
      "nao-habilitado",
      "habilitado",
      "habilitado",
      "habilitado",
      "nao-habilitado",
      "nao-habilitado"
    ]
  },
  {
    "parte": "Habilitado",
    "situacoes": [
      "responsavel",
      "responsavel",
      "responsavel",
      "responsavel",
      "responsavel",
      "responsavel"
    ]
  },
  {
    "parte": "Qualificado",
    "situacoes": [
      "responsavel",
      "habilitado",
      "habilitado",
      "habilitado",
      "responsavel",
      "responsavel"
    ]
  },
  {
    "parte": "Manutenção",
    "situacoes": [
      "habilitado",
      "nao-habilitado",
      "habilitado",
      "habilitado",
      "habilitado",
      "habilitado"
    ]
  }
] as const;

export const COLUNAS_RESPONSABILIDADES = ["Montagem", "Operação", "Limpeza", "Diagnóstico", "Manutenção", "Alteração/Desmontagem"] as const;
