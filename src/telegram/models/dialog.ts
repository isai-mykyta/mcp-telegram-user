import { Api } from "teleproto";
import type { Dialog } from "teleproto/tl/custom/dialog.js";

import { TelegramDialogAddress } from "./dialog-address.ts";

export class TelegramDialog {
  public readonly id: string;
  public readonly name?: string;
  public readonly isUser: boolean;
  public readonly isGroup: boolean;
  public readonly isChannel: boolean;
  public readonly unreadCount: number;
  public readonly isCommunity: boolean;

  public readonly address: TelegramDialogAddress;
  public readonly lastMessageAt: string | null = null;

  constructor (data: Dialog<Api.Dialog | Api.DialogCommunity>) {
    this.name = data.name;
    this.isUser = data.isUser;
    this.isGroup = data.isGroup;
    this.isChannel = data.isChannel;
    this.id = data.id?.toString() || "";
    this.unreadCount = data.unreadCount;
    this.isCommunity = data.isCommunity;
    this.address = new TelegramDialogAddress(data.inputEntity);
    this.lastMessageAt = data.date ? new Date(data.date * 1000).toISOString() : null;
  }
}
