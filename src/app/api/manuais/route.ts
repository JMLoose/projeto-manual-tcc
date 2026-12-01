import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { guardarImagens, limparImagensNaoUsadas } from "@/lib/persistencia-midia";
import { mensagemSegura, prepararEntrada, resumoManual } from "@/lib/manual-api";
import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// READ — Lista os manuais cadastrados no PostgreSQL
export async function GET() {
  try {
    const manuais = await prisma.manual.findMany({
      orderBy: { atualizadoEm: "desc" },
      select: { id: true, nome: true, patrimonio: true, modelo: true, codigo: true, criadoEm: true, atualizadoEm: true },
    });
    return NextResponse.json({ manuais });
  } catch (e) { return NextResponse.json({ erro: mensagemSegura(e) }, { status: 500 }); }
}

// CREATE — Recebe o rascunho do frontend e cria um manual no banco
export async function POST(request: Request) {
  try {
    if (Number(request.headers.get("content-length") || 0) > 250 * 1024 * 1024) {
      return NextResponse.json({ erro: "Rascunho acima de 250 MB; importe menos anexos neste momento." }, { status: 413 });
    }
    const rascunho = prepararEntrada((await request.json()).rascunho);
    const id = randomUUID();
    const conteudo = await guardarImagens(id, rascunho); /*salva as imagens na pasta storage*/
    const manual = await prisma.manual.create({
      data: { id, ...resumoManual(rascunho), conteudo: conteudo as Prisma.InputJsonValue },/*Prisma grava os dados no PostgreSQL */
      select: { id: true, atualizadoEm: true },
    });
    // Se sobrar algum arquivo de uma tentativa de salvar, a limpeza é segura após o commit.
    await limparImagensNaoUsadas(id, conteudo).catch(() => {});
    return NextResponse.json({ manual }, { status: 201 });
  } catch (e) { return NextResponse.json({ erro: mensagemSegura(e) }, { status: 500 }); }
}
