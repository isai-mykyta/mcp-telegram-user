import { CallToolResult } from "@modelcontextprotocol/server";
import bigInt from "big-integer";
import { Api } from "teleproto";
import { z } from "zod";

import { telegramService } from "../../../telegram/index.ts";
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
  beforeId: z.number().int().positive().optional().describe("Pagination cursor: only return messages older than this message id. Use `nextBeforeId` from the previous call."),
});

export class TelegramGetMessagesTool extends Tool<typeof inputSchema> {
  constructor () {
    super({
      inputSchema,
      name: "get_messages",
      title: "Read Telegram chat",
      description: [
        "Read messages from one Telegram chat, newest first.",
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
        "To read older messages, call again with beforeId = nextBeforeId (null means there are no more).",
        "Read-only: does not mark messages as read."
      ].join("\n"),
      annotations: { 
        readOnlyHint: true, 
        openWorldHint: true 
      },
    });
  }

  public async handle({ chat, limit, beforeId }: ToolInput<typeof inputSchema>): Promise<CallToolResult> {
    let peer: Api.TypeInputPeer;

    switch (chat.type) {
    case "self": 
      peer = new Api.InputPeerSelf();
      break;
    case "chat": 
      peer = new Api.InputPeerChat({ chatId: bigInt(chat.chatId) });
      break;
    case "user": 
      peer = new Api.InputPeerUser({ userId: bigInt(chat.userId), accessHash: bigInt(chat.accessHash) });
      break;
    case "channel": 
      peer = new Api.InputPeerChannel({ channelId: bigInt(chat.channelId), accessHash: bigInt(chat.accessHash) });
    }

    const messages = await telegramService.getMessages({ peer, options: { limit, beforeId } });
    const nextBeforeId = messages.length === limit ? messages.at(-1)?.id ?? null : null;
    return { content: [{ type: "text", text: JSON.stringify({ count: messages.length, nextBeforeId, messages }) }] };
  }
}
