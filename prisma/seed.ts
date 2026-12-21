import "dotenv/config";
import { prisma } from "../src/db/prisma.js";

async function main() {
  const admin = await prisma.user.findUnique({
    where: {
      email: "admin.teste@email.com",
    },
  });

  if (!admin) {
    throw new Error("Usuário administrador não encontrado.");
  }

  const conference = await prisma.conference.findUnique({
    where: {
      name: "Conferência de Teste",
    },
  });

  if (!conference) {
    throw new Error("Conferência de teste não encontrada.");
  }

  const member = await prisma.member.create({
    data: {
      fullName: admin.name,
      cpf: "52998224725",
      email: admin.email,
      phone: "(12) 99999-9999",
      address: "Rua Fictícia de Teste, 123, Jardim Paulista",
      dateOfBirth: new Date("1995-05-15"),
      conferenceId: conference.id,
      createdByUserId: admin.id,
    },
  });

  await prisma.user.update({
    where: {
      id: admin.id,
    },
    data: {
      memberId: member.id,
    },
  });

  console.log("Usuário vinculado ao membro com sucesso!");
  console.log({ admin, member });
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });