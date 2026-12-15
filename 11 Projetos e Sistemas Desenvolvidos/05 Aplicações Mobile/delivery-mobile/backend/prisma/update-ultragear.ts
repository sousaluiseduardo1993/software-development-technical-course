import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const OLD_MONITOR_NAME = "Monitor LG Ultrawide";
const OLD_MONITOR_IMAGE_KEY = "monitor-lg-ultrawide";
const NEW_MONITOR_NAME = "Monitor LG UltraGear";
const NEW_MONITOR_DESCRIPTION =
  "Monitor UltraGear ideal para produtividade e jogos, com alta fluidez e excelente qualidade de imagem.";
const NEW_MONITOR_IMAGE_KEY = "monitor-lg-ultragear";

async function main() {
  const productsToUpdate = await prisma.product.findMany({
    where: {
      OR: [{ imageKey: OLD_MONITOR_IMAGE_KEY }, { name: OLD_MONITOR_NAME }],
    },
    select: { id: true, name: true, imageKey: true },
  });

  if (productsToUpdate.length === 0) {
    // eslint-disable-next-line no-console
    console.log("Nenhum produto legado encontrado para atualizacao do UltraGear.");
    return;
  }

  const updated = await prisma.product.updateMany({
    where: {
      id: {
        in: productsToUpdate.map((product) => product.id),
      },
    },
    data: {
      name: NEW_MONITOR_NAME,
      description: NEW_MONITOR_DESCRIPTION,
      imageKey: NEW_MONITOR_IMAGE_KEY,
    },
  });

  // eslint-disable-next-line no-console
  console.log(`Produtos atualizados para UltraGear: ${updated.count}`);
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
