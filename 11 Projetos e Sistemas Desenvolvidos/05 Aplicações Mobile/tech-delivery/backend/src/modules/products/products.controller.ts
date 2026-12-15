import type { Request, Response } from "express";
import { ProductsService } from "./products.service";

export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  list = async (request: Request, response: Response): Promise<Response> => {
    const data = await this.productsService.list({
      q: request.query.q as string | undefined,
      featured: request.query.featured
        ? request.query.featured === "true"
        : undefined,
    });

    return response.status(200).json({ data });
  };

  details = async (request: Request, response: Response): Promise<Response> => {
    const data = await this.productsService.details(Number(request.params.id));
    return response.status(200).json({ data });
  };

  search = async (request: Request, response: Response): Promise<Response> => {
    const data = await this.productsService.search(String(request.query.q ?? ""));
    return response.status(200).json({ data });
  };
}
