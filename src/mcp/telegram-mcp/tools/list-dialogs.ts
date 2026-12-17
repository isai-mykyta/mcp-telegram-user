import { CallToolResult } from "@modelcontextprotocol/server";
import { z } from "zod";

import { telegramService } from "../../../telegram/index.ts";
import { Tool } from "../../tool.ts";

const inputSchema = z.object({
  limit: z.number().int().min(1).max(100).default(20).describe("Maximum number of chats to return. Default 20, max 100."),
  before: z.iso.datetime({ offset: true }).optional().describe("Pagination cursor: only return chats whose last message is older than this ISO 8601 time. Use `nextBefore` from the previous page."),
  includeCommunities: z.boolean().default(false).describe("Also include Telegram community rows. Default false."),
});

export class TelegramListDialogsTool extends Tool<typeof inputSchema> {
  constructor () {
    super({
      inputSchema,
      name: "list_dialogs",
      description: [
        "List the user's Telegram chats (private chats, groups, channels), most recently active first.",
        "Each item has: id, name, type flags (isUser/isGroup/isChannel), unreadCount, lastMessageAt (ISO 8601).",
        "Use the `id` to read a chat's messages with get_messages.",
        "To get the next page, pass the returned `nextBefore` as `before`.",
        "Does not mark anything as read.",
      ].join(" "),
      annotations: {
        readOnlyHint: true,
        openWorldHint: true,
      },
    });
  }

  public async handle(args: { limit: number, before: string, includeCommunities: boolean }): Promise<CallToolResult> {
    const { limit, before, includeCommunities } = args;
    const offsetDate = before ? Math.floor(new Date(before).getTime() / 1000) : undefined;
    const dialogs = await telegramService.listDialogs({ limit, offsetDate, includeCommunities });
    const nextBefore = dialogs.length === limit ? dialogs.at(-1)?.lastMessageAt ?? null : null;
    
    return { content: [{ type: "text", text: JSON.stringify({ count: dialogs.length, nextBefore, dialogs }) }]};
  }
}
