import { z } from "zod";

import { appConfig } from "../config.ts";
import { McpServer, Tool } from "./mcp.ts";

const tools: Tool[] = [
  {
    name: "ping",
    description: 'Health check for this Telegram MCP server. Returns "pong".',
    inputSchema: z.object({}),
    annotations: { readOnlyHint: true },
    handler: async () => ({ content: [{ type: "text", text: "pong" }] }),
  }
];

export class TelegramUserMcpServer extends McpServer {
  constructor () {
    super({
      name: appConfig.MCP_SERVER_NAME,
      version: appConfig.MCP_SERVER_VERSION,
    }, tools);
  }
}
