import express from "express";

import { appConfig } from "./config.ts";
import { healthRouter, mcpRouter } from "./routes/index.ts";
import { logger } from "./services/index.ts";

const app = express();

app.use("/mcp", mcpRouter);
app.use("/health", healthRouter);

app.listen(appConfig.HTTP_PORT, () => logger.info(`App is running on port ${appConfig.HTTP_PORT}`));
