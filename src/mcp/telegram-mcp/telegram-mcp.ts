import { appConfig } from "../../config.ts";
import { McpServer } from "../mcp.ts";
import { 
  TelegramGetMessagesTool, 
  TelegramListDialogsTool , 
  TelegramPingTool, 
  TelegramSendMessageTool 
} from "./tools/index.ts";

export class TelegramUserMcpServer extends McpServer {
  constructor () {
    super({ 
      name: appConfig.MCP_SERVER_NAME, 
      version: appConfig.MCP_SERVER_VERSION,
      tools: [
        new TelegramPingTool(), 
        new TelegramListDialogsTool(), 
        new TelegramGetMessagesTool(),
        new TelegramSendMessageTool(),
      ] 
    }); 
  }
}
