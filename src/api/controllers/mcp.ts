import { toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { type Request, type Response } from "express";

import { logger } from "../../logger/index.ts";
import { TelegramUserMcpServer } from "../../mcp/telegram-mcp/telegram-mcp.ts";

const mcpHandler = toNodeHandler(
  createMcpHandler(() => new TelegramUserMcpServer().server, {
    onerror: (error) => logger.error("MCP request failed", { message: error.message }),
  })
);

export const handleMcp = async (req: Request, res: Response): Promise<void> => {
  logger.debug("MCP request", { method: req.body?.method });
  await mcpHandler(req, res, req.body);
};
