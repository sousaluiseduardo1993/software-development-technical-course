"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.product.deleteMany();
    await prisma.product.createMany({
        data: [
            {
                name: "iPhone 14 Pro",
                description: "Smartphone Apple com tela Super Retina XDR, câmera avançada e performance premium.",
                priceCents: 799900,
                imageKey: "iphone-14-pro",
                featured: true,
                stock: 20,
            },
            {
                name: "MacBook Pro M2",
                description: "Notebook profissional com chip M2, alta performance para desenvolvimento e criação.",
                priceCents: 1299990,
                imageKey: "macbook-pro-m2",
                featured: true,
                stock: 12,
            },
            {
                name: "Monitor LG UltraGear",
                description: "Monitor UltraGear ideal para produtividade e jogos, com alta fluidez e excelente qualidade de imagem.",
                priceCents: 249990,
                imageKey: "monitor-lg-ultragear",
                featured: false,
                stock: 18,
            },
            {
                name: "Sony WH-1000XM5",
                description: "Fone de ouvido premium com cancelamento de ruído e áudio de alta fidelidade.",
                priceCents: 199990,
                imageKey: "sony-wh-1000xm5",
                featured: true,
                stock: 25,
            },
        ],
    });
    // eslint-disable-next-line no-console
    console.log("Seed executado com sucesso.");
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
//# sourceMappingURL=seed.js.map
