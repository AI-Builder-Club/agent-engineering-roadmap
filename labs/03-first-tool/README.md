# Lab 03 — Your first tool

## What you build

The tool layer: a `Tool` interface, two real tools (`read_file` with numbered lines, `list_files`), a one-line registry, and the tool_use/tool_result round trip that turns a chatbot into something that can actually see your project. Ask it "how many lines are in sample/haiku.txt?" and watch it read the file and answer.

## Run it

```bash
npm install
export ANTHROPIC_API_KEY=sk-ant-...
npm start        # interactive — try: what files are in this folder?
npm run smoke    # canned prompt that triggers a real read_file call
```

Uses `claude-opus-4-8`. Swap to `claude-sonnet-5` in `src/client.ts` for cheaper runs.

## Why it's shaped this way

Tool calling is a protocol, not magic. The model never touches your filesystem. It emits a structured request — "I want read_file with this path" — and pauses with `stop_reason: "tool_use"`. Your code runs the read, sends the content back as a `tool_result` inside a **user** message (yes, user: from the API's view, your code is the user answering a question), and the model continues. Decision-maker and executor stay on opposite sides of the wire.

Three design choices carry the weight here:

- **Every tool returns a string, even on failure.** Errors come back as `isError: true` content, never as thrown exceptions. A thrown error kills the loop; a returned error is information the model reads and self-corrects on. "File not found" usually earns you a retry with the right path.
- **`read_file` numbers every line.** That gives the model a coordinate system. It looks cosmetic until you build an edit tool — then it is the difference between edits landing on line 47 and edits landing somewhere near line 47.
- **The registry is an array.** New tool, one line in `src/tools/index.ts`. Schema generation, lookup, and execution all follow from it.

The loop itself sits inside `App.tsx` for now. That is deliberate — and temporary. Lab 04 pulls it out.

This lab is adapted from chapter 3 of [Mastering AI Agents](https://www.aibuilderclub.com/courses/mastering-ai-agents?utm_source=github&utm_campaign=agent-roadmap). The course continues from here.
