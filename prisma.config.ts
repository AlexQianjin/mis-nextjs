import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.POSTGRES_PRISMA_URL ?? process.env.POSTGRES_URL ?? "postgresql://user:password@localhost:5432/mis",
  },
  migrations: {
    path: "prisma/migrations",
    seed: 'node ./node_modules/ts-node/dist/bin.js --compiler-options {"module":"NodeNext","moduleResolution":"NodeNext"} prisma/seed.ts',
  },
});
