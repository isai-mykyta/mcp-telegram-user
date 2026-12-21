import bigInt from "big-integer";
import { Api } from "teleproto";

import { HIDDEN_USER_IDS } from "../constants.ts";

export type ChatRef = { type: "self" } 
  | { type: "chat"; chatId: string } 
  | { type: "user"; userId: string; accessHash: string } 
  | { type: "channel"; channelId: string; accessHash: string }

export const chatToPeer = (chat: ChatRef): Api.TypeInputPeer => {
  switch (chat.type) {
  case "self": 
    return new Api.InputPeerSelf();
  case "chat": 
    return new Api.InputPeerChat({ chatId: bigInt(chat.chatId) });
  case "user": 
    return new Api.InputPeerUser({ userId: bigInt(chat.userId), accessHash: bigInt(chat.accessHash) });
  case "channel": 
    return new Api.InputPeerChannel({ channelId: bigInt(chat.channelId), accessHash: bigInt(chat.accessHash) });
  }
};

export const getChatId = (chat: ChatRef): string | null => {
  switch (chat.type) {
  case "self": 
    return null;
  case "chat": 
    return chat.chatId;
  case "user": 
    return chat.userId;
  case "channel":
    return chat.channelId;
  }
};

export const isHiddenChat = (chat: { type: string | null; userId?: string | null }): boolean => {
  if (chat.type !== "user" || !chat.userId) return false;
  
  const userId = bigInt(chat.userId).toString();
  return HIDDEN_USER_IDS.includes(userId);
};
