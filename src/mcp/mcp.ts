import { McpServer as ModelContextProtocolServer } from "@modelcontextprotocol/server";

import { Tool } from "./tool.ts";

export type McpServerOptions = {
  name: string;
  version: string;
  tools: Tool[];
}

export abstract class McpServer {
  public readonly name: string;
  public readonly version: string;
  public readonly server: ModelContextProtocolServer;

  constructor (options: McpServerOptions) {
    this.name = options.name;
    this.version = options.version;
    this.server = new ModelContextProtocolServer({ name: this.name, version: this.version });
    
    options.tools.forEach((tool) => this.registerTool(tool));
  }

  protected registerTool(tool: Tool): void {
    const { name, title, description, inputSchema, annotations } = tool;
    this.server.registerTool(name, { title, description, inputSchema, annotations }, (args) => tool.exec(args));
  }
}
