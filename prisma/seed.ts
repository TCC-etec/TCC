import "dotenv/config";
import { prisma } from "../src/db/prisma.js";
import bcrypt from "bcrypt";

class SeedConfigurationError extends Error {}

async function main() {
  // O seed de teste exige ativação e senha fornecidas fora do Git.
  if (process.env.NODE_ENV === "production")
    throw new SeedConfigurationError("O seed de teste não pode executar em produção.");
  if (process.env.ENABLE_TEST_SEED !== "1")
    throw new SeedConfigurationError("Ative ENABLE_TEST_SEED=1 no ambiente de desenvolvimento.");
  const password = process.env.TEST_SEED_PASSWORD;
  if (!password || password.length < 12)
    throw new SeedConfigurationError("Defina TEST_SEED_PASSWORD com pelo menos 12 caracteres.");
  const admin = await prisma.user.findUnique({
    where: { email: "admin.teste@email.com" },
  });
  const conference = await prisma.conference.findUnique({
    where: { name: "Conferência de Teste" },
  });
  if (!admin || !conference)
    throw new SeedConfigurationError("Prepare o administrador e a conferência de teste.");
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({
      where: { email: "membro.teste@example.invalid" },
    });
    // Não reativar ou alterar privilégios de uma conta existente.
    if (existing) return;
    // O CPF anterior já pertence a um membro vinculado a outra conta.
    const cpf = "00000000000";
    if (await tx.member.findUnique({ where: { cpf }, select: { id: true } }))
      throw new SeedConfigurationError("O CPF sintético do seed já está em uso. Escolha outro CPF de teste disponível.");
    const member = await tx.member.create({
      data: {
        fullName: "Membro Fictício",
        cpf,
        email: "membro.teste@example.invalid",
        phone: "000000000",
        address: "Rua de Teste",
        dateOfBirth: new Date("1995-08-15"),
        conferenceId: conference.id,
        createdByUserId: admin.id,
      },
    });
    await tx.user.create({
      data: {
        name: "Membro Fictício",
        email: "membro.teste@example.invalid",
        passwordHash,
        role: "USER",
        memberId: member.id,
      },
    });
  }, { maxWait: 15000, timeout: 15000 });
}

main()
  .catch((error: unknown) => {
    // Não imprimir erros brutos do banco, que podem conter dados de conexão.
    console.error(error instanceof SeedConfigurationError
      ? error.message
      : "Não foi possível executar o seed. Confira a conexão e os registros de teste.");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
