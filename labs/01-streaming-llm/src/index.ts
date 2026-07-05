import { streamMessage } from "./streamMessage.js";

/**
 * Minimal consumer of the streaming layer.
 *
 * Note the explicit while loop instead of for-await:
 * for-await discards a generator's RETURN value. The while
 * pattern gives us both the yielded events (chunks) and the
 * returned StreamResult (usage, stop reason).
 */
async function main() {
  const prompt =
    process.argv.slice(2).join(" ") ||
    "Explain in two sentences why terminal coding agents stream their responses.";

  console.log(`> ${prompt}\n`);

  const generator = streamMessage([{ role: "user", content: prompt }]);
  let step = await generator.next();

  while (!step.done) {
    const event = step.value;
    switch (event.type) {
      case "text":
        process.stdout.write(event.text);
        break;
      case "tool_use_start":
        process.stdout.write(`\n[tool requested: ${event.name}]\n`);
        break;
    }
    step = await generator.next();
  }

  const result = step.value;
  console.log(
    `\n\n[${result.usage.inputTokens} tokens in / ${result.usage.outputTokens} out, stop: ${result.stopReason}]`,
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
