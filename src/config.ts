import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import * as dotenv from "dotenv";
import { z } from "zod";

import { logger } from "./logger/index.ts";

dotenv.config({ quiet: true });

const envSchema = z.object({
  HTTP_PORT: z.preprocess((value) => value === "" ? undefined : value, z.coerce.number().int().min(1).max(65535).default(3000)),
  TELEGRAM_API_ID: z.coerce.number().int().positive(),
  TELEGRAM_SESSION: z.string().trim().min(1),
  TELEGRAM_API_HASH: z.string().trim().min(1),
  MCP_SERVER_NAME: z.string().trim().min(1),
  MCP_SERVER_VERSION: z.string().trim().regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, "Expected a semver version, e.g. 0.0.1"),
  MCP_PATH_SECRET: z.string().trim().regex(/^[0-9a-f]{32,}$/i, "Expected at least 32 hex characters, e.g. from `openssl rand -hex 32`"),
});

const whitelistId = z.union([z.literal("*"), z.string().regex(/^\d+$/, "Expected a numeric id or \"*\"")]);
const note = z.string().optional();

const whitelistEntrySchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("self"), note }), // saved messages, has no id
  z.object({ type: z.literal("chat"), id: whitelistId, note }),
  z.object({ type: z.literal("user"), id: whitelistId, note }),
  z.object({ type: z.literal("channel"), id: whitelistId, note }),
]);

const whitelistSchema = z.array(whitelistEntrySchema);

export type WhitelistEntry = z.infer<typeof whitelistEntrySchema>;
export type AppConfig = z.infer<typeof envSchema> & { WHITELIST: WhitelistEntry[] };

const WHITELIST_PATH = resolve(process.cwd(), "whitelist.json");

const loadWhitelist = (path: string): WhitelistEntry[] => {
  if (!existsSync(path)) {
    logger.warn("Whitelist file not found, sending messages is disabled", { path });
    return [];
  }

  let json: unknown;

  try {
    json = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw new Error(`Invalid JSON in ${path}: ${(error as Error).message}`);
  }

  const { error, data } = whitelistSchema.safeParse(json);

  if (error) {
    throw new Error(`Invalid whitelist in ${path}:\n${z.prettifyError(error)}`);
  }

  return data;
};

const { error, data } = envSchema.safeParse(process.env);

if (error) {
  throw new Error(`Invalid environment config:\n${z.prettifyError(error)}`);
}

export const appConfig: AppConfig = { ...data, WHITELIST: loadWhitelist(WHITELIST_PATH) };
