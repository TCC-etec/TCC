import "dotenv/config";
import { prisma } from "../src/db/prisma.js";

async function main() {
  // 1. Criar ou recuperar a conferência
  const conference = await prisma.conference.upsert({
    where: { name: "Conferência de Teste" },
    update: {},
    create: {
      name: "Conferência de Teste",
    },
  });

  // 2. Recuperar o administrador responsável
  const admin = await prisma.user.findUnique({
    where: { email: "admin.teste@email.com" },
    select: { id: true },
  });

  if (!admin) {
    throw new Error("Administrador não encontrado. Cadastre um administrador primeiro.");
  }

  // 3. Criar família fictícia
  const family = await prisma.family.create({
    data: {
      conferenceId: conference.id,
      createdByUserId: admin.id,

      address: "Rua Fictícia de Teste, 123, Jardim Paulista",
      grossMonthlyIncome: 1850.00,
      isRenting: true,
      monthlyRent: 650.00,
      monthlyWaterCost: 55.00,
      monthlyElectricityCost: 110.00,
      receivesGovernmentBenefit: true,
      followUpPeriod: "6 meses",
      incomeResidenceVerified: true,

      householdMembers: {
        create: [
          {
            fullName: "Maria de Teste Silva",
            dateOfBirth: new Date("1990-05-12"),
          },
          {
            fullName: "Carlos de Teste Silva",
            dateOfBirth: new Date("1988-09-23"),
          },
          {
            fullName: "Ana de Teste Silva",
            dateOfBirth: new Date("2015-03-10"),
          },
        ],
      },
    },
    include: {
      householdMembers: true,
      conference: true,
    },
  });

  console.log("Família cadastrada com sucesso:", family);
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });