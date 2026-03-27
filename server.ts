import fs from "fs";
import path from "path";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import next from "next";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import { auditMiddleware } from "./lib/server/audit";
import { logger } from "./lib/server/logger";

const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT ?? "3000", 10);
const hostname = process.env.HOSTNAME ?? "localhost";

const nextApp = next({ dev, hostname, port });
const handle = nextApp.getRequestHandler();

const openapiPath = path.join(process.cwd(), "openapi", "openapi.yaml");
const openapiSpec = YAML.parse(fs.readFileSync(openapiPath, "utf8"));

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);
app.use(cors());
app.use(morgan("combined"));
app.use(auditMiddleware);

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openapiSpec, { explorer: true }),
);

app.get("/openapi.yaml", (_req, res) => {
  res.type("application/yaml");
  res.send(fs.readFileSync(openapiPath, "utf8"));
});

app.use((req, res) => {
  void handle(req, res);
});

void nextApp.prepare().then(() => {
  app.listen(port, () => {
    logger.info(
      {
        msg: "Express + Next ready",
        port,
        env: process.env.NODE_ENV ?? "development",
        docs: `http://${hostname}:${port}/api-docs`,
        openapi: `http://${hostname}:${port}/openapi.yaml`,
      },
      "server",
    );
  });
});
