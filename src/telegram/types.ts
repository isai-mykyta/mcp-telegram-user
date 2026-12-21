import type { Api } from "teleproto";

export type TelegramServiceOptions = {
  apiId: number;
  apiHash: string;
  session: string;
}

export type ListDialogsOptions = {
  includeCommunities?: boolean; // Include community rows
  offsetDate?: number; // The offset date of last message of dialog to be used
  limit?: number; // How many dialogs to be retrieved as maximum
  offsetId?: number; // The message ID to be used as offset
}

export type GetMessagesOptions = {
  peer: Api.TypeInputPeer; // ready Telegram peer (id + access hash);
  options?: {
    limit?: number;    // How many messages to return, clamped to 1..100
    beforeId?: number; // Only messages older than this message id (exclusive); pagination cursor
    search?: string; // Text query: switches to server-side search (messages.search).
  }
}

export type SendMessageOptions = {
  peer: Api.TypeInputPeer;
  text: string;
  replyToId?: number;
}

export type SearchAllMessagesOptions = {
  search: string; // Text query, non-empty
  options?: {
    limit?: number;                                 // How many messages to return, clamped to 1..100
    chatType?: "users" | "groups" | "channels";     // Only private chats / groups / channels. Omit to search everywhere
    afterDate?: number;                             // Unix seconds: only messages newer than this
    beforeDate?: number;                            // Unix seconds: only messages older than this; pagination cursor
  }
}
