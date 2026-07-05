import { streamMessage } from "./streamMessage.js";

/**
 * Non-interactive smoke test.
 * One canned prompt, small token budget, exits 0 on success.
 */
async function main() {
  const generator = streamMessage(
    [{ role: "user", content: "What is 2 + 2? Answer in one short sentence." }],
    { maxTokens: 512 },
  );

  let text = "";
  let step = await generator.next();
  while (!step.done) {
    if (step.value.type === "text") {
      text += step.value.text;
      process.stdout.write(step.value.text);
    }
    step = await generator.next();
  }

  const result = step.value;
  console.log(
    `\n[usage: ${result.usage.inputTokens} in / ${result.usage.outputTokens} out]`,
  );

  if (!text.trim()) {
    console.error("SMOKE FAIL: empty response");
    process.exit(1);
  }
  console.log("SMOKE OK");
}

main().catch((err) => {
  console.error("SMOKE FAIL:", err instanceof Error ? err.message : err);
  process.exit(1);
});
