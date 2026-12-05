import { CAPITULOS, COMPONENTES_SEGURANCA, type Rascunho } from "./modelo";

export type EstadoEtapa = "pendente" | "andamento" | "concluido" | "padrao" | "nao-aplica";
export type ProgressoEtapa = { estado: EstadoEtapa; detalhe: string };
const tem = (v: unknown) => typeof v === "string" && v.trim().length > 0;
const avaliarCampos = (preenchidos: number, total: number, detalhe: string): ProgressoEtapa => ({
  estado: preenchidos === total ? "concluido" : preenchidos > 0 ? "andamento" : "pendente",
  detalhe: preenchidos === total ? "Campos essenciais preenchidos" : `${detalhe} (${preenchidos}/${total})`,
});
const listaCompleta = (itens: { titulo:string; descricao:string; foto?:unknown }[], fotoObrigatoria = true) =>
  itens.length > 0 && itens.every(i=>tem(i.titulo) && tem(i.descricao) && (!fotoObrigatoria || Boolean(i.foto)));

/** Indicadores de preenchimento; o salvamento de rascunhos continua permitido. */
export function progressoFormulario(r: Rascunho, n: number): ProgressoEtapa {
  switch(n) {
    case 0: return avaliarCampos([r.identificacao.nome, r.identificacao.patrimonio].filter(tem).length, 2, "Nome e patrimônio");
    case 1: {
      // Os textos padronizados não concluem o capítulo de segurança sozinhos.
      // Fotos de adesivos, sinalizadoras e fluxograma continuam opcionais.
      const selecionouComponentes = r.componentes.some(id => COMPONENTES_SEGURANCA.some(item => item.id === id));
      const fotoIntervencao = Boolean(r.fotoIntervencao);
      const fotografouBotoeiras = r.fotosEmergencia.length > 0;
      const preenchidos = [selecionouComponentes, fotoIntervencao, fotografouBotoeiras].filter(Boolean).length;
      return avaliarCampos(preenchidos, 3, "Componentes de segurança, foto da intervenção e botoeiras instaladas");
    }
    case 2: return avaliarCampos([r.dadosTecnicos.tipoMaquina, r.dadosTecnicos.aplicacao, r.dadosTecnicos.tensaoAlimentacao, ...(r.incluirOutroFabricante ? [r.dadosOutroFabricante.nome] : [])].filter(tem).length,
      r.incluirOutroFabricante ? 4 : 3, "Tipo, aplicação e alimentação da máquina");
    case 3: case 4: case 5: case 6: case 10: case 13: case 14:
      return {estado:"padrao", detalhe:"Conteúdo padronizado disponível, editável se necessário"};
    case 7: return avaliarCampos([r.fotoChaveLigada,r.fotoChaveDesligada].filter(Boolean).length, 2, "Fotos ON/OFF da chave geral");
    case 8: return avaliarCampos([r.imagemGeral, r.pontos.length > 0 && r.pontos.every(p=>tem(p.titulo)&&tem(p.descricao)&&Boolean(p.foto))].filter(Boolean).length, 2, "Imagem geral e pontos identificados");
    case 9: {
      const total = r.interfaceOperacaoSelecionados.length + r.componentesInterfacePersonalizados.length + Number(r.possuiTorreLuminosa) + Number(r.possuiIhm);
      if (!total) return {estado:"pendente", detalhe:"Selecione as interfaces existentes, se aplicável"};
      if (r.possuiIhm && !r.fotoIhm) return {estado:"andamento", detalhe:"Falta a foto da IHM"};
      if (r.componentesInterfacePersonalizados.some(i=>!tem(i.titulo)||!tem(i.descricao)||!i.foto)) return {estado:"andamento", detalhe:"Complete os componentes personalizados"};
      return {estado:"concluido", detalhe:"Interfaces selecionadas"};
    }
    case 11:
      if (!r.possuiIhm) return {estado:"nao-aplica", detalhe:"Sem IHM — capítulo permanece no Word"};
      return {estado:listaCompleta(r.telasUsuario) ? "concluido" : r.telasUsuario.length ? "andamento":"pendente",
        detalhe:"Telas da IHM: título, descrição e fotografia"};
    case 12: {
      const listas = [...r.etapasOperacao, ...r.subtopicosModoManual, ...r.subtopicosModoAutomatico, ...r.subtopicosCiclo];
      if (!listas.length && !r.fotoResetAlarmes && !r.etapasCiclo.length) return {estado:"pendente", detalhe:"Cadastre os procedimentos de operação"};
      const incompleto = listas.some(i=>!tem(i.titulo)||!tem(i.descricao)||!i.foto && r.etapasOperacao.some(e=>e.id===i.id)) || r.etapasCiclo.some(i=>!tem(i.titulo)||!tem(i.descricao));
      return {estado:incompleto?"andamento":"concluido", detalhe:incompleto?"Existem procedimentos incompletos":"Procedimentos cadastrados"};
    }
    case 15: {
      const lista = [...r.problemasFrequentes,...r.problemasPerigosos];
      return {estado:!lista.length?"pendente":lista.every(i=>tem(i.problema)&&tem(i.causa))?"concluido":"andamento", detalhe:"Tabelas de problemas e causas"};
    }
    case 16: {
      const texto = tem(r.manutencaoDescricao);
      const pdf = Boolean(r.manutencaoPdf?.paginas.length);
      const completo = r.manutencaoModo === "ambos" ? texto&&pdf : r.manutencaoModo === "texto" ? texto : pdf;
      return {estado:completo?"concluido":texto||pdf?"andamento":"pendente", detalhe:"Descrição e/ou PDF da manutenção"};
    }
    case 17: {
      if (!r.anexos.length) return {estado:"nao-aplica", detalhe:"Sem anexos — capítulo opcional"};
      const completos = r.anexos.every(a=>tem(a.referencia) && tem(a.titulo || a.tipo) && Boolean(a.pdf?.paginas.length));
      return {estado:completos?"concluido":"andamento", detalhe:"Identificação e PDF de cada anexo"};
    }
    default: return {estado:"pendente", detalhe:"Verifique os dados desta seção"};
  }
}


export type PendenciaManual = { pagina: number; titulo: string; detalhes: string[] };
const falta = (valor: unknown, rotulo: string, itens: string[]) => {
  if (!tem(valor)) itens.push(rotulo);
};

/**
 * Lista as seções que impedem a exportação do Word.
 * Usa as mesmas regras dos indicadores de progresso, evitando que o sistema
 * exiba "100%" e bloqueie a exportação, ou vice-versa.
 * Seções padronizadas e as marcadas como não aplicáveis não bloqueiam.
 */
export function pendenciasParaGerarWord(r: Rascunho): PendenciaManual[] {
  const pendencias: PendenciaManual[] = [];
  for (let pagina = 0; pagina <= CAPITULOS.length; pagina++) {
    const etapa = progressoFormulario(r, pagina);
    if (etapa.estado !== "pendente" && etapa.estado !== "andamento") continue;

    const detalhes: string[] = [];
    switch (pagina) {
      case 0:
        falta(r.identificacao.nome, "Nome técnico da máquina", detalhes);
        falta(r.identificacao.patrimonio, "Patrimônio da máquina", detalhes);
        break;
      case 1:
        if (!r.componentes.some(id => COMPONENTES_SEGURANCA.some(item => item.id === id)))
          detalhes.push("Selecione os componentes de segurança instalados");
        if (!r.fotoIntervencao) detalhes.push("Fotografia da intervenção");
        if (!r.fotosEmergencia.length) detalhes.push("Fotografias das botoeiras de emergência");
        break;
      case 2:
        falta(r.dadosTecnicos.tipoMaquina, "Tipo de máquina", detalhes);
        falta(r.dadosTecnicos.aplicacao, "Aplicação da máquina", detalhes);
        falta(r.dadosTecnicos.tensaoAlimentacao, "Tensão de alimentação", detalhes);
        if (r.incluirOutroFabricante) falta(r.dadosOutroFabricante.nome, "Nome do outro fabricante", detalhes);
        break;
      case 7:
        if (!r.fotoChaveLigada) detalhes.push("Foto da chave geral ligada (ON)");
        if (!r.fotoChaveDesligada) detalhes.push("Foto da chave geral desligada (OFF)");
        break;
      case 8:
        if (!r.imagemGeral) detalhes.push("Imagem geral da máquina");
        if (!r.pontos.length) detalhes.push("Cadastre ao menos um ponto identificado");
        else if (r.pontos.some(p => !tem(p.titulo) || !tem(p.descricao) || !p.foto))
          detalhes.push("Complete o título, a descrição e a foto de cada ponto");
        break;
      case 9: {
        const total = r.interfaceOperacaoSelecionados.length + r.componentesInterfacePersonalizados.length +
          Number(r.possuiTorreLuminosa) + Number(r.possuiIhm);
        if (!total) detalhes.push("Selecione os elementos de interface existentes na máquina");
        if (r.possuiIhm && !r.fotoIhm) detalhes.push("Fotografia da IHM");
        if (r.componentesInterfacePersonalizados.some(i => !tem(i.titulo) || !tem(i.descricao) || !i.foto))
          detalhes.push("Complete os componentes de interface personalizados");
        break;
      }
      case 11:
        if (!r.telasUsuario.length) detalhes.push("Cadastre as telas da IHM");
        else if (!listaCompleta(r.telasUsuario))
          detalhes.push("Complete o título, a descrição e a foto de cada tela da IHM");
        break;
      case 12: {
        const listas = [...r.etapasOperacao, ...r.subtopicosModoManual, ...r.subtopicosModoAutomatico, ...r.subtopicosCiclo];
        if (!listas.length && !r.fotoResetAlarmes && !r.etapasCiclo.length)
          detalhes.push("Cadastre os procedimentos de operação");
        else {
          if (listas.some(i => !tem(i.titulo) || !tem(i.descricao)))
            detalhes.push("Complete os títulos e as descrições dos procedimentos");
          if (r.etapasOperacao.some(e => !e.foto))
            detalhes.push("Inclua as fotos das etapas de operação");
          if (r.etapasCiclo.some(e => !tem(e.titulo) || !tem(e.descricao)))
            detalhes.push("Complete as etapas do ciclo automático");
        }
        break;
      }
      case 15: {
        const itens = [...r.problemasFrequentes, ...r.problemasPerigosos];
        if (!itens.length) detalhes.push("Cadastre pelo menos um problema e sua causa");
        else if (itens.some(i => !tem(i.problema) || !tem(i.causa)))
          detalhes.push("Complete a descrição dos problemas e suas causas");
        break;
      }
      case 16:
        if ((r.manutencaoModo === "texto" || r.manutencaoModo === "ambos") && !tem(r.manutencaoDescricao))
          detalhes.push("Descrição dos procedimentos de manutenção");
        if ((r.manutencaoModo === "pdf" || r.manutencaoModo === "ambos") && !r.manutencaoPdf?.paginas.length)
          detalhes.push("PDF de manutenção");
        break;
      case 17:
        if (r.anexos.some(a => !tem(a.referencia) || !tem(a.titulo || a.tipo) || !a.pdf?.paginas.length))
          detalhes.push("Complete a referência, a identificação e o PDF de cada anexo");
        break;
    }
    pendencias.push({
      pagina,
      titulo: pagina === 0 ? "Identificação da máquina" : `${pagina}. ${CAPITULOS[pagina - 1]}`,
      detalhes: detalhes.length ? detalhes : [etapa.detalhe],
    });
  }
  return pendencias;
}
