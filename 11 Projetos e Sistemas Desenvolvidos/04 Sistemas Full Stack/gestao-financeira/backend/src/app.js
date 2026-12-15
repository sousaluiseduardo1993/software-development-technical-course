import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import apiRoutes from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorMiddleware.js";
import { createHttpError } from "./utils/httpError.js";

const app = express();
const isDevelopment = process.env.NODE_ENV !== "production";
const jsonBodyLimit = process.env.JSON_BODY_LIMIT || "100kb";

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : [];

app.disable("x-powered-by");

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      if (isDevelopment && allowedOrigins.length === 0) {
        return callback(null, true);
      }

      return callback(
        createHttpError(403, "Origem nao permitida para esta API.", "CORS_ORIGIN_NOT_ALLOWED")
      );
    }
  })
);

app.use(helmet());
app.use(morgan("dev"));
app.use(express.json({ limit: jsonBodyLimit }));

app.use("/api", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
