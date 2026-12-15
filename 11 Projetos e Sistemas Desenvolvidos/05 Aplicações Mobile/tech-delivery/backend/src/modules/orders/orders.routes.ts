import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { optionalAuthMiddleware } from "../../middlewares/optional-auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { createOrderSchema, orderIdSchema } from "./orders.schemas";
import { OrdersController } from "./orders.controller";
import { OrdersRepository } from "./orders.repository";
import { OrdersService } from "./orders.service";

const ordersRepository = new OrdersRepository();
const ordersService = new OrdersService(ordersRepository);
const ordersController = new OrdersController(ordersService);

export const ordersRoutes = Router();

ordersRoutes.post("/", optionalAuthMiddleware, validate(createOrderSchema), ordersController.create);
ordersRoutes.use(authMiddleware);
ordersRoutes.get("/", ordersController.list);
ordersRoutes.get("/:id", validate(orderIdSchema), ordersController.details);
