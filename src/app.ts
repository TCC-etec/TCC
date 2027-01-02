import express from "express";
import cors, { type CorsOptions } from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { healthRouter } from "./routes/health.routes.js";
import { registryRouter } from "./routes/registry.routes.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import { HttpError } from "./utils/http-error.js";
import { authRouter } from "./routes/auth.routes.js";
import { apiRateLimit } from "./middlewares/rate-limit.middleware.js";

export const app = express();
// O número deve corresponder à topologia real, com acesso direto à API bloqueado.
app.set("trust proxy", env.TRUST_PROXY);
app.disable("x-powered-by");
app.use(helmet());

const corsOptions: CorsOptions = {
  origin(origin, callback) {
    // Clientes sem Origin (como Postman e aplicativos nativos) não usam CORS; navegadores precisam estar na lista permitida.
    if (!origin || env.CORS_ORIGINS.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new HttpError(403, "CORS_ORIGIN_DENIED", "Esta origem não está autorizada."));
  },
};

app.use(cors(corsOptions));
app.use("/api", apiRateLimit);
app.use(express.json({ limit: "1mb" }));
app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api", registryRouter);

app.use(notFoundHandler);
// Deve vir depois das rotas para capturar erros enviados pelos handlers anteriores.
app.use(errorHandler);
