import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from '$env/dynamic/private';

let _prisma: PrismaClient | null = null;

export function getPrisma(): PrismaClient {
  if (_prisma) return _prisma;

  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
  _prisma = new PrismaClient({ adapter });
  return _prisma;
}

// Atalho para uso direto: const { usuario } = await prisma.usuario.findUnique(...)
export const prisma = new Proxy({} as PrismaClient, {
  get(_, prop) {
    return (getPrisma() as any)[prop];
  }
});
