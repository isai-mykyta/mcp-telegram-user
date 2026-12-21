import express from "express";

import { healthRouter, mcpRouter } from "./api/routes/index.ts";
import { appConfig } from "./config.ts";
import { logger } from "./logger/index.ts";
import { telegramService } from "./telegram/index.ts";

const app = express();

app.set("trust proxy", "loopback");

app.use("/mcp", mcpRouter);
app.use("/health", healthRouter);

await telegramService.connectClient();

app.listen(appConfig.HTTP_PORT, () => logger.info(`App is running on port ${appConfig.HTTP_PORT}`));

const close = async (): Promise<void> => {
  try {
    await telegramService.disconnectClient();
  } catch (error) {
    logger.error("Shutdown error", { message: (error as Error).message });
  } finally {
    process.exit(0);
  }
};

process.on("SIGINT", close);
process.on("SIGTERM", close);
