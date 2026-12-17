import { prisma } from "../db/prisma.js";
import { HttpError } from "../utils/http-error.js";

export async function getHealth() {
  try {
    // Consulta somente leitura para confirmar que o banco responde antes de declarar a API pronta.
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    throw new HttpError(503, "DATABASE_UNAVAILABLE", "Banco de dados indisponível.");
  }

  return {
    status: "ok",
    service: "tcc-backend",
    database: "connected",
    timestamp: new Date().toISOString(),
  };
}
