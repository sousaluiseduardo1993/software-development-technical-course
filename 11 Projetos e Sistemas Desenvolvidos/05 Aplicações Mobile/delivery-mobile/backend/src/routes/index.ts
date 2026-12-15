import { Router } from "express";
import { authRoutes } from "../modules/auth/auth.routes";
import { productsRoutes } from "../modules/products/products.routes";
import { ordersRoutes } from "../modules/orders/orders.routes";

export const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/products", productsRoutes);
apiRoutes.use("/orders", ordersRoutes);
