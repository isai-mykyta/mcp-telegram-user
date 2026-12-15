import { z } from "zod";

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
    super({ name: "mcp-telegram-user", version: "0.0.1" }, tools);
  }
}
