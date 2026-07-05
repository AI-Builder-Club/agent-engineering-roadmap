import Anthropic from "@anthropic-ai/sdk";

// Swap to "claude-sonnet-5" for cheaper runs.
export const MODEL = "claude-opus-4-8";
export const DEFAULT_MAX_TOKENS = 4096;

let clientInstance: Anthropic | null = null;

export function missingKeyMessage(): string {
  return [
    "Error: ANTHROPIC_API_KEY is not set.",
    "",
    "Get a key at https://console.anthropic.com, then run:",
    "  export ANTHROPIC_API_KEY=sk-ant-...",
  ].join("\n");
}

/**
 * One shared client for the whole process.
 */
export function getClient(): Anthropic {
  if (!clientInstance) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(missingKeyMessage());
    }
    clientInstance = new Anthropic({ apiKey });
  }
  return clientInstance;
}
