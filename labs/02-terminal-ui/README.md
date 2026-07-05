# Lab 02 — Terminal UI with React/Ink

## What you build

A real chat interface for the streaming layer from lab 01: React components rendering to your terminal via Ink. Message history, a live-updating streamed response, a spinner while the model thinks, token counts, keyboard input. Same `useState` and `useEffect` you know from the browser, different render target.

## Run it

```bash
npm install
export ANTHROPIC_API_KEY=sk-ant-...
npm start        # interactive chat — Enter sends, Ctrl+C quits
npm run smoke    # non-interactive check
```

Uses `claude-opus-4-8`. Swap to `claude-sonnet-5` in `src/client.ts` for cheaper runs.

## Why it's shaped this way

Terminal UIs built by hand mean cursor math, line clearing, and escape codes that shatter the moment anything redraws. React's model deletes that whole problem class. You declare what the screen should look like for a given state; when state changes, Ink diffs and rewrites only the changed characters. Every production terminal agent you've used works this way.

The boundary rule in this lab is strict: **the UI never calls the API.** `App.tsx` consumes the `streamMessage` async iterator and translates events into state updates. Each `text` event appends to `streamingText`, a state change triggers a re-render, and characters appear live. The UI does not know what an Anthropic client is.

One pattern worth stealing: rendering state lives in `useState`, but conversation history lives in a `useRef`. Async closures capture stale state snapshots; refs always point at the current value. Every Ink app doing async work ends up here.

`streamMessage.ts` is byte-for-byte the layer from lab 01. That is the payoff of clean boundaries: builders swap the console consumer for a full React UI and the communication layer does not change.

This lab is adapted from chapter 2 of [Mastering AI Agents](https://www.aibuilderclub.com/courses/mastering-ai-agents?utm_source=github&utm_campaign=agent-roadmap). The course continues from here.
