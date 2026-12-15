import { Router } from "express";
import authRoutes from "./authRoutes.js";
import categoryRoutes from "./categoryRoutes.js";
import summaryRoutes from "./summaryRoutes.js";
import transactionRoutes from "./transactionRoutes.js";
import { requireAuth } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "gestao-financeira-api"
  });
});

router.use("/auth", authRoutes);
router.use("/categories", requireAuth, categoryRoutes);
router.use("/transactions", requireAuth, transactionRoutes);
router.use("/summary", requireAuth, summaryRoutes);

export default router;
