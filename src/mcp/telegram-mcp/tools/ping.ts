import { CallToolResult } from "@modelcontextprotocol/server";
import { z } from "zod";

import { Tool } from "../../tool.ts";

const inputSchema = z.object({});

export class TelegramPingTool extends Tool<typeof inputSchema> {
  constructor () {
    super({
      inputSchema,
      name: "ping",
      description: 'Health check for this Telegram MCP server. Returns "pong".',
      annotations: { readOnlyHint: true },
    });
  }

  public async handle(): Promise<CallToolResult> {
    return { content: [{ type: "text", text: "pong" }] };
  }
}
