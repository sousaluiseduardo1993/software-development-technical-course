import { AppError } from "../../shared/errors/AppError";
import { ProductsRepository } from "./products.repository";

export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async list(input: { q?: string; featured?: boolean }) {
    const where = {
      ...(input.featured !== undefined ? { featured: input.featured } : {}),
      ...(input.q
        ? {
            OR: [
              { name: { contains: input.q } },
              { description: { contains: input.q } },
            ],
          }
        : {}),
    };

    return this.productsRepository.list(where);
  }

  async details(id: number) {
    const product = await this.productsRepository.findById(id);
    if (!product) {
      throw new AppError("Produto não encontrado.", 404);
    }
    return product;
  }

  async search(q: string) {
    return this.productsRepository.list({
      OR: [{ name: { contains: q } }, { description: { contains: q } }],
    });
  }
}
