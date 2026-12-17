import "dotenv/config";
import { z } from "zod";

const postgresUrl = z.string().refine((value) => {
  try {
    const url = new URL(value);
    return url.protocol === "postgres:" || url.protocol === "postgresql:";
  } catch {
    return false;
  }
}, "Deve ser uma URL PostgreSQL válida.");

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
  DATABASE_URL: postgresUrl,
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:5173,http://localhost:8081"),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  // Reporta apenas os nomes inválidos para não expor valores como URLs e credenciais.
  const invalidKeys = [...new Set(parsedEnv.error.issues.map((issue) => issue.path.join(".")))];
  throw new Error(`Variáveis de ambiente ausentes ou inválidas: ${invalidKeys.join(", ")}`);
}

export const env = {
  ...parsedEnv.data,
  CORS_ORIGINS: parsedEnv.data.CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
