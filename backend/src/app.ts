import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";

import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { generateOpenApiDocument, readOpenApiYaml } from "./openapi.js";
import authRoutes from "./routes/auth.js";
import todoRoutes from "./routes/todos.js";

// Kept separate from index.ts so tests can use the app without opening a port.
export function createApp() {
  const app = express();
  const clientUrl = process.env.CLIENT_URL ?? "http://localhost:3000";
  const openApiDocument = generateOpenApiDocument();

  app.use(
    cors({
      origin: clientUrl,
      credentials: true
    })
  );
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.json({
      message: "Todo API is running"
    });
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok"
    });
  });

  app.get("/api/openapi.json", (_req, res) => {
    res.json(openApiDocument);
  });

  app.get("/api/openapi.yaml", (_req, res) => {
    res.type("application/yaml").send(readOpenApiYaml());
  });

  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

  app.use("/api/auth", authRoutes);
  app.use("/api/todos", todoRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
