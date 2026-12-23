import { Api, TelegramClient, utils } from "teleproto";
import { SendMessageParams } from "teleproto/client/methods/messages";
import { StringSession } from "teleproto/sessions";

import { appConfig } from "../config.ts";
import { TelegramDialog } from "./models/dialog.ts";
import { TelegramMessage } from "./models/message.ts";
import { TelegramSearchResult } from "./models/search-result.ts";
import { 
  GetMessagesOptions, 
  ListDialogsOptions, 
  SearchAllMessagesOptions, 
  SendMessageOptions, 
  TelegramServiceOptions 
} from "./types.ts";
import { logger } from "../logger/index.ts";

class TelegramService {
  private readonly apiId: number;
  private readonly apiHash: string;
  private readonly session: string;

  private readonly maxDialogsLimit = 100;
  private readonly maxMessagesLimit = 100;

  private client: TelegramClient | undefined;

  constructor (options: TelegramServiceOptions) {
    this.apiId = options.apiId;
    this.apiHash = options.apiHash;
    this.session = options.session;
  }

  private getClient(): TelegramClient {
    if (!this.client) throw new Error("Telegram client is not connected");
    return this.client;
  }

  public async connectClient(): Promise<void> {
    if (!!this.client) throw new Error("Telegram client is already connected!");
    
    const client = new TelegramClient(new StringSession(this.session), this.apiId, this.apiHash, { connectionRetries: 5 });
    await client.connect();
    const isAuthorized = await client.checkAuthorization();

    if (!isAuthorized) throw new Error(`Telegram session is not authorized`);

    this.client = client;
    logger.info(`Connected Telegram client`);
  }

  public async disconnectClient(): Promise<void> {
    await this.getClient().disconnect();
    this.client = undefined;
    logger.warn(`Telegram client is disconnected`);
  }

  public async listDialogs(options: ListDialogsOptions = {}): Promise<TelegramDialog[]> {
    const safeLimit = Math.min(Math.max(1, options.limit ?? 20), this.maxDialogsLimit);
    const dialogs = await this.getClient().getDialogs({ ...options, limit: safeLimit });
    return dialogs.filter((d) => d.id !== undefined).map((d) => new TelegramDialog(d));
  }

  public async getMessages({ peer, options = {} }: GetMessagesOptions): Promise<TelegramMessage[]> {
    const limit = Math.min(Math.max(1, options.limit ?? 20), this.maxMessagesLimit);
    const messages = await this.getClient().getMessages(peer, { limit, offsetId: options.beforeId ?? 0, search: options.search || undefined });
    return messages.filter((m) => m instanceof Api.Message).map((m) => new TelegramMessage(m));
  }

  public async sendMessage(options: SendMessageOptions): Promise<TelegramMessage> {
    const params: SendMessageParams = { 
      message: options.text, 
      parseMode: false, 
      linkPreview: true 
    };
    
    if (options.replyToId) params.replyTo = options.replyToId;

    const message = await this.getClient().sendMessage(options.peer, params);
    return new TelegramMessage(message);
  }

  public async searchAllMessages({ search, options = {} }: SearchAllMessagesOptions): Promise<TelegramSearchResult[]> {
    const client = this.getClient();
    const limit = Math.min(Math.max(1, options.limit ?? 20), this.maxMessagesLimit);

    const response = await client.invoke(new Api.messages.SearchGlobal({
      limit,
      q: search,
      offsetId: 0,
      offsetRate: 0,
      minDate: options.afterDate ?? 0,
      maxDate: options.beforeDate ?? 0,
      offsetPeer: new Api.InputPeerEmpty(),
      filter: new Api.InputMessagesFilterEmpty(),
      usersOnly: options.chatType === "users" || undefined,
      groupsOnly: options.chatType === "groups" || undefined,
      broadcastsOnly: options.chatType === "channels" || undefined,
    }));

    if (response instanceof Api.messages.MessagesNotModified) return [];
    
    /** 
     * Raw invoke returns bare messages: sender / chat / inputChat are not linked yet.
     * Link them to the users and chats from the same response, the way teleproto's own message iterator does.
     * Keys must be marked peer ids (utils.getPeerId), because _finishInit looks entities up by them.
    */
    const entities = new Map([...response.users, ...response.chats].map((entity) => [utils.getPeerId(entity), entity]));

    return response.messages.filter((m) => m instanceof Api.Message).map((m) => {
      m._finishInit(client, entities, undefined); // _finishInit is teleproto-internal (underscore, may change without notice): re-check search after upgrading teleproto
      return new TelegramSearchResult(m);
    });
  }
}

export const telegramService = new TelegramService({
  apiId: appConfig.TELEGRAM_API_ID,
  apiHash: appConfig.TELEGRAM_API_HASH,
  session: appConfig.TELEGRAM_SESSION
});
