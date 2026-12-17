import { CallToolResult, StandardSchemaWithJSON, ToolAnnotations } from "@modelcontextprotocol/server";

import { logger } from "../logger/index.ts";

export type ToolArgs<S extends StandardSchemaWithJSON = StandardSchemaWithJSON> = {
  name: string;
  title?: string;
  description: string;
  inputSchema: S;
  annotations?: ToolAnnotations;
}

export type ToolInput<S extends StandardSchemaWithJSON> = StandardSchemaWithJSON.InferOutput<S>;

export abstract class Tool<S extends StandardSchemaWithJSON = StandardSchemaWithJSON> {
  public readonly name: string;
  public readonly title?: string;
  public readonly inputSchema: S;
  public readonly description: string;
  public readonly annotations?: ToolAnnotations;

  constructor (options: ToolArgs<S>) {
    this.name = options.name;
    this.title = options.title;
    this.description = options.description;
    this.inputSchema = options.inputSchema;
    this.annotations = options.annotations;
  }

  public abstract handle(args: ToolInput<S>): Promise<CallToolResult>;

  public async exec(args: ToolInput<S>): Promise<CallToolResult> {
    try {
      return await this.handle(args);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error(`Tool ${this.name} failed`, { message });
      return { isError: true, content: [{ type: "text", text: `${this.name} failed: ${message}` }] };
    }
  }
}
