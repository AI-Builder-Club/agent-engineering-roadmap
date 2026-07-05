# Lab 04 — The core agentic loop

## What you build

The finished mini agent, with the loop extracted into its proper home: `src/core/agenticLoop.ts`. `query()` is an AsyncGenerator that runs the full reason → tool → observe → repeat cycle, yielding events (`text`, `tool_start`, `tool_done`) as they happen and returning a final result. Three tools ship with it — `read_file`, `list_files`, and `edit_file` (exact string replacement) — with a y/n permission prompt before any edit.

## Run it

```bash
npm install
export ANTHROPIC_API_KEY=sk-ant-...
npm start        # try: change "sunrise" to "sunset" in sample/haiku.txt
npm run smoke    # non-interactive multi-step run with a real tool call
```

Uses `claude-opus-4-8`. Swap to `claude-sonnet-5` in `src/services/api/client.ts` for cheaper runs.

## Why it's shaped this way

In lab 03 the loop lived inside `App.tsx`. That works at two tools and dies at twenty: input handling, rendering, networking, and tool execution all tangled in one component, with nowhere clean to hook in permissions, retries, or persistence later. So this lab enforces the three-layer separation every production coding agent converges on:

| Layer | File | Knows about |
|---|---|---|
| Communication | `src/services/api/streamMessage.ts` | One API call. Streaming. Nothing else. |
| Core | `src/core/agenticLoop.ts` | The multi-step loop. Tools. No terminal. |
| UI | `src/ui/App.tsx` | Events in, pixels out. No API calls. |

Each layer only knows the one below it. Want a Slack bot or a VS Code panel instead of a terminal? Write a new event consumer. `query()` does not change.

The AsyncGenerator is the load-bearing choice. A Promise gives you only the final answer — no live text, no tool progress. Callbacks give you events but ugly control flow. A generator gives you both: `yield` for real-time events, `return` for the final result, and `yield*` to delegate tool execution to a sub-generator. The UI consumes it with a plain `for await` loop. No event emitters, no subscription management — a loop consuming a loop.

Two guard rails worth noting. `maxTurns` is the safety valve: a confused model that keeps re-reading the same file must eventually stop. And the permission check is a callback the UI supplies — the core loop asks "may I run edit_file?", the UI renders the y/n prompt, and the entire agent pauses on that promise until a human answers. Policy stays out of the engine.

Tools run sequentially, not in parallel. Debugging stays sane and permission prompts arrive one at a time. Parallelism is a small optimization you add later, once the loop is trustworthy.

This lab is adapted from chapter 3 of [Mastering AI Agents](https://www.aibuilderclub.com/courses/mastering-ai-agents?utm_source=github&utm_campaign=agent-roadmap). The course continues from here.
