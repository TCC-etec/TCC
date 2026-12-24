import "dotenv/config";
import { prisma } from "../src/db/prisma.js";
import bcrypt from "bcrypt";

async function main() {
  // O seed de teste exige ativação e senha fornecidas fora do Git.
  if (process.env.ENABLE_TEST_SEED !== "1" || !process.env.TEST_SEED_PASSWORD || process.env.TEST_SEED_PASSWORD.length < 12)
    throw new Error("Configure ENABLE_TEST_SEED=1 e TEST_SEED_PASSWORD com pelo menos 12 caracteres em desenvolvimento.");
  const admin = await prisma.user.findUnique({ where: { email: "admin.teste@email.com" } });
  const conference = await prisma.conference.findUnique({ where: { name: "Conferência de Teste" } });
  if (!admin || !conference) throw new Error("Prepare o administrador e a conferência de teste.");
  const passwordHash = await bcrypt.hash(process.env.TEST_SEED_PASSWORD, 12);
  await prisma.$transaction(async tx => {
    const existing = await tx.user.findUnique({ where: { email: "membro.teste@example.invalid" } });
    // Não reativar ou alterar privilégios de uma conta existente.
    if (existing) return;
    const member = await tx.member.upsert({
      where: { cpf: "12345678909" }, update: {},
      create: { fullName: "Membro Fictício", cpf: "12345678909", email: "membro.teste@example.invalid",
        phone: "000000000", address: "Rua de Teste", dateOfBirth: new Date("1995-08-15"),
        conferenceId: conference.id, createdByUserId: admin.id },
    });
    await tx.user.create({ data: { name: "Membro Fictício", email: "membro.teste@example.invalid",
      passwordHash, role: "USER", memberId: member.id } });
  });
}

main().catch(() => {
  console.error("Não foi possível executar o seed de teste. Confira a configuração e os registros.");
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
