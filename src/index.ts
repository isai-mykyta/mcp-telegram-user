import express from "express";

import { appConfig } from "./config.ts";
import { healthRouter } from "./routes/health.ts";
import { logger } from "./services/logger.ts";

const app = express();

app.use("/health", healthRouter);

app.listen(appConfig.HTTP_PORT, () => logger.info(`App is running on port ${appConfig.HTTP_PORT}`));
