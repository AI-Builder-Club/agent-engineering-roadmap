import { useEffect, useState } from "react";
import { Box, Text, render, useApp } from "ink";
import { streamMessage } from "./streamMessage.js";
import { missingKeyMessage } from "./client.js";
import { Spinner } from "./components/Spinner.js";

/**
 * Non-interactive smoke test: mounts a real Ink component,
 * runs one canned prompt through the stream, renders the text,
 * then exits. Proves UI + communication layer work together.
 */

if (!process.env.ANTHROPIC_API_KEY) {
  console.error(missingKeyMessage());
  process.exit(1);
}

let responseText = "";
let failure: string | null = null;

function SmokeApp() {
  const { exit } = useApp();
  const [text, setText] = useState("");
  const [running, setRunning] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const generator = streamMessage(
          [
            {
              role: "user",
              content: "What is 2 + 2? Answer in one short sentence.",
            },
          ],
          { maxTokens: 512 },
        );
        let full = "";
        let step = await generator.next();
        while (!step.done) {
          if (step.value.type === "text") {
            full += step.value.text;
            setText(full);
          }
          step = await generator.next();
        }
        responseText = full;
      } catch (err) {
        failure = err instanceof Error ? err.message : String(err);
      } finally {
        setRunning(false);
        exit();
      }
    })();
  }, []);

  return (
    <Box flexDirection="column">
      {running && !text ? <Spinner label="Smoke test..." /> : null}
      {text ? <Text>{text}</Text> : null}
    </Box>
  );
}

const instance = render(<SmokeApp />);
await instance.waitUntilExit();

if (failure) {
  console.error("SMOKE FAIL:", failure);
  process.exit(1);
}
if (!responseText.trim()) {
  console.error("SMOKE FAIL: empty response");
  process.exit(1);
}
console.log("SMOKE OK");
