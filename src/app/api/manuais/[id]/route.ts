import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { guardarImagens, recuperarImagens, limparImagensNaoUsadas, apagarPastaManual } from "@/lib/persistencia-midia";
import { mensagemSegura, prepararEntrada, resumoManual } from "@/lib/manual-api";
import type { Prisma } from "@/generated/prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Contexto = { params: Promise<{ id: string }> };
const idValido = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

// READ — Busca um manual específico pelo ID e recupera suas imagens
export async function GET(_request: Request, ctx: Contexto) {
  const { id } = await ctx.params;
  if (!idValido(id)) return NextResponse.json({ erro: "ID inválido" }, { status: 400 });
  try {
    const manual = await prisma.manual.findUnique({ where: { id } });
    if (!manual) return NextResponse.json({ erro: "Manual não encontrado" }, { status: 404 });
    const rascunho = await recuperarImagens(id, manual.conteudo);
    return NextResponse.json({ manual: { id: manual.id, atualizadoEm: manual.atualizadoEm, rascunho } });
  } catch (e) { return NextResponse.json({ erro: mensagemSegura(e) }, { status: 500 }); }
}

// UPDATE — Atualiza os dados e as imagens de um manual existente
export async function PUT(request: Request, ctx: Contexto) {
  const { id } = await ctx.params;
  if (!idValido(id)) return NextResponse.json({ erro: "ID inválido" }, { status: 400 });
  try {
    const existente = await prisma.manual.findUnique({ where: { id }, select: { id: true } });
    if (!existente) return NextResponse.json({ erro: "Manual não encontrado" }, { status: 404 });
    if (Number(request.headers.get("content-length") || 0) > 250 * 1024 * 1024) {
      return NextResponse.json({ erro: "Rascunho acima de 250 MB; importe menos anexos neste momento." }, { status: 413 });
    }
    const rascunho = prepararEntrada((await request.json()).rascunho);
    const conteudo = await guardarImagens(id, rascunho);
    const manual = await prisma.manual.update({
      where: { id }, data: { ...resumoManual(rascunho), conteudo: conteudo as Prisma.InputJsonValue },
      select: { id: true, atualizadoEm: true },
    });
    await limparImagensNaoUsadas(id, conteudo).catch(() => {});
    return NextResponse.json({ manual });
  } catch (e) { return NextResponse.json({ erro: mensagemSegura(e) }, { status: 500 }); }
}

// DELETE — Exclui o manual do PostgreSQL e apaga sua pasta de imagens
export async function DELETE(_request: Request, ctx: Contexto) {
  const { id } = await ctx.params;
  if (!idValido(id)) return NextResponse.json({ erro: "ID inválido" }, { status: 400 });
  try {
    const manual = await prisma.manual.findUnique({ where: { id }, select: { id: true } });
    if (!manual) return NextResponse.json({ erro: "Manual não encontrado" }, { status: 404 });
    await prisma.manual.delete({ where: { id } });
    await apagarPastaManual(id).catch(e => console.error("Arquivos órfãos", e));
    return NextResponse.json({ sucesso: true });
  } catch (e) { return NextResponse.json({ erro: mensagemSegura(e) }, { status: 500 }); }
}
