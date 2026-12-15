import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import {
  listProductsSchema,
  productIdSchema,
  searchProductsSchema,
} from "./products.schemas";
import { ProductsController } from "./products.controller";
import { ProductsRepository } from "./products.repository";
import { ProductsService } from "./products.service";

const productsRepository = new ProductsRepository();
const productsService = new ProductsService(productsRepository);
const productsController = new ProductsController(productsService);

export const productsRoutes = Router();

productsRoutes.get("/", validate(listProductsSchema), productsController.list);
productsRoutes.get("/search", validate(searchProductsSchema), productsController.search);
productsRoutes.get("/:id", validate(productIdSchema), productsController.details);
