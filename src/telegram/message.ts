import { Api, utils } from "teleproto";

export class TelegramMessage {
  public readonly id: number;
  public readonly date: string;
  public readonly text: string;
  public readonly isOutgoing: boolean;
  public readonly media: string | null;
  public readonly fromId: string | null;
  public readonly fromName: string | null;
  public readonly replyToMsgId: number | null;

  constructor (message: Api.Message) {
    this.id = message.id;
    this.text = message.message ?? "";
    this.isOutgoing = message.out ?? false;
    this.replyToMsgId = message.replyToMsgId ?? null;
    this.fromId = message.senderId?.toString() ?? null;
    this.date = new Date(message.date * 1000).toISOString();
    this.fromName = message.sender ? utils.getDisplayName(message.sender) || null : null;
    this.media = message.media ? message.media.className.replace(/^MessageMedia/, "").toLowerCase() : null;
  }
}
