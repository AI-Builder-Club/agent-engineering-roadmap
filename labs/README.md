# Labs — build a coding agent from scratch

Four labs. One afternoon. At the end you have a real terminal coding agent: streaming responses, a React/Ink UI, a tool system, and the core agentic loop - the same architecture as Claude Code, Cursor, and Codex CLI, at mini scale.

Each lab is standalone and runnable. TypeScript, no agent framework. You need Node 20+, an Anthropic API key, and a terminal.

| Lab | You build | Key concept |
|---|---|---|
| [01-streaming-llm](01-streaming-llm) | Streaming model connection | The communication layer. Chunks, not blobs. |
| [02-terminal-ui](02-terminal-ui) | React/Ink terminal UI | The interaction layer consumes a stream, never calls the API directly. |
| [03-first-tool](03-first-tool) | Tool definitions + execution | The model asks. Your code acts. Results go back. |
| [04-agentic-loop](04-agentic-loop) | The core loop as an AsyncGenerator | reason → tool → observe → repeat, cleanly separated from the UI. |

## How the labs relate to the full course

These labs are the free chapters (1-3) of [Mastering AI Agents](https://www.aibuilderclub.com/courses/mastering-ai-agents?utm_source=github&utm_campaign=agent-roadmap), adapted to run standalone. The course continues for 9 more chapters: permissions, persistence, context compression, plan mode, MCP, skills, hooks, sandboxing, sub-agents, and pipeline mode - ending with a production-grade CLI. The [roadmap README](../README.md#the-deep-dive-going-from-mini-agent-to-claude-code) has the full map.

## Running a lab

```bash
cd labs/04-agentic-loop
npm install
export ANTHROPIC_API_KEY=sk-ant-...
npm start
```

Every lab README explains what you're building, why the architecture is shaped that way, and what breaks if you shape it differently.
