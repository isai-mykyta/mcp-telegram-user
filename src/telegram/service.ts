import { TelegramClient } from "teleproto";
import { StringSession } from "teleproto/sessions";

import { TelegramDialog } from "./dialog.ts";
import { appConfig } from "../config.ts";
import { logger } from "../logger/index.ts";

type TelegramServiceOptions = {
  apiId: number;
  apiHash: string;
  session: string;
}

type ListDialogsOptions = {
  includeCommunities?: boolean; // Include community rows
  offsetDate?: number; // The offset date of last message of dialog to be used
  limit?: number; // How many dialogs to be retrieved as maximum
  offsetId?: number; // The message ID to be used as offset
}

class TelegramService {
  private readonly apiId: number;
  private readonly apiHash: string;
  private readonly session: string;
  private readonly maxDialogsLimit = 100;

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
    const limit = options.limit ?? 20;
    const safeLimit = Math.min(Math.max(1, limit), this.maxDialogsLimit);
    const dialogs = await this.getClient().getDialogs({ ...options, limit: safeLimit });
    return dialogs.filter((d) => d.id !== undefined).map((d) => new TelegramDialog(d));
  }
}

export const telegramService = new TelegramService({
  apiId: appConfig.TELEGRAM_API_ID,
  apiHash: appConfig.TELEGRAM_API_HASH,
  session: appConfig.TELEGRAM_SESSION
});
