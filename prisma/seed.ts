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
  if (!password || password.length < 12 || Buffer.byteLength(password, "utf8") > 72)
    throw new SeedConfigurationError("Defina TEST_SEED_PASSWORD com pelo menos 12 caracteres e até 72 bytes.");
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.$transaction(async (tx) => {
    const adminEmail = "admin.teste@example.invalid";
    const memberEmail = "membro.teste@example.invalid";
    const admin = await tx.user.findUnique({ where: { email: adminEmail } });
    // Uma conta existente nunca recebe novo cargo, senha ou estado pelo seed.
    if (admin && (admin.role !== "ADMIN" || !admin.isActive))
      throw new SeedConfigurationError("A conta administrativa de teste existente não está ativa ou tem outro cargo.");
    const administrator = admin ?? await tx.user.create({
      data: { name: "Administrador Fictício", email: adminEmail, passwordHash, role: "ADMIN" },
    });
    const conference = await tx.conference.upsert({
      where: { name: "Conferência de Teste" },
      create: { name: "Conferência de Teste" },
      update: {},
    });
    if (!conference.isActive)
      throw new SeedConfigurationError("A conferência de teste está arquivada.");
    if (!admin) {
      const adminCpf = "00000000001";
      if (await tx.member.findUnique({ where: { cpf: adminCpf }, select: { id: true } }))
        throw new SeedConfigurationError("O CPF sintético do administrador já está em uso.");
      const adminMember = await tx.member.create({
        data: {
          fullName: "Administrador Fictício",
          cpf: adminCpf,
          email: adminEmail,
          phone: "000000000",
          address: "Rua de Teste",
          dateOfBirth: new Date("1990-01-01"),
          conferenceId: conference.id,
          createdByUserId: administrator.id,
        },
      });
      await tx.user.update({ where: { id: administrator.id }, data: { memberId: adminMember.id } });
    }
    const existing = await tx.user.findUnique({
      where: { email: memberEmail },
      include: { member: true },
    });
    if (existing) {
      if (existing.role !== "USER" || !existing.isActive || !existing.member ||
          existing.member.conferenceId !== conference.id || existing.member.status !== "ACTIVE")
        throw new SeedConfigurationError("A conta comum de teste existente não tem o vínculo ativo esperado.");
      return;
    }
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
        createdByUserId: administrator.id,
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
