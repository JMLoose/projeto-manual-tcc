import { COMPONENTES_SEGURANCA, type Rascunho } from "./modelo";

export type EstadoEtapa = "pendente" | "andamento" | "concluido" | "padrao" | "nao-aplica";
export type ProgressoEtapa = { estado: EstadoEtapa; detalhe: string };
const tem = (v: unknown) => typeof v === "string" && v.trim().length > 0;
const avaliarCampos = (preenchidos: number, total: number, detalhe: string): ProgressoEtapa => ({
  estado: preenchidos === total ? "concluido" : preenchidos > 0 ? "andamento" : "pendente",
  detalhe: preenchidos === total ? "Campos essenciais preenchidos" : `${detalhe} (${preenchidos}/${total})`,
});
const listaCompleta = (itens: { titulo:string; descricao:string; foto?:unknown }[], fotoObrigatoria = true) =>
  itens.length > 0 && itens.every(i=>tem(i.titulo) && tem(i.descricao) && (!fotoObrigatoria || Boolean(i.foto)));

/** Indicadores de orientação do formulário; não impedem o salvamento de rascunhos ou a geração do Word. */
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
      if (!r.anexos.length) return {estado:"pendente", detalhe:"Adicione os anexos, se houver"};
      const completos = r.anexos.every(a=>tem(a.referencia) && tem(a.titulo || a.tipo) && Boolean(a.pdf?.paginas.length));
      return {estado:completos?"concluido":"andamento", detalhe:"Identificação e PDF de cada anexo"};
    }
    default: return {estado:"pendente", detalhe:"Verifique os dados desta seção"};
  }
}
