import "dotenv/config";
import { config as loadEnv } from "dotenv";
import { defineConfig } from "prisma/config";

loadEnv({ path: "../.env", override: false, quiet: true });

const isGenerateCommand = process.argv.includes("generate");
const databaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!databaseUrl && !isGenerateCommand) {
  throw new Error("DIRECT_URL or DATABASE_URL is required for Prisma database commands.");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: databaseUrl ?? "postgresql://slideforge:slideforge@localhost:5432/slideforge",
  },
});
