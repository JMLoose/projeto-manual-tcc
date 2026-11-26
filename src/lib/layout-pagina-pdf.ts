/**
 * Cálculo puro do tamanho da página de PDF dentro de uma seção Word A4.
 * Nenhum arquivo é convertido aqui: o PDF já foi rasterizado por pdf-para-imagens.ts.
 * Dimensões do papel em twips; ImageRun trabalha com px CSS (15 twips = 1 px).
 */
export function layoutPaginaPdfA4(largura: number, altura: number) {
  const w = Math.max(1, largura);
  const h = Math.max(1, altura);
  const horizontal = w > h;
  const orientacao = horizontal ? "horizontal" : "vertical";
  const papelLargura = horizontal ? 16838 : 11906;
  const papelAltura = horizontal ? 11906 : 16838;
  // Aproximadamente 5,3 mm: margem adequada também para impressão convencional.
  const margem = 300;
  const limiteLargura = (papelLargura - 2 * margem) / 15 - 8;
  const limiteAltura = (papelAltura - 2 * margem) / 15 - 24;
  const escala = Math.min(limiteLargura / w, limiteAltura / h);
  return {
    orientacao,
    papelLargura,
    papelAltura,
    margem,
    imagemLargura: Math.max(1, Math.floor(w * escala)),
    imagemAltura: Math.max(1, Math.floor(h * escala)),
  } as const;
}
