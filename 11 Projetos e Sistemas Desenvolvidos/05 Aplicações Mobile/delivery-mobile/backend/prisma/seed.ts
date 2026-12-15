import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const DEMO_USER_NAME = "Usuario Demo";
const DEMO_USER_EMAIL = "usuario-23@example.com";
const DEMO_USER_PASSWORD = 'DemoLocal123!';

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();

  await prisma.product.createMany({
    data: [
      {
        name: "iPhone 14 Pro",
        description:
          "Smartphone Apple com tela Super Retina XDR, câmera avançada e performance premium.",
        priceCents: 799900,
        imageKey: "iphone-14-pro",
        featured: true,
        stock: 20,
      },
      {
        name: "MacBook Pro M2",
        description:
          "Notebook profissional com chip M2, alta performance para desenvolvimento e criação.",
        priceCents: 1299990,
        imageKey: "macbook-pro-m2",
        featured: true,
        stock: 12,
      },
      {
        name: "Monitor LG UltraGear",
        description:
          "Monitor UltraGear ideal para produtividade e jogos, com alta fluidez e excelente qualidade de imagem.",
        priceCents: 249990,
        imageKey: "monitor-lg-ultragear",
        featured: false,
        stock: 18,
      },
      {
        name: "Sony WH-1000XM5",
        description:
          "Fone de ouvido premium com cancelamento de ruído e áudio de alta fidelidade.",
        priceCents: 199990,
        imageKey: "sony-wh-1000xm5",
        featured: true,
        stock: 25,
      },
    ],
  });

  const demoPasswordHash = await bcrypt.hash(DEMO_USER_PASSWORD, 10);
  await prisma.user.upsert({
    where: { email: DEMO_USER_EMAIL },
    create: {
      name: DEMO_USER_NAME,
      email: DEMO_USER_EMAIL,
      passwordHash: demoPasswordHash,
    },
    update: {
      name: DEMO_USER_NAME,
      passwordHash: demoPasswordHash,
    },
  });

  // eslint-disable-next-line no-console
  console.log("Seed executado com sucesso.");
  // eslint-disable-next-line no-console
  console.log("Usuario demo provisionado/atualizado:");
  // eslint-disable-next-line no-console
  console.log(`- E-mail: ${DEMO_USER_EMAIL}`);
  // eslint-disable-next-line no-console
  console.log(`- Senha: ${DEMO_USER_PASSWORD}`);
}

main()
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
