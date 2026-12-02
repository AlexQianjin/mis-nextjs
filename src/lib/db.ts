import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaAdapter } from '@auth/prisma-adapter';

const prismaClientSingleton = () => {
  const adapter = new PrismaPg({
    connectionString:
      process.env.POSTGRES_PRISMA_URL ??
      process.env.POSTGRES_URL ??
      'postgresql://user:password@localhost:5432/mis',
  });
  return new PrismaClient({ adapter });
};

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();
const prismaAdapter = PrismaAdapter(prisma);

export default prisma;
export { prismaAdapter };

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma;
