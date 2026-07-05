import type Anthropic from "@anthropic-ai/sdk";
import { getClient, MODEL, DEFAULT_MAX_TOKENS } from "./client.js";

/**
 * The events our communication layer emits.
 * Consumers only ever see these — never raw SDK events.
 * That indirection is the whole point: swap providers later,
 * keep every layer above this one untouched.
 */
export type StreamEvent =
  | { type: "message_start" }
  | { type: "text"; text: string }
  | { type: "tool_use_start"; id: string; name: string }
  | { type: "message_done" };

export interface StreamResult {
  /** The complete assistant message, assembled by the SDK. */
  message: Anthropic.Message;
  stopReason: Anthropic.Message["stop_reason"];
  usage: { inputTokens: number; outputTokens: number };
}

export interface StreamOptions {
  system?: string;
  maxTokens?: number;
}

/**
 * One API call, streamed.
 *
 * Yields StreamEvents as chunks arrive, then RETURNS the full
 * StreamResult. The yield/return split matters: events are for
 * real-time display, the return value is for conversation state.
 */
export async function* streamMessage(
  messages: Anthropic.MessageParam[],
  options: StreamOptions = {},
): AsyncGenerator<StreamEvent, StreamResult> {
  const client = getClient();

  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: options.maxTokens ?? DEFAULT_MAX_TOKENS,
    system: options.system ?? "You are a helpful coding assistant.",
    messages,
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

  // The SDK accumulated every delta for us. No manual JSON stitching.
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
