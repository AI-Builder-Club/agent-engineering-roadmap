import type Anthropic from "@anthropic-ai/sdk";

export interface ToolResult {
  content: string;
  isError?: boolean;
}

/**
 * The tool contract. readOnly matters now: read-only tools run
 * without asking, write tools go through the permission check
 * the consumer provides. The tool declares what it is; the
 * policy lives outside the tool.
 */
export interface Tool {
  name: string;
  description: string;
  inputSchema: Anthropic.Tool.InputSchema;
  readOnly: boolean;
  run(input: Record<string, unknown>): Promise<ToolResult>;
}
