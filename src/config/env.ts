import dotenv from "dotenv";
import { z } from "zod";
import { trustProxySchema } from "./trust-proxy.js";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3333),
  TRUST_PROXY: trustProxySchema,
  DATABASE_URL: z.string().min(1),
  CORS_ORIGINS: z.string().transform((value) => value.split(",").map((origin) => origin.trim())),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().min(1),
});

export const env = envSchema.parse(process.env);
