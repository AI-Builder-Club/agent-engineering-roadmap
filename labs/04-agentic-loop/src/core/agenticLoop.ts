import type Anthropic from "@anthropic-ai/sdk";
import { streamMessage } from "../services/api/streamMessage.js";
import { findTool, toApiTools } from "../tools/index.js";

/**
 * CORE LAYER.
 *
 * query() is the engine of the agent: a multi-step tool-calling
 * loop, packaged as an AsyncGenerator. It orchestrates the
 * communication layer (streamMessage) and tool execution. It
 * never touches the terminal — the UI is just one possible
 * consumer of its events.
 */

/** Asked before any non-read-only tool runs. Return false to block. */
export type PermissionCheck = (
  name: string,
  input: Record<string, unknown>,
) => Promise<boolean>;

export type LoopEvent =
  | { type: "text"; text: string }
  | {
      type: "tool_start";
      id: string;
      name: string;
      input: Record<string, unknown>;
    }
  | {
      type: "tool_done";
      id: string;
      name: string;
      result: string;
      isError: boolean;
    }
  | { type: "turn_complete"; turn: number }
  // The final event mirrors the generator's return value, so
  // for-await consumers (which never see return values) still
  // get the result.
  | { type: "done"; result: LoopResult };

export type TerminationReason = "completed" | "max_turns" | "error";

export interface LoopResult {
  messages: Anthropic.MessageParam[];
  terminationReason: TerminationReason;
  turns: number;
  usage: { inputTokens: number; outputTokens: number };
  errorMessage?: string;
}

export interface QueryOptions {
  messages: Anthropic.MessageParam[];
  systemPrompt?: string;
  /** Safety valve. A confused model must not loop forever. */
  maxTurns?: number;
  maxTokens?: number;
  canUseTool?: PermissionCheck;
}

export async function* query(
  options: QueryOptions,
): AsyncGenerator<LoopEvent, LoopResult> {
  const { systemPrompt, maxTurns = 10, maxTokens, canUseTool } = options;
  const messages: Anthropic.MessageParam[] = [...options.messages];
  const usage = { inputTokens: 0, outputTokens: 0 };
  let turns = 0;

  const finish = (
    terminationReason: TerminationReason,
    errorMessage?: string,
  ): LoopResult => ({
    messages,
    terminationReason,
    turns,
    usage,
    ...(errorMessage ? { errorMessage } : {}),
  });

  while (turns < maxTurns) {
    turns++;

    // 1. One API call via the communication layer.
    //    Forward its text chunks as our own events.
    let apiResult;
    try {
      const stream = streamMessage(messages, {
        system: systemPrompt,
        tools: toApiTools(),
        maxTokens,
      });
      let step = await stream.next();
      while (!step.done) {
        if (step.value.type === "text") {
          yield { type: "text", text: step.value.text };
        }
        step = await stream.next();
      }
      apiResult = step.value;
    } catch (err) {
      const result = finish(
        "error",
        err instanceof Error ? err.message : String(err),
      );
      yield { type: "done", result };
      return result;
    }

    // 2. The assistant message joins the conversation.
    messages.push({ role: "assistant", content: apiResult.message.content });
    usage.inputTokens += apiResult.usage.inputTokens;
    usage.outputTokens += apiResult.usage.outputTokens;

    // 3. stop_reason decides: "tool_use" means keep looping,
    //    anything else means the model considers itself done.
    if (apiResult.stopReason !== "tool_use") {
      yield { type: "turn_complete", turn: turns };
      const result = finish("completed");
      yield { type: "done", result };
      return result;
    }

    // 4. Execute the requested tools, forwarding tool events
    //    via yield* delegation, and append the results.
    const toolUses = apiResult.message.content.filter(
      (block): block is Anthropic.ToolUseBlock => block.type === "tool_use",
    );
    const toolResultMessage = yield* runTools(toolUses, canUseTool);
    messages.push(toolResultMessage);
    yield { type: "turn_complete", turn: turns };
  }

  const result = finish("max_turns");
  yield { type: "done", result };
  return result;
}

/**
 * Execute tool calls sequentially and build the single user
 * message that carries every result back to the model.
 *
 * Sequential on purpose: permission prompts arrive one at a
 * time, and failures point at exactly one tool. Parallelism is
 * a ten-line optimization for later, not a starting point.
 */
async function* runTools(
  toolUses: Anthropic.ToolUseBlock[],
  canUseTool?: PermissionCheck,
): AsyncGenerator<LoopEvent, Anthropic.MessageParam> {
  const results: Anthropic.ToolResultBlockParam[] = [];

  for (const toolUse of toolUses) {
    const input = toolUse.input as Record<string, unknown>;
    yield { type: "tool_start", id: toolUse.id, name: toolUse.name, input };

    const tool = findTool(toolUse.name);
    let content: string;
    let isError = false;

    if (!tool) {
      content = `Unknown tool: ${toolUse.name}`;
      isError = true;
    } else if (
      !tool.readOnly &&
      canUseTool &&
      !(await canUseTool(toolUse.name, input))
    ) {
      content = "The user denied permission for this tool call.";
      isError = true;
    } else {
      try {
        const result = await tool.run(input);
        content = result.content;
        isError = result.isError ?? false;
      } catch (err) {
        content = `Tool crashed: ${err instanceof Error ? err.message : String(err)}`;
        isError = true;
      }
    }

    yield {
      type: "tool_done",
      id: toolUse.id,
      name: toolUse.name,
      result: content,
      isError,
    };
    results.push({
      type: "tool_result",
      tool_use_id: toolUse.id,
      content,
      is_error: isError,
    });
  }

  return { role: "user", content: results };
}
