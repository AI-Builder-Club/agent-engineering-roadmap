# Lab 01 — Streaming LLM connection

## What you build

The communication layer of a coding agent: a single TypeScript module that opens a streaming connection to Claude and prints chunks to stdout the moment they arrive. No UI framework, no tools, no loop. Just the wire.

## Run it

```bash
npm install
export ANTHROPIC_API_KEY=sk-ant-...
npm start
# or ask your own question:
npm start -- "why do agents use async generators?"
# non-interactive check:
npm run smoke
```

Uses `claude-opus-4-8`. Swap to `claude-sonnet-5` in `src/client.ts` for cheaper runs.

## Why it's shaped this way

Everything here is an AsyncGenerator on purpose. `streamMessage()` yields small typed events (`text`, `tool_use_start`) while the response is in flight, then returns one final result object with the full message and token usage. That yield/return split is the core trick: events feed whatever is drawing the screen, the return value feeds conversation state. Ship one function, serve both needs.

The events are our own union type, not the SDK's raw events. The translation from provider events to our events happens in exactly one file. Add a second provider later and nothing upstream changes.

The consumer uses an explicit `while (!step.done)` loop instead of `for await`. Reason: `for await` throws away a generator's return value, and we want the usage stats. As the lesson puts it, streaming exists "not for performance reasons - for trust." A silent terminal for ten seconds looks broken. A terminal printing characters looks alive.

Later labs stack a UI, tools, and the agentic loop on top of this exact file. Builders who get this layer right barely touch it again.

This lab is adapted from chapter 2 of [Mastering AI Agents](https://www.aibuilderclub.com/courses/mastering-ai-agents?utm_source=github&utm_campaign=agent-roadmap). The course continues from here.
