import { createInterface } from "node:readline/promises";

import * as dotenv from "dotenv";
import { TelegramClient } from "teleproto";
import { StringSession } from "teleproto/sessions";

dotenv.config({ quiet: true });

const TELEGRAM_API_ID = process.env.TELEGRAM_API_ID!;
const TELEGRAM_API_HASH = process.env.TELEGRAM_API_HASH!;

if (!TELEGRAM_API_ID || !TELEGRAM_API_HASH) throw new Error("Invalid Telegram data provided");

const rl = createInterface({ input: process.stdin, output: process.stdout });
const client = new TelegramClient(new StringSession(""), Number(TELEGRAM_API_ID), TELEGRAM_API_HASH, { connectionRetries: 5 });

await client.start({
  phoneNumber: () => rl.question("Phone: "),
  password: () => rl.question("2FA password: "),
  phoneCode: (_, info) => rl.question(`Code (${info?.type}): `),
  emailAddress: () => rl.question("Login email: "),
  emailVerification: () => rl.question("Email code: "),
  onError: console.error,
});

console.log(client.session.save());
await client.disconnect();
rl.close();
