import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const adminPassword = process.env.ADMIN_PASSWORD ?? "revive-admin-2026";
  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      name: "Dono da Revive",
      username: "admin",
      passwordHash: await hash(adminPassword, 10),
    },
  });

  const plans = [
    {
      name: "Lavagem Básica",
      description: "Lavagem exterior completa com pré-lavagem e enxaguamento.",
      price: 15,
      durationMinutes: 30,
      features: ["Pré-lavagem", "Espuma ativa", "Enxaguamento final", "Secagem"],
    },
    {
      name: "Lavagem Completa",
      description: "Lavagem exterior e interior em profundidade.",
      price: 35,
      durationMinutes: 60,
      features: ["Tudo da Básica", "Aspiração interior", "Limpeza de painéis", "Limpeza de vidros"],
    },
    {
      name: "Detailing Premium",
      description: "Tratamento completo de detailing com polimento e proteção.",
      price: 120,
      durationMinutes: 240,
      features: ["Tudo da Completa", "Polimento", "Proteção cerâmica", "Lavagem a máquina"],
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { id: plan.name === "Lavagem Básica" ? "plan-basica" : plan.name === "Lavagem Completa" ? "plan-completa" : "plan-premium" },
      update: { ...plan },
      create: { id: plan.name === "Lavagem Básica" ? "plan-basica" : plan.name === "Lavagem Completa" ? "plan-completa" : "plan-premium", ...plan },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });