import { Api, TelegramClient } from "teleproto";
import { StringSession } from "teleproto/sessions";

import { TelegramDialog } from "./dialog.ts";
import { TelegramMessage } from "./message.ts";
import { appConfig } from "../config.ts";
import { GetMessagesOptions, ListDialogsOptions, TelegramServiceOptions } from "./types.ts";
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
    const offsetId = options.beforeId ?? 0;
    const limit = Math.min(Math.max(1, options.limit ?? 20), this.maxMessagesLimit);
    const messages = await this.getClient().getMessages(peer, { limit, offsetId });
    return messages.filter((m) => m instanceof Api.Message).map((m) => new TelegramMessage(m));
  }
}

export const telegramService = new TelegramService({
  apiId: appConfig.TELEGRAM_API_ID,
  apiHash: appConfig.TELEGRAM_API_HASH,
  session: appConfig.TELEGRAM_SESSION
});
