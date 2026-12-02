import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.POSTGRES_PRISMA_URL ?? "postgresql://user:password@localhost:5432/mis",
  },
  migrations: {
    path: "prisma/migrations",
  },
});
