import type Anthropic from "@anthropic-ai/sdk";
import type { Tool } from "./types.js";
import { readFileTool } from "./readFile.js";
import { listFilesTool } from "./listFiles.js";
import { editFileTool } from "./editFile.js";

export const allTools: Tool[] = [readFileTool, listFilesTool, editFileTool];

export function findTool(name: string): Tool | undefined {
  return allTools.find((tool) => tool.name === name);
}

export function toApiTools(): Anthropic.Tool[] {
  return allTools.map((tool) => ({
    name: tool.name,
    description: tool.description,
    input_schema: tool.inputSchema,
  }));
}
