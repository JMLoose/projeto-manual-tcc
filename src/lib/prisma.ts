/*	Configura o Prisma Client para acessar o PostgreSQL */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL não configurada. Crie o arquivo .env na raiz do projeto.");

const escopoGlobal = globalThis as unknown as { prismaManual?: PrismaClient };
export const prisma = escopoGlobal.prismaManual ?? new PrismaClient({
  adapter: new PrismaPg({ connectionString: url }),
});
if (process.env.NODE_ENV !== "production") escopoGlobal.prismaManual = prisma;
