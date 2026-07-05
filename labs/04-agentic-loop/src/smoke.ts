import { query } from "./core/agenticLoop.js";

/**
 * Non-interactive smoke test. Proves the whole stack without a
 * terminal UI: query() runs a real multi-step loop, calls a real
 * tool against the bundled sample file, and terminates cleanly.
 *
 * Also demonstrates the second way to consume the generator:
 * explicit next() calls, which expose the RETURN value that
 * for-await consumers get via the "done" event instead.
 */
async function main() {
  const loop = query({
    messages: [
      {
        role: "user",
        content:
          "Use the read_file tool to read sample/haiku.txt, then tell me exactly how many lines it contains.",
      },
    ],
    maxTokens: 512,
    // Deny anything that writes. The smoke prompt only needs reads.
    canUseTool: async () => false,
  });

  let toolCalls = 0;
  let step = await loop.next();
  while (!step.done) {
    const event = step.value;
    if (event.type === "text") {
      process.stdout.write(event.text);
    } else if (event.type === "tool_start") {
      toolCalls++;
      console.log(`\n[tool] ${event.name} ${JSON.stringify(event.input)}`);
    } else if (event.type === "tool_done" && event.isError) {
      console.log(`[tool error] ${event.result}`);
    }
    step = await loop.next();
  }

  const result = step.value;
  console.log(
    `\n\n[turns: ${result.turns}, reason: ${result.terminationReason}, ` +
      `tokens: ${result.usage.inputTokens} in / ${result.usage.outputTokens} out]`,
  );

  if (result.terminationReason !== "completed") {
    console.error(`SMOKE FAIL: terminated with ${result.terminationReason}`);
    process.exit(1);
  }
  if (toolCalls < 1) {
    console.error("SMOKE FAIL: no tool call was made");
    process.exit(1);
  }
  console.log("SMOKE OK");
}

main().catch((err) => {
  console.error("SMOKE FAIL:", err instanceof Error ? err.message : err);
  process.exit(1);
});
