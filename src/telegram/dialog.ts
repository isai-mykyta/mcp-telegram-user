import { Api } from "teleproto";
import type { Dialog } from "teleproto/tl/custom/dialog.js";

export class TelegramDialog {
  public readonly id: string;
  public readonly name?: string;
  public readonly isUser: boolean;
  public readonly isGroup: boolean;
  public readonly isChannel: boolean;
  public readonly unreadCount: number;
  public readonly isCommunity: boolean;

  public readonly chatId: string | null = null;
  public readonly userId: string | null = null;
  public readonly channelId: string | null = null;
  public readonly accessHash: string | null = null;
  public readonly lastMessageAt: string | null = null;
  public readonly type: "self" | "chat" | "user" | "channel" | null = null;

  constructor (data: Dialog<Api.Dialog | Api.DialogCommunity>) {
    this.name = data.name;
    this.isUser = data.isUser;
    this.isGroup = data.isGroup;
    this.isChannel = data.isChannel;
    this.id = data.id?.toString() || "";
    this.unreadCount = data.unreadCount;
    this.isCommunity = data.isCommunity;
    this.lastMessageAt = data.date ? new Date(data.date * 1000).toISOString() : null;

    if (data.inputEntity instanceof Api.InputPeerSelf) {
      this.type = "self";
    } 
    
    if (data.inputEntity instanceof Api.InputPeerChat) {
      this.type = "chat";
      this.chatId = data.inputEntity.chatId.toString();
    } 
    
    if (data.inputEntity instanceof Api.InputPeerUser) {
      this.type = "user";
      this.userId = data.inputEntity.userId.toString();
      this.accessHash = data.inputEntity.accessHash.toString();
    }

    if (data.inputEntity instanceof Api.InputPeerChannel) {
      this.type = "channel";
      this.channelId = data.inputEntity.channelId.toString();
      this.accessHash = data.inputEntity.accessHash.toString();
    }
  }
}
