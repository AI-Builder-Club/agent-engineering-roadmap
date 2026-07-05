import Anthropic from "@anthropic-ai/sdk";

// Swap to "claude-sonnet-5" for cheaper runs.
export const MODEL = "claude-opus-4-8";
export const DEFAULT_MAX_TOKENS = 4096;

let clientInstance: Anthropic | null = null;

/**
 * One shared client for the whole process.
 * Fails loudly and early when the API key is missing.
 */
export function getClient(): Anthropic {
  if (!clientInstance) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.error(
        [
          "Error: ANTHROPIC_API_KEY is not set.",
          "",
          "Get a key at https://console.anthropic.com, then run:",
          "  export ANTHROPIC_API_KEY=sk-ant-...",
        ].join("\n"),
      );
      process.exit(1);
    }
    clientInstance = new Anthropic({ apiKey });
  }
  return clientInstance;
}
