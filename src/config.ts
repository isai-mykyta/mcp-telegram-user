import * as dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const appConfigSchema = z.object({
  HTTP_PORT: z.preprocess((value) => value === "" ? undefined : value, z.coerce.number().int().min(1).max(65535).default(3000)),
  TELEGRAM_API_ID: z.coerce.number().int().positive(),
  TELEGRAM_SESSION: z.string().trim().min(1),
  TELEGRAM_API_HASH: z.string().trim().min(1),
  MCP_SERVER_NAME: z.string().trim().min(1),
  MCP_SERVER_VERSION: z.string().trim().regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, "Expected a semver version, e.g. 0.0.1"),
});

export type AppConfig = z.infer<typeof appConfigSchema>;

const { error, data } = appConfigSchema.safeParse(process.env);

if (error) {
  throw new Error(`Invalid environment config:\n${z.prettifyError(error)}`);
}

export const appConfig: AppConfig = data;
