import { CallToolResult } from "@modelcontextprotocol/server";
import { z } from "zod";

import { logger } from "../../../logger/index.ts";
import { telegramService } from "../../../telegram/index.ts";
import { chatToPeer, isHiddenChat } from "../../../utils/index.ts";
import { Tool, ToolInput } from "../../tool.ts";

const numericId = z.string().regex(/^\d+$/);
const accessHash = z.string().regex(/^-?\d+$/);

const chatSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("self") }),
  z.object({ type: z.literal("chat"), chatId: numericId }),
  z.object({ type: z.literal("user"), userId: numericId, accessHash }),
  z.object({ type: z.literal("channel"), channelId: numericId, accessHash }),
]);

const inputSchema = z.object({
  chat: chatSchema.describe("The chat to read: type, the matching id field and accessHash, copied exactly from a list_dialogs item."),
  limit: z.number().int().min(1).max(100).default(20).describe("Maximum number of messages to return. Default 20, max 100."),
  search: z.string().trim().min(1).max(256).optional().describe("Optional text to search for in this chat. Omit to get the latest messages."),
  beforeId: z.number().int().positive().optional().describe("Pagination cursor: only return messages older than this message id. Use `nextBeforeId` from the previous call."),
});

export class TelegramGetMessagesTool extends Tool<typeof inputSchema> {
  constructor () {
    super({
      inputSchema,
      name: "get_messages",
      title: "Read or search Telegram chat",
      description: [
        "Read or search messages in one Telegram chat, newest first.",
        "To pick the chat, call list_dialogs first and copy the chat fields from the dialog exactly as returned:",
        "type, accessHash and the id field that matches the type (userId for 'user', chatId for 'chat', channelId for 'channel', none for 'self').",
        "",
        "Returns { count, nextBeforeId, messages }. Each message has:",
        "- id, date (ISO 8601);",
        "- fromId, fromName: the sender (fromName may be null);",
        "- isOutgoing: true if the user sent it;",
        "- text: may be empty for media without a caption;",
        "- media: true if the message has an attachment (photo, file, voice, sticker, ...); its content is not available, only the fact;",
        "- replyToMsgId: id of the message it replies to, or null;",
        "- pinned: true if the message is pinned in the chat;",
        "- silent: true if it was sent without a notification.",
        "",
        "Search: pass search to return only messages in this chat that match it.",
        "Telegram matches the start of words, case-insensitive: 'meet' finds 'Meeting', but 'eting' finds nothing.",
        "It is not semantic: synonyms and other word forms are not found. If nothing matches, try a shorter or different word.",
        "Pagination works the same way with a search: pass the same search and beforeId = nextBeforeId.",
        "",
        "To read older messages, call again with beforeId = nextBeforeId (null means there are no more).",
        "Read-only: does not mark messages as read."
      ].join("\n"),
      annotations: { 
        readOnlyHint: true, 
        openWorldHint: true 
      },
    });
  }

  public async handle({ chat, search, limit, beforeId }: ToolInput<typeof inputSchema>): Promise<CallToolResult> {
    if (isHiddenChat(chat)) {
      logger.warn("get_messages blocked: hidden chat", { type: chat.type });
      throw new Error("This chat is not available.");
    }
  
    const peer = chatToPeer(chat);
    const messages = await telegramService.getMessages({ peer, options: { limit, beforeId, search } });
    const nextBeforeId = messages.length === limit ? messages.at(-1)?.id ?? null : null;
    return { content: [{ type: "text", text: JSON.stringify({ count: messages.length, nextBeforeId, messages }) }] };
  }
}
