import { McpServer as ModelContextProtocolServer, StandardSchemaWithJSON, ToolAnnotations, ToolCallback } from "@modelcontextprotocol/server";

export type McpServerOptions = {
  name: string;
  version: string;
}

export type Tool = {
  name: string;
  description: string;
  inputSchema: StandardSchemaWithJSON;
  annotations?: ToolAnnotations;
  handler: ToolCallback<StandardSchemaWithJSON>;
}

export abstract class McpServer {
  public readonly name: string;
  public readonly version: string;
  public readonly server: ModelContextProtocolServer;

  constructor (options: McpServerOptions, tools: Tool[]) {
    this.name = options.name;
    this.version = options.version;
    this.server = new ModelContextProtocolServer({ name: this.name, version: this.version });

    if (tools.length) tools.forEach(tool => this.registerTool(tool));
  }

  private registerTool(tool: Tool): void {
    const { name, handler, ...config } = tool;
    this.server.registerTool(name, config, handler);
  }
}
