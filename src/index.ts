import express from "express";

import { appConfig } from "./config.ts";
import { logger } from "./logger/index.ts";
import { healthRouter, mcpRouter } from "./routes/index.ts";
import { telegramService } from "./telegram/index.ts";

const app = express();

app.use("/mcp", mcpRouter);
app.use("/health", healthRouter);

await telegramService.connectClient();
const d = await telegramService.listDialogs();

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
