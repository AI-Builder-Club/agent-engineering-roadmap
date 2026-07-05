import type Anthropic from "@anthropic-ai/sdk";
import { streamMessage } from "./streamMessage.js";
import { executeTools } from "./executeTools.js";
import { toApiTools } from "./tools/index.js";

/**
 * Non-interactive smoke test: one canned prompt that forces a
 * real tool call against the bundled sample file, then verifies
 * the round trip completed.
 */
async function main() {
  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content:
        "Use the read_file tool to read sample/haiku.txt, then tell me exactly how many lines it contains.",
    },
  ];

  let toolCalls = 0;
  let finalText = "";

  for (let turn = 0; turn < 5; turn++) {
    const generator = streamMessage(messages, {
      tools: toApiTools(),
      maxTokens: 512,
    });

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
    messages.push({ role: "assistant", content: result.message.content });

    if (result.stopReason !== "tool_use") {
      finalText = text;
      break;
    }

    const toolUses = result.message.content.filter(
      (block): block is Anthropic.ToolUseBlock => block.type === "tool_use",
    );
    for (const toolUse of toolUses) {
      toolCalls++;
      console.log(`\n[tool] ${toolUse.name} ${JSON.stringify(toolUse.input)}`);
    }
    messages.push(await executeTools(toolUses));
  }

  console.log(`\n\n[tool calls: ${toolCalls}]`);

  if (toolCalls < 1) {
    console.error("SMOKE FAIL: no tool call was made");
    process.exit(1);
  }
  if (!finalText.trim()) {
    console.error("SMOKE FAIL: no final answer");
    process.exit(1);
  }
  console.log("SMOKE OK");
}

main().catch((err) => {
  console.error("SMOKE FAIL:", err instanceof Error ? err.message : err);
  process.exit(1);
});
