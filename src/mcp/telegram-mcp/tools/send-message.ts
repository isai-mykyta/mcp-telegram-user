import { CallToolResult } from "@modelcontextprotocol/server";
import bigInt from "big-integer";
import { Api } from "teleproto";
import { z } from "zod";

import { appConfig } from "../../../config.ts";
import { logger } from "../../../logger/index.ts";
import { telegramService } from "../../../telegram/service.ts";
import { Tool, ToolInput } from "../../tool.ts";

const numericId = z.string().regex(/^\d+$/);
const accessHash = z.string().regex(/^-?\d+$/);

export const chatSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("self") }),
  z.object({ type: z.literal("chat"), chatId: numericId }),
  z.object({ type: z.literal("user"), userId: numericId, accessHash }),
  z.object({ type: z.literal("channel"), channelId: numericId, accessHash }),
]);

const inputSchema = z.object({
  chat: chatSchema.describe("The chat to write to: type, the matching id field and accessHash, copied exactly from a list_dialogs item."),
  text: z.string().trim().min(1).max(4096).describe("Message text, sent exactly as written: no Markdown or HTML formatting. 1-4096 characters."),
  replyToId: z.number().int().positive().optional().describe("Id of a message in this chat to reply to, taken from get_messages. Omit to send a normal message."),
});

export class TelegramSendMessageTool extends Tool<typeof inputSchema> {
  constructor () {
    super({
      inputSchema,
      name: "send_message",
      title: "Send Telegram message",
      description: [
        "Send a text message to a Telegram chat on the user's behalf.",
        "Only chats allowed by the server's whitelist can be written to; other chats return an error.",
        "Always show the user the exact text and the chat, and get their confirmation before calling.",
        "",
        "To pick the chat, copy its fields from a list_dialogs item exactly as returned:",
        "type, accessHash and the id field that matches the type (userId, chatId or channelId; none for 'self').",
        "The text is sent as is: no Markdown or HTML formatting.",
        "To reply to a specific message, pass its id from get_messages as replyToId.",
        "",
        "Returns the sent message (id, date, text, ...).",
      ].join("\n"),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true, // clients ask the user before calling
        idempotentHint: false, // calling twice sends two messages
        openWorldHint: true,
      },
    });
  }

  public async handle({ chat, text, replyToId }: ToolInput<typeof inputSchema>): Promise<CallToolResult> {
    let peer: Api.TypeInputPeer;
    let chatId: string | null = null;
    
    switch (chat.type) {
    case "self": 
      peer = new Api.InputPeerSelf();
      break;
    case "chat": 
      chatId = chat.chatId;
      peer = new Api.InputPeerChat({ chatId: bigInt(chat.chatId) });
      break;
    case "user": 
      chatId = chat.userId;
      peer = new Api.InputPeerUser({ userId: bigInt(chat.userId), accessHash: bigInt(chat.accessHash) });
      break;
    case "channel":
      chatId = chat.channelId;
      peer = new Api.InputPeerChannel({ channelId: bigInt(chat.channelId), accessHash: bigInt(chat.accessHash) });
    }

    const isSelfChat = !!appConfig.WHITELIST.find((el) => el.type === "self" && chat.type === "self");
    const isChatAllowed = !!appConfig.WHITELIST.find((el) => el.type !== "self" && el.type === chat.type && el?.id === chatId);
    const isAllChatsAllowed = !!appConfig.WHITELIST.find((el) => el.type !== "self" && el.type === chat.type && el.id === "*");

    const isAllowed = isSelfChat || isChatAllowed || isAllChatsAllowed;

    if (!isAllowed) {
      logger.warn("send_message blocked by whitelist", { type: chat.type, chatId });
      throw new Error("Sending to this chat is not allowed: it is not in the server's whitelist.");
    }

    const message = await telegramService.sendMessage({ peer, text, replyToId });
    logger.info("Message sent", { type: chat.type, chatId, messageId: message.id });
    return { content: [{ type: "text", text: JSON.stringify(message) }] };
  }
}
