import type Anthropic from "@anthropic-ai/sdk";
import { getClient, MODEL, DEFAULT_MAX_TOKENS } from "./client.js";

/**
 * The communication layer from labs 01/02, extended in exactly
 * one way: it can now advertise tools to the model.
 */
export type StreamEvent =
  | { type: "message_start" }
  | { type: "text"; text: string }
  | { type: "tool_use_start"; id: string; name: string }
  | { type: "message_done" };

export interface StreamResult {
  message: Anthropic.Message;
  stopReason: Anthropic.Message["stop_reason"];
  usage: { inputTokens: number; outputTokens: number };
}

export interface StreamOptions {
  system?: string;
  maxTokens?: number;
  tools?: Anthropic.Tool[];
}

export async function* streamMessage(
  messages: Anthropic.MessageParam[],
  options: StreamOptions = {},
): AsyncGenerator<StreamEvent, StreamResult> {
  const client = getClient();

  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: options.maxTokens ?? DEFAULT_MAX_TOKENS,
    system:
      options.system ??
      "You are a coding assistant running in the user's project directory. Use the available tools to inspect files before answering questions about them.",
    messages,
    ...(options.tools && options.tools.length > 0
      ? { tools: options.tools }
      : {}),
  });

  yield { type: "message_start" };

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      yield { type: "text", text: event.delta.text };
    } else if (
      event.type === "content_block_start" &&
      event.content_block.type === "tool_use"
    ) {
      yield {
        type: "tool_use_start",
        id: event.content_block.id,
        name: event.content_block.name,
      };
    }
  }

  yield { type: "message_done" };

  const message = await stream.finalMessage();

  return {
    message,
    stopReason: message.stop_reason,
    usage: {
      inputTokens: message.usage.input_tokens,
      outputTokens: message.usage.output_tokens,
    },
  };
}
