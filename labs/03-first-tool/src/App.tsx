import { useRef, useState } from "react";
import { Box, Text, useApp, useInput } from "ink";
import type Anthropic from "@anthropic-ai/sdk";
import { streamMessage } from "./streamMessage.js";
import { executeTools } from "./executeTools.js";
import { toApiTools } from "./tools/index.js";
import { MODEL } from "./client.js";
import { Spinner } from "./components/Spinner.js";

type LogEntry =
  | { kind: "user"; text: string }
  | { kind: "assistant"; text: string }
  | { kind: "tool"; text: string };

/**
 * The UI from lab 02 plus the tool-calling loop.
 *
 * The loop lives right here in the component for now — call the
 * API, execute any requested tools, send results back, repeat
 * until the model stops asking. Lab 04 extracts it into a core
 * layer; this lab keeps it visible so you can watch the protocol.
 */
export function App() {
  const { exit } = useApp();

  const [log, setLog] = useState<LogEntry[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [usage, setUsage] = useState({ in: 0, out: 0 });
  const [errorText, setErrorText] = useState("");

  const messagesRef = useRef<Anthropic.MessageParam[]>([]);

  useInput((input, key) => {
    if (key.ctrl && (input === "c" || input === "d")) {
      exit();
      return;
    }
    if (isLoading) return;

    if (key.return) {
      const text = inputValue.trim();
      if (text) {
        setInputValue("");
        void runTurn(text);
      }
      return;
    }
    if (key.backspace || key.delete) {
      setInputValue((prev) => prev.slice(0, -1));
      return;
    }
    if (input && !key.ctrl && !key.meta) {
      setInputValue((prev) => prev + input);
    }
  });

  async function runTurn(text: string) {
    setErrorText("");
    setLog((prev) => [...prev, { kind: "user", text }]);
    messagesRef.current = [
      ...messagesRef.current,
      { role: "user", content: text },
    ];
    setIsLoading(true);

    try {
      // The agentic loop: keep calling the API until the model
      // stops requesting tools.
      while (true) {
        setStreamingText("");
        const generator = streamMessage(messagesRef.current, {
          tools: toApiTools(),
        });

        let fullText = "";
        let step = await generator.next();
        while (!step.done) {
          if (step.value.type === "text") {
            fullText += step.value.text;
            setStreamingText(fullText);
          }
          step = await generator.next();
        }

        const result = step.value;
        messagesRef.current = [
          ...messagesRef.current,
          { role: "assistant", content: result.message.content },
        ];
        if (fullText) {
          setLog((prev) => [...prev, { kind: "assistant", text: fullText }]);
        }
        setStreamingText("");
        setUsage((prev) => ({
          in: prev.in + result.usage.inputTokens,
          out: prev.out + result.usage.outputTokens,
        }));

        // stop_reason drives the loop. "tool_use" means the model
        // is paused, waiting for results. Anything else means done.
        if (result.stopReason !== "tool_use") break;

        const toolUses = result.message.content.filter(
          (block): block is Anthropic.ToolUseBlock => block.type === "tool_use",
        );
        for (const toolUse of toolUses) {
          setLog((prev) => [
            ...prev,
            {
              kind: "tool",
              text: `${toolUse.name} ${JSON.stringify(toolUse.input)}`,
            },
          ]);
        }

        const toolResultMessage = await executeTools(toolUses);
        messagesRef.current = [...messagesRef.current, toolResultMessage];
      }
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
      setStreamingText("");
    }
  }

  return (
    <Box flexDirection="column" padding={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">
          Mini Agent
        </Text>
        <Text dimColor>
          {" "}
          ({MODEL}) — tools: read_file, list_files. Ctrl+C to quit
        </Text>
      </Box>

      {log.map((entry, i) => (
        <Box key={i} marginBottom={entry.kind === "tool" ? 0 : 1}>
          {entry.kind === "user" && <Text color="green">{"> " + entry.text}</Text>}
          {entry.kind === "assistant" && <Text>{entry.text}</Text>}
          {entry.kind === "tool" && (
            <Text dimColor>
              {"  "}
              <Text color="green">✓</Text> {entry.text}
            </Text>
          )}
        </Box>
      ))}

      {isLoading && !streamingText && <Spinner />}
      {streamingText && (
        <Box marginBottom={1}>
          <Text>{streamingText}</Text>
        </Box>
      )}

      {errorText && (
        <Box marginBottom={1}>
          <Text color="red">{errorText}</Text>
        </Box>
      )}

      {usage.in + usage.out > 0 && (
        <Box>
          <Text dimColor>
            tokens: {usage.in} in / {usage.out} out
          </Text>
        </Box>
      )}

      {!isLoading && (
        <Box>
          <Text color="green" bold>
            {"> "}
          </Text>
          <Text>{inputValue}</Text>
          <Text color="gray">█</Text>
        </Box>
      )}
    </Box>
  );
}
