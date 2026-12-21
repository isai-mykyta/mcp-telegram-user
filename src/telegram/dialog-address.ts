import { Api } from "teleproto";

export class TelegramDialogAddress {
  public readonly type: "self" | "chat" | "user" | "channel" | null = null;
  public readonly chatId: string | null = null;
  public readonly userId: string | null = null;
  public readonly channelId: string | null = null;
  public readonly accessHash: string | null = null;

  constructor (inputEntity: Api.TypeInputPeer) {
    if (inputEntity instanceof Api.InputPeerSelf) {
      this.type = "self";
    } 
    
    if (inputEntity instanceof Api.InputPeerChat) {
      this.type = "chat";
      this.chatId = inputEntity.chatId.toString();
    } 
    
    if (inputEntity instanceof Api.InputPeerUser) {
      this.type = "user";
      this.userId = inputEntity.userId.toString();
      this.accessHash = inputEntity.accessHash.toString();
    }

    if (inputEntity instanceof Api.InputPeerChannel) {
      this.type = "channel";
      this.channelId = inputEntity.channelId.toString();
      this.accessHash = inputEntity.accessHash.toString();
    }
  }
}
