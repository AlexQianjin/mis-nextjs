import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { hashPassword } from 'better-auth/crypto';

const adapter = new PrismaPg({
  connectionString:
    process.env.POSTGRES_PRISMA_URL ??
    process.env.POSTGRES_URL ??
    'postgresql://user:password@localhost:5432/mis',
});
const prisma = new PrismaClient({ adapter });
async function main() {
  const password = process.env.SEED_USER_PASSWORD;
  if (password !== undefined && (password.length < 8 || password.length > 64)) {
    throw new Error('SEED_USER_PASSWORD must be between 8 and 64 characters.');
  }
  const alice = await prisma.user.upsert({
    where: { email: 'alice@prisma.io' },
    update: {},
    create: {
      email: 'alice@prisma.io',
      name: 'Alice',
      samples: {
        create: [
          {
            name: 'Sample 1',
            description: 'from human 1'
          },
          {
            name: 'Sample 2',
            description: 'from human 2'
          }
        ]
      }
    }
  });
  const bob = await prisma.user.upsert({
    where: { email: 'bob@prisma.io' },
    update: {},
    create: {
      email: 'bob@prisma.io',
      name: 'Bob',
      samples: {
        create: [
          {
            name: 'Sample 3',
            description: 'from human 3'
          },
          {
            name: 'Sample 4',
            description: 'from human 4'
          }
        ]
      }
    }
  });
  if (password !== undefined) {
    const hash = await hashPassword(password);
    await prisma.account.upsert({
      where: { providerId_accountId: { providerId: 'credential', accountId: bob.id } },
      update: {},
      create: { userId: bob.id, providerId: 'credential', accountId: bob.id, password: hash }
    });
  }
  console.log({ alice, bob });
}
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
