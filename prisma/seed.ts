import "dotenv/config";
import { prisma } from "../src/db/prisma.js";

async function main() {
  const admins = [
    {
      name: "Joaquim Inocêncio Coelho",
      email: "email-do-joaquim@exemplo.com",
    },
    {
      name: "Regina",
      email: "email-da-regina@exemplo.com",
    },
    {
      name: "Maura",
      email: "email-da-maura@exemplo.com",
    },
  ];

  for (const admin of admins) {
    const user = await prisma.user.update({
      where: {
        email: admin.email.toLowerCase(),
      },
      data: {
        role: "ADMIN",
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    console.log(`Administrador atualizado: ${user.email}`);
  }
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });