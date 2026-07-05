import { useRef, useState } from "react";
import { Box, Text, useApp, useInput } from "ink";
import type Anthropic from "@anthropic-ai/sdk";
import { streamMessage } from "./streamMessage.js";
import { MODEL } from "./client.js";
import { Spinner } from "./components/Spinner.js";

interface ChatEntry {
  role: "user" | "assistant";
  text: string;
}

/**
 * The interaction layer.
 *
 * This component owns UI state and keyboard input, nothing else.
 * It consumes the streamMessage async generator and turns events
 * into state updates. It never imports the Anthropic client.
 */
export function App() {
  const { exit } = useApp();

  // Rendering state — changes redraw the terminal.
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [usage, setUsage] = useState<{ in: number; out: number } | null>(null);
  const [errorText, setErrorText] = useState("");

  // Non-rendering state — the API conversation history.
  // A ref, not state: async closures always need the latest value,
  // and history changes should not trigger extra re-renders.
  const messagesRef = useRef<Anthropic.MessageParam[]>([]);

  useInput((input, key) => {
    if (key.ctrl && (input === "c" || input === "d")) {
      exit();
      return;
    }
    if (isLoading) return; // gate: no typing while streaming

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
    setEntries((prev) => [...prev, { role: "user", text }]);
    messagesRef.current = [
      ...messagesRef.current,
      { role: "user", content: text },
    ];
    setIsLoading(true);
    setStreamingText("");

    try {
      const generator = streamMessage(messagesRef.current);
      let fullText = "";
      let step = await generator.next();

      while (!step.done) {
        if (step.value.type === "text") {
          fullText += step.value.text;
          setStreamingText(fullText); // state change → re-render → live text
        }
        step = await generator.next();
      }

      const result = step.value;
      messagesRef.current = [
        ...messagesRef.current,
        { role: "assistant", content: result.message.content },
      ];
      setEntries((prev) => [...prev, { role: "assistant", text: fullText }]);
      setUsage({ in: result.usage.inputTokens, out: result.usage.outputTokens });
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
        <Text dimColor> ({MODEL}) — Enter to send, Ctrl+C to quit</Text>
      </Box>

      {entries.map((entry, i) => (
        <Box key={i} marginBottom={1}>
          <Text color={entry.role === "user" ? "green" : "white"}>
            {entry.role === "user" ? "> " : ""}
            {entry.text}
          </Text>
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

      {usage && (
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
