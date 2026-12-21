import { CallToolResult } from "@modelcontextprotocol/server";
import { z } from "zod";

import { telegramService } from "../../../telegram/index.ts";
import { isHiddenChat, toUnixSeconds } from "../../../utils/index.ts";
import { Tool, ToolInput } from "../../tool.ts";

const isoDate = z.iso.datetime({ offset: true });

const inputSchema = z.object({
  search: z.string().trim().min(1).max(256).describe("Text to search for across all chats."),
  chatType: z.enum(["users", "groups", "channels"]).optional().describe("Only search private chats, groups or channels. Omit to search everywhere."),
  after: isoDate.optional().describe("Only return messages newer than this ISO 8601 time."),
  before: isoDate.optional().describe("Only return messages older than this ISO 8601 time. Also the pagination cursor: use `nextBefore` from the previous call."),
  limit: z.number().int().min(1).max(100).default(20).describe("Maximum number of results to return. Default 20, max 100."),
});

export class TelegramSearchAllMessagesTool extends Tool<typeof inputSchema> {
  constructor () {
    super({
      inputSchema,
      name: "search_all_messages",
      title: "Search all Telegram chats",
      description: [
        "Search messages across all of the user's Telegram chats, newest first.",
        "To search inside one known chat, use get_messages with search instead.",
        "Telegram matches the start of words, case-insensitive: 'meet' finds 'Meeting', but 'eting' finds nothing.",
        "It is not semantic: synonyms and other word forms are not found. If nothing matches, try a shorter or different word.",
        "Narrow noisy results with chatType (e.g. 'users' to skip channels) and a time range (after / before).",
        "",
        "Returns { count, nextBefore, results }. Each result has:",
        "- chatName: the chat the message was found in;",
        "- address: pass it as chat to get_messages to read the conversation around the message, copied exactly as returned",
        "  (null fields can be left out). If address.type is null, the chat can't be opened;",
        "- message: the same fields as in get_messages.",
        "",
        "If nextBefore is not null, there may be more results: call again with the same search, chatType and after,",
        "and before = nextBefore.",
        "Read-only: does not mark anything as read.",
      ].join("\n"),
      annotations: {
        readOnlyHint: true,
        openWorldHint: true,
      },
    });
  }

  public async handle({ search, chatType, after, before, limit }: ToolInput<typeof inputSchema>): Promise<CallToolResult> {
    const results = await telegramService.searchAllMessages({ search, options: { limit, chatType, afterDate: toUnixSeconds(after), beforeDate: toUnixSeconds(before) }});
    const nextBefore = results.length === limit ? results.at(-1)?.message.date ?? null : null;
    const visible = results.filter((result) => !isHiddenChat(result.address));
    return { content: [{ type: "text", text: JSON.stringify({ count: visible.length, nextBefore, results: visible }) }] };
  }
}
