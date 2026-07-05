import { useRef, useState } from "react";
import { Box, Text, useApp, useInput } from "ink";
import type Anthropic from "@anthropic-ai/sdk";
import { query, type PermissionCheck } from "../core/agenticLoop.js";
import { MODEL } from "../services/api/client.js";
import { Spinner } from "./Spinner.js";

type LogEntry =
  | { kind: "user"; text: string }
  | { kind: "assistant"; text: string }
  | { kind: "tool"; text: string; isError: boolean };

interface PendingPermission {
  name: string;
  detail: string;
  resolve: (ok: boolean) => void;
}

/**
 * UI LAYER.
 *
 * A pure event consumer. It calls query(), iterates events with
 * for-await, and turns them into state updates. It knows nothing
 * about API calls, stop reasons, or message formatting — and it
 * supplies the permission policy the core loop asks through.
 */
export function App() {
  const { exit } = useApp();

  const [log, setLog] = useState<LogEntry[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [usage, setUsage] = useState({ in: 0, out: 0 });
  const [errorText, setErrorText] = useState("");
  const [permission, setPermission] = useState<PendingPermission | null>(null);

  const messagesRef = useRef<Anthropic.MessageParam[]>([]);
  const streamingRef = useRef("");

  useInput((input, key) => {
    // Permission prompt takes over the keyboard while pending.
    if (permission) {
      if (input.toLowerCase() === "y") {
        permission.resolve(true);
        setPermission(null);
      } else if (input.toLowerCase() === "n" || key.escape) {
        permission.resolve(false);
        setPermission(null);
      }
      return;
    }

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

  // The permission policy: render a y/n prompt, resolve on keypress.
  // The core loop awaits this promise; the whole agent pauses here.
  const canUseTool: PermissionCheck = (name, input) =>
    new Promise<boolean>((resolve) => {
      setPermission({ name, detail: JSON.stringify(input, null, 2), resolve });
    });

  function flushStreaming() {
    if (streamingRef.current) {
      const text = streamingRef.current;
      setLog((prev) => [...prev, { kind: "assistant", text }]);
      streamingRef.current = "";
      setStreamingText("");
    }
  }

  async function runTurn(text: string) {
    setErrorText("");
    setLog((prev) => [...prev, { kind: "user", text }]);
    messagesRef.current = [
      ...messagesRef.current,
      { role: "user", content: text },
    ];
    setIsLoading(true);
    streamingRef.current = "";
    setStreamingText("");

    try {
      const loop = query({
        messages: messagesRef.current,
        canUseTool,
      });

      for await (const event of loop) {
        switch (event.type) {
          case "text":
            streamingRef.current += event.text;
            setStreamingText(streamingRef.current);
            break;
          case "tool_start":
            flushStreaming();
            setLog((prev) => [
              ...prev,
              {
                kind: "tool",
                text: `${event.name} ${JSON.stringify(event.input)}`,
                isError: false,
              },
            ]);
            break;
          case "tool_done":
            if (event.isError) {
              setLog((prev) => [
                ...prev,
                {
                  kind: "tool",
                  text: `${event.name} failed: ${event.result.split("\n")[0]}`,
                  isError: true,
                },
              ]);
            }
            break;
          case "done":
            flushStreaming();
            messagesRef.current = event.result.messages;
            setUsage((prev) => ({
              in: prev.in + event.result.usage.inputTokens,
              out: prev.out + event.result.usage.outputTokens,
            }));
            if (event.result.terminationReason === "error") {
              setErrorText(event.result.errorMessage ?? "Model error");
            }
            if (event.result.terminationReason === "max_turns") {
              setErrorText("Stopped: hit the max-turns safety valve.");
            }
            break;
        }
      }
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
      streamingRef.current = "";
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
          ({MODEL}) — read_file, list_files, edit_file. Ctrl+C to quit
        </Text>
      </Box>

      {log.map((entry, i) => (
        <Box key={i} marginBottom={entry.kind === "tool" ? 0 : 1}>
          {entry.kind === "user" && (
            <Text color="green">{"> " + entry.text}</Text>
          )}
          {entry.kind === "assistant" && <Text>{entry.text}</Text>}
          {entry.kind === "tool" && (
            <Text dimColor>
              {"  "}
              <Text color={entry.isError ? "red" : "green"}>
                {entry.isError ? "✗" : "✓"}
              </Text>{" "}
              {entry.text}
            </Text>
          )}
        </Box>
      ))}

      {isLoading && !streamingText && !permission && <Spinner />}
      {streamingText && (
        <Box marginBottom={1}>
          <Text>{streamingText}</Text>
        </Box>
      )}

      {permission && (
        <Box
          flexDirection="column"
          borderStyle="round"
          borderColor="yellow"
          paddingX={1}
        >
          <Text color="yellow" bold>
            Allow {permission.name}?
          </Text>
          <Text dimColor>{permission.detail}</Text>
          <Text>
            Press <Text color="green">y</Text> to allow,{" "}
            <Text color="red">n</Text> to deny
          </Text>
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
