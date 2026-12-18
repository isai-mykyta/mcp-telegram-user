# mcp-telegram-user

A remote [MCP](https://modelcontextprotocol.io) server that connects Claude to a personal Telegram account.
Claude can list your chats, read messages and send messages to chats you allow.

It logs in as **your user account** over MTProto (via [teleproto](https://www.npmjs.com/package/teleproto)), not as a bot.

## Tools

| Tool | Description |
|---|---|
| `list_dialogs` | Your chats, most recently active first, with unread counts. Paginated. |
| `get_messages` | Messages of one chat, newest first. Paginated. Does not mark anything as read. |
| `send_message` | Sends a text message (optionally as a reply). Only to chats in `whitelist.json`; Claude asks for confirmation first. |

## Requirements

- Node.js 26
- Telegram API credentials: create an app at [my.telegram.org](https://my.telegram.org) → API development tools

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable | Description |
|---|---|
| `HTTP_PORT` | Port to listen on (default `3000`) |
| `MCP_SERVER_NAME`, `MCP_SERVER_VERSION` | Name and semver version reported to MCP clients |
| `MCP_PATH_SECRET` | Secret part of the MCP URL, at least 32 hex characters: `openssl rand -hex 32` |
| `TELEGRAM_API_ID`, `TELEGRAM_API_HASH` | From my.telegram.org |
| `TELEGRAM_SESSION` | Session string, see below |

Log in to Telegram and put the printed string into `TELEGRAM_SESSION`:

```bash
npm run login
```

> The session string gives full access to your Telegram account. Never commit or share it.
> Use a separate session for every machine and never run two processes with the same one.

Create `whitelist.json` in the project root with the chats `send_message` may write to:

```json
[
  { "type": "self", "note": "Saved Messages" },
  { "type": "user", "id": "123456789", "note": "Alex" },
  { "type": "channel", "id": "1234567890", "note": "work chat" }
]
```

`type` is `self`, `user`, `chat` (basic group) or `channel` (channels and supergroups). `id` is the chat's
`userId` / `chatId` / `channelId` from `list_dialogs`, or `"*"` for all chats of that type. `note` is optional.
Without the file, sending is disabled. Avoid `"*"` for `channel`: it allows every group you can write to.

## Run

```bash
npm run dev      # development, restarts on changes
npm run build    # compile to dist/
npm start        # run the build
```

The MCP endpoint is `http://localhost:<HTTP_PORT>/mcp/<MCP_PATH_SECRET>` (Streamable HTTP).
Any other path, including a wrong secret, returns 404. `GET /health` returns `OK`.

To try it locally, use the MCP Inspector (transport: Streamable HTTP):

```bash
npx @modelcontextprotocol/inspector
```

## Connect to Claude

Claude reaches the server from the internet, so deploy it behind HTTPS (for example a small VM with
[Caddy](https://caddyserver.com) as a reverse proxy), then add a custom connector in Claude
(Settings → Connectors) with the URL `https://<your-host>/mcp/<MCP_PATH_SECRET>`.

When Claude asks to run `send_message`, allow it once rather than always: messages from chats Claude
reads could try to make it send something. Keep the whitelist short.
