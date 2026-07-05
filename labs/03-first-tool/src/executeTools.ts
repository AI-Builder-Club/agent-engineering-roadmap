import type Anthropic from "@anthropic-ai/sdk";
import { findTool } from "./tools/index.js";

/**
 * Take the model's tool_use blocks, run them, and package the
 * results as ONE user message.
 *
 * Two details the API is strict about:
 * - tool_use_id links each result to the request it answers
 * - all results for a turn go back in a single user message
 */
export async function executeTools(
  toolUses: Anthropic.ToolUseBlock[],
): Promise<Anthropic.MessageParam> {
  const results: Anthropic.ToolResultBlockParam[] = await Promise.all(
    toolUses.map(async (toolUse) => {
      const tool = findTool(toolUse.name);

      if (!tool) {
        return {
          type: "tool_result" as const,
          tool_use_id: toolUse.id,
          content: `Unknown tool: ${toolUse.name}`,
          is_error: true,
        };
      }

      try {
        const result = await tool.run(
          toolUse.input as Record<string, unknown>,
        );
        return {
          type: "tool_result" as const,
          tool_use_id: toolUse.id,
          content: result.content,
          is_error: result.isError ?? false,
        };
      } catch (err) {
        return {
          type: "tool_result" as const,
          tool_use_id: toolUse.id,
          content: `Tool crashed: ${err instanceof Error ? err.message : String(err)}`,
          is_error: true,
        };
      }
    }),
  );

  // Tool results are sent with role "user": from the API's point
  // of view, your code is the user answering the model's request.
  return { role: "user", content: results };
}
