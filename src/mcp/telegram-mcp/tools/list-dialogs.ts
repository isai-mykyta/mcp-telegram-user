import { CallToolResult } from "@modelcontextprotocol/server";
import { z } from "zod";

import { telegramService } from "../../../telegram/index.ts";
import { isHiddenChat } from "../../../utils/index.ts";
import { Tool, ToolInput } from "../../tool.ts";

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
      title: "List Telegram dialogs",
      description: [
        "List the user's Telegram chats: private chats, groups, channels and Saved Messages,",
        "most recently active first (pinned chats come first on the first page).",
        "Use it to find a chat, see which chats have unread messages, or get the fields needed to open a chat with get_messages.",
        "",
        "Returns { count, nextBefore, dialogs }. Each dialog has:",
        "- name: chat title or the person's name;",
        "- unreadCount: number of unread incoming messages;",
        "- lastMessageAt: time of the last message (ISO 8601), or null;",
        "- isUser / isGroup / isChannel: kind of chat (a supergroup has both isGroup and isChannel);",
        "- id: Telegram chat id, for display and matching only — not accepted by other tools;",
        "- type, userId / chatId / channelId, accessHash: how other tools address this chat.",
        "",
        "To open a chat, pass to get_messages its type, accessHash and the id field that matches the type",
        "(userId for \"user\", chatId for \"chat\", channelId for \"channel\", none for \"self\"), copied exactly as returned.",
        "If type is null, the chat can't be opened by other tools.",
        "",
        "Start with the default limit; raise it only when looking for an older chat.",
        "If nextBefore is not null, there may be more chats: call again with before = nextBefore.",
        "Read-only: does not mark anything as read.",
      ].join("\n"),
      annotations: {
        readOnlyHint: true,
        openWorldHint: true,
      },
    });
  }

  public async handle({ limit, before, includeCommunities }: ToolInput<typeof inputSchema>): Promise<CallToolResult> {
    const offsetDate = before ? Math.floor(new Date(before).getTime() / 1000) : undefined;
    const dialogs = await telegramService.listDialogs({ limit, offsetDate, includeCommunities });

    const nextBefore = dialogs.length === limit ? dialogs.at(-1)?.lastMessageAt ?? null : null;
    const visible = dialogs.filter((dialog) => !isHiddenChat(dialog));
    
    return { content: [{ type: "text", text: JSON.stringify({ count: visible.length, nextBefore, dialogs: visible }) }]};
  }
}
