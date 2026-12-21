import { Api, utils } from "teleproto";

import { TelegramDialogAddress } from "./dialog-address.ts";
import { TelegramMessage } from "./message.ts";

export class TelegramSearchResult {
  public readonly chatName: string | null;
  public readonly address: TelegramDialogAddress;
  public readonly message: TelegramMessage;

  constructor (message: Api.Message) {
    this.chatName = message.chat ? utils.getDisplayName(message.chat) || null : null;
    this.address = new TelegramDialogAddress(message.inputChat);
    this.message = new TelegramMessage(message);
  }
}
