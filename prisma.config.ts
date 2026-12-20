import "dotenv/config";
import { defineConfig } from "prisma/config";
import { env } from "./src/config/env";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  ...(env.DATABASE_URL ? { datasource: { url: env.DATABASE_URL } } : {}),
});
