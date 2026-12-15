import type { Prisma, Product } from "@prisma/client";
import { prisma } from "../../database/prisma";

export class ProductsRepository {
  list(where?: Prisma.ProductWhereInput): Promise<Product[]> {
    return prisma.product.findMany({
      where,
      orderBy: [{ featured: "desc" }, { name: "asc" }],
    });
  }

  findById(id: number): Promise<Product | null> {
    return prisma.product.findUnique({
      where: { id },
    });
  }
}
