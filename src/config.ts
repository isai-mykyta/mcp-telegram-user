import * as dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const appConfigSchema = z.object({
  HTTP_PORT: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.coerce.number().int().min(1).max(65535).default(3000)
  ),
});

export type AppConfig = z.infer<typeof appConfigSchema>;

const { error, data } = appConfigSchema.safeParse(process.env);

if (error) {
  throw new Error(`Invalid environment config:\n${z.prettifyError(error)}`);
}

export const appConfig: AppConfig = data;
