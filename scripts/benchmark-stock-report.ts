import "dotenv/config";
import { performance } from "node:perf_hooks";

// A medição executa apenas a consulta do relatório, sem criar dados.
const year = Number(process.argv[2] ?? new Date().getFullYear());
if (!Number.isInteger(year) || year < 1900 || year > 9998) {
  console.error("Informe um ano entre 1900 e 9998.");
  process.exit(1);
}
try {
  const { prisma } = await import("../src/db/prisma.js");
  try {
    const { monthlyStock } = await import("../src/services/stock-report.service.js");
    for (let attempt = 1; attempt <= 5; attempt++) {
      const start = performance.now();
      await monthlyStock(year);
      console.log(`Consulta ${attempt}: ${Math.round(performance.now() - start)} ms`);
    }
  } finally {
    await prisma.$disconnect();
  }
} catch {
  console.error("Não foi possível medir a consulta. Confira a configuração e a conexão do ambiente.");
  process.exitCode = 1;
}
