import type Anthropic from "@anthropic-ai/sdk";
import type { Tool } from "./types.js";
import { readFileTool } from "./readFile.js";
import { listFilesTool } from "./listFiles.js";

/**
 * The registry. Adding a tool to the system is one line here —
 * everything else (API params, lookup, execution) follows.
 */
export const allTools: Tool[] = [readFileTool, listFilesTool];

export function findTool(name: string): Tool | undefined {
  return allTools.find((tool) => tool.name === name);
}

/** Map our tools to the shape the Anthropic API expects. */
export function toApiTools(): Anthropic.Tool[] {
  return allTools.map((tool) => ({
    name: tool.name,
    description: tool.description,
    input_schema: tool.inputSchema,
  }));
}
