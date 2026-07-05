import type Anthropic from "@anthropic-ai/sdk";

/**
 * What every tool hands back. Always a string: the model reasons
 * over text, so text is the universal return type. isError is a
 * signal, not a crash — the model reads failures and adapts.
 */
export interface ToolResult {
  content: string;
  isError?: boolean;
}

/**
 * The contract every tool implements. Name, description, and
 * schema go to the API; run() stays on your machine.
 * The model decides. Your code executes.
 */
export interface Tool {
  name: string;
  description: string;
  inputSchema: Anthropic.Tool.InputSchema;
  run(input: Record<string, unknown>): Promise<ToolResult>;
}
