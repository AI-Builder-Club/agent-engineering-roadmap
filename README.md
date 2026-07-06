[![Become a Top 1% AI Builder — AI Builder Club](https://raw.githubusercontent.com/AI-Builder-Club/skills/main/assets/banner.png)](https://www.aibuilderclub.com/?utm_source=github&utm_campaign=agent-roadmap)

# Agent Engineering Roadmap

**The AI engineer roadmap for builders who want to understand the engine, not just drive it.** A staged path from "I use Claude Code every day" to "I can build, harness, and operate production agent systems" - with runnable code labs, free deep-dive guides for every stage, and the full chapter map of how a Claude Code-style agent is built from scratch.

Maintained by [AI Builder Club](https://www.aibuilderclub.com/?utm_source=github&utm_campaign=agent-roadmap). Sister repo: [`AI-Builder-Club/skills`](https://github.com/AI-Builder-Club/skills) - the Claude Code plugin marketplace for codebase harnesses and agent loops.

## Why this roadmap exists

You use Claude Code, Cursor, or Codex CLI every day. You've watched them read your code, plan changes, call tools, manage context, and recover from errors. But when it goes wrong - and it does - you're guessing.

Why did it forget what you told it 10 minutes ago? Why did it rewrite a file instead of editing 3 lines? Why did it read the same file four times in a row?

Most builders treat these tools as black boxes. This roadmap changes that. We read the source and architecture of Claude Code, Cursor Agent Mode, Codex CLI, Aider, Windsurf, and Gemini CLI. Under the surface they converge on the same 5-layer architecture:

| Layer | What it does |
|---|---|
| Interaction | Terminal UI or editor surface. Input, rendering, keyboard events. |
| Orchestration | Session engine. Multi-turn state, token budgets, slash commands, model switching. |
| Core loop | The agentic loop. Model reasons, calls tools, observes results, decides what's next. |
| Tools | The capabilities. Read files, edit code, run commands, search projects. |
| Communication | The streaming LLM connection. Message formatting, retries, token counting. |

Every stage below builds your command of one or more of these layers.

## The map

![Agent Engineering Roadmap: 8 stages from Foundations through building your first agent, mastering a production agent, context engineering, MCP and skills, harness engineering, loop engineering, and production evals - each marked with free guides, runnable labs, or member deep dives](assets/roadmap.png)

Work stage 0 → 7. Each stage has: **free guides** (full articles, no signup), **labs** (runnable code in this repo), and **deep-dive lessons** (🔒 = [AI Builder Club](https://www.aibuilderclub.com/courses/mastering-ai-agents?utm_source=github&utm_campaign=agent-roadmap) members).

**How to use this roadmap:**
- **New to agents?** Start at Stage 0, do the labs in Stage 1, then go in order.
- **Already use Claude Code daily?** Skim Stage 0-1 (but do lab 04 - the loop changes how you debug everything), start properly at Stage 2.
- **Building for production?** Stages 5-7 are the part almost everyone skips. Don't.

**Prerequisites:** comfortable with a terminal, basic TypeScript/JavaScript, Node 20+, and an [Anthropic API key](https://console.anthropic.com) for the labs (a few cents of usage).

---

## Stage 0 — Foundations

Goal: understand what actually happens between your prompt and the model's answer.

| Read | What you'll learn |
|---|---|
| [Function calling: how LLMs use tools](https://www.aibuilderclub.com/blog/function-calling-how-llms-use-tools?utm_source=github&utm_campaign=agent-roadmap) | The request/response mechanics every agent is built on |
| [RAG vs long context vs fine-tuning](https://www.aibuilderclub.com/blog/rag-vs-long-context-vs-fine-tuning?utm_source=github&utm_campaign=agent-roadmap) | When to retrieve, when to stuff context, when to train |
| [Prompt → context → harness: the evolution](https://www.aibuilderclub.com/blog/prompt-context-harness-evolution?utm_source=github&utm_campaign=agent-roadmap) | Why prompt engineering became a systems discipline |

## Stage 1 — Build your first agent from scratch

Goal: a working coding agent in your terminal, built by you, in an afternoon. No framework.

**Labs in this repo** (free, MIT-licensed, TypeScript):

| Lab | You build |
|---|---|
| [`labs/01-streaming-llm`](labs/01-streaming-llm) | A streaming connection to the model. Chunks render as they arrive. |
| [`labs/02-terminal-ui`](labs/02-terminal-ui) | A React/Ink terminal UI that consumes the stream. |
| [`labs/03-first-tool`](labs/03-first-tool) | A tool system and your first tool. The model can now touch your filesystem. |
| [`labs/04-agentic-loop`](labs/04-agentic-loop) | The core agentic loop: reason → call tool → observe → repeat. A real mini-agent. |

Companion reading: [How to build an AI agent from scratch](https://www.aibuilderclub.com/blog/how-to-build-ai-agent-from-scratch?utm_source=github&utm_campaign=agent-roadmap) · [LangChain vs CrewAI vs raw API](https://www.aibuilderclub.com/blog/langchain-vs-crewai-vs-raw-api?utm_source=github&utm_campaign=agent-roadmap)

Why no framework? Because the loop is ~80 lines. From lesson 3.2 of the full course:

> The core question - how does `query()` communicate with its consumer? Promise returns the final result only. Callbacks work but create messy control flow. **AsyncGenerator wins**: yields events as they happen, returns the final result, backpressure built in. Decompile any production coding agent and you'll find this pattern.

🔒 The full build continues for 29 lessons (see [the deep-dive map](#the-deep-dive-going-from-mini-agent-to-claude-code) below).

## Stage 2 — Master a production agent

Goal: drive Claude Code like the people who built it. Everything here transfers to Cursor and Codex.

| Read | What you'll learn |
|---|---|
| [Karpathy's CLAUDE.md rules](https://www.aibuilderclub.com/blog/karpathy-claude-md-rules?utm_source=github&utm_campaign=agent-roadmap) | The 4 rules for agent instructions that actually get followed |
| [Claude Code hooks: the complete guide](https://www.aibuilderclub.com/blog/claude-code-hooks-complete-guide?utm_source=github&utm_campaign=agent-roadmap) | Deterministic guarantees for a probabilistic system |
| [Sub-agents guide](https://www.aibuilderclub.com/blog/claude-code-sub-agents-guide?utm_source=github&utm_campaign=agent-roadmap) | Isolated context, focused execution |
| [Parallel agents with git worktrees](https://www.aibuilderclub.com/blog/claude-code-worktree-parallel-agents?utm_source=github&utm_campaign=agent-roadmap) | Run many agents on one repo without collisions |
| [Agent teams](https://www.aibuilderclub.com/blog/claude-code-agent-teams-guide?utm_source=github&utm_campaign=agent-roadmap) | Coordinated multi-agent work |

🔒 Go deeper: **[Claude Code 101](https://www.aibuilderclub.com/courses/claude-code-course?utm_source=github&utm_campaign=agent-roadmap)** - 3 guided labs (a live website, a full-stack app with payments, a business automation) plus the full 2026 workflow: CLAUDE.md, skills, hooks, subagents, and the parallelism surfaces, on a real codebase.

## Stage 3 — Context engineering

Goal: control what the model sees. Context is the highest-leverage variable in agent quality.

| Read | What you'll learn |
|---|---|
| [Context engineering guide](https://www.aibuilderclub.com/blog/context-engineering-guide?utm_source=github&utm_campaign=agent-roadmap) | System prompt architecture, context budgets, degradation |
| [Agent memory systems](https://www.aibuilderclub.com/blog/agent-memory-systems-guide?utm_source=github&utm_campaign=agent-roadmap) | Session, project, and long-term memory patterns |
| [TodoWrite vs Task](https://www.aibuilderclub.com/blog/claude-code-todowrite-vs-task?utm_source=github&utm_campaign=agent-roadmap) | How production agents externalize plans |

🔒 Deep dive: Chapter 4 (system prompt architecture, permission system, QueryEngine) and Chapter 6 (context compression, token budget management) of the full course.

## Stage 4 — Tools & infrastructure: MCP and Skills

Goal: extend agents beyond their built-ins, safely.

| Read | What you'll learn |
|---|---|
| [Build your first MCP server](https://www.aibuilderclub.com/blog/mcp-101-build-mcp-servers?utm_source=github&utm_campaign=agent-roadmap) | The protocol, hands-on |
| [MCP internals: client & server](https://www.aibuilderclub.com/blog/mcp-internals-client-server?utm_source=github&utm_campaign=agent-roadmap) | What's on the wire and why |
| [MCP security attack vectors](https://www.aibuilderclub.com/blog/mcp-security-attack-vectors?utm_source=github&utm_campaign=agent-roadmap) | The threat model nobody reads until it's too late |
| [Agent skills best practices](https://www.aibuilderclub.com/blog/agent-skills-best-practices-guide?utm_source=github&utm_campaign=agent-roadmap) | Package expertise as reusable workflows |

Hands-on: install the [`AI-Builder-Club/skills`](https://github.com/AI-Builder-Club/skills) plugin and read its SKILL.md files. They're the applied version of this stage.

## Stage 5 — Harness engineering

Goal: make any codebase a place where agents can run, test, verify, and ship safely.

| Read | What you'll learn |
|---|---|
| [The six components of an agent harness](https://www.aibuilderclub.com/blog/harness-six-components?utm_source=github&utm_campaign=agent-roadmap) | The anatomy: environment, verification, permissions, memory, tools, triggers |
| [Harness engineering in production](https://www.aibuilderclub.com/blog/harness-engineering-agent-production-guide?utm_source=github&utm_campaign=agent-roadmap) | How production teams make repos agent-ready |
| [OS-level sandboxing for agents](https://www.aibuilderclub.com/blog/agent-sandbox-os-level-security?utm_source=github&utm_campaign=agent-roadmap) | Defense in depth when agents run code |

Hands-on: the [`setup-codebase-harness`](https://github.com/AI-Builder-Club/skills) skill applies this stage to your repo in one command.

🔒 Go deeper: **[Harness 101: Engineering the Loop Around the Model](https://www.aibuilderclub.com/courses/harness-101?utm_source=github&utm_campaign=agent-roadmap)** - 25 lessons on the loop, tools, context, and memory that turn a rented model into a working agent, with a Build It track that assembles one runnable agent in Python.

## Stage 6 — Loop engineering

Goal: stop prompting task-by-task. Design loops that wake up, do work, verify it, and log what they learned.

| Read | What you'll learn |
|---|---|
| [Loop engineering guide](https://www.aibuilderclub.com/blog/loop-engineering-guide-2026?utm_source=github&utm_campaign=agent-roadmap) | The 2026 successor to prompt engineering. The verifier is the bottleneck. |
| [Loop engineering vs harness engineering](https://www.aibuilderclub.com/blog/loop-engineering-vs-harness-engineering?utm_source=github&utm_campaign=agent-roadmap) | Two disciplines, one system. Which one your problem needs. |
| [Dynamic workflows in Claude Code](https://www.aibuilderclub.com/blog/claude-code-dynamic-workflows?utm_source=github&utm_campaign=agent-roadmap) | Deterministic orchestration of many agents |
| [Plan, default, auto: agent modes](https://www.aibuilderclub.com/blog/agent-modes-plan-default-auto?utm_source=github&utm_campaign=agent-roadmap) | Matching autonomy to risk |

Hands-on: the [`new-loop`](https://github.com/AI-Builder-Club/skills) skill scaffolds a compounding loop with shared file-based memory.

🔒 Go deeper: **[Loop Engineering: Ship While You're Away](https://www.aibuilderclub.com/courses/loop-engineering?utm_source=github&utm_campaign=agent-roadmap)** - 25 lessons that build an unattended loop layer by layer: feedback gates, a sandbox, the Ralph loop, an issue-backlog that doubles as memory, HITL/AFK routing, and a scheduled Daily Shipper capstone.

## Stage 7 — Production: evals, reliability, cost

Goal: know whether your agent works, keep it working, and afford to run it.

| Read | What you'll learn |
|---|---|
| [How to evaluate AI agents](https://www.aibuilderclub.com/blog/how-to-evaluate-ai-agents?utm_source=github&utm_campaign=agent-roadmap) | Evals beyond vibes: trajectories, outcomes, verifiers |
| [Agent reliability and cost control](https://www.aibuilderclub.com/blog/ai-agent-reliability-cost-control?utm_source=github&utm_campaign=agent-roadmap) | The failure modes and the budget levers |

---

## The deep dive: going from mini-agent to Claude Code

The labs above end with a working mini-agent. The full **Mastering AI Agents** course builds the rest - a production-grade Claude Code-style CLI, 29 lessons across 12 chapters. Free lessons are marked; the rest are part of [AI Builder Club membership](https://www.aibuilderclub.com/courses/mastering-ai-agents?utm_source=github&utm_campaign=agent-roadmap) (disclosure: that's our community).

| Ch | Lessons | The insight |
|---|---|---|
| 1 | Why agent engineering · Project scaffolding | Every serious coding agent converges on the same 5-layer architecture. **Free as labs.** |
| 2 | Streaming LLM · Terminal UI with React/Ink | Streaming isn't cosmetic. It's the backpressure model for the whole system. **Free as labs.** |
| 3 | Tool system · The core agentic loop · Full tool suite | The loop is an AsyncGenerator, not a while-loop in your UI. **Loop lab free**, full suite 🔒 |
| 4 | Context engineering · Permission system · QueryEngine | 🔒 Allow / Ask / Deny is an architecture, not an if-statement |
| 5 | Session persistence · Project memory | 🔒 JSONL transcripts are the industry's quiet standard |
| 6 | Context compression · Token budgets | 🔒 What to forget is a harder problem than what to remember |
| 7 | Plan mode · Task management | 🔒 "Look before you leap" as a state machine |
| 8 | MCP protocol · Skills system · Hooks | 🔒 "The model follows rules 95% of the time. For security checks, 95% is a bug. Hooks make rules deterministic - the model can't skip them, forget them, or decide they don't apply." |
| 9 | Sandbox | 🔒 Defense in depth when the agent runs arbitrary code |
| 10 | Sub-agents · Background worktrees · Agent teams | 🔒 Isolated context is why sub-agents work at all |
| 11 | Custom agents · Configuration · TUI upgrades | 🔒 Multi-source settings without a config mess |
| 12 | File history & rollback · Error handling · Pipeline mode | 🔒 Non-interactive mode is where agents become infrastructure |

## FAQ

**What is agent engineering?**
The discipline of building and operating LLM agents as systems: the loop, the tools, the context, the harness around them, and the verification that keeps them honest. It's what prompt engineering grew up into.

**Loop engineering vs harness engineering - what's the difference?**
The harness is where an agent works: the environment, permissions, verification, and tooling that make a codebase agent-ready. The loop is how it works over time: triggers, memory, and compounding runs. You need both. [Full comparison](https://www.aibuilderclub.com/blog/loop-engineering-vs-harness-engineering?utm_source=github&utm_campaign=agent-roadmap).

**Do I need LangChain or CrewAI to build agents?**
No. The core loop is small enough to own (lab 04 proves it), and production teams often skip heavy frameworks. Frameworks earn their place at the orchestration layer, not the loop. [The comparison](https://www.aibuilderclub.com/blog/langchain-vs-crewai-vs-raw-api?utm_source=github&utm_campaign=agent-roadmap).

**Is this roadmap free?**
Stages 0-7 link to full free articles. The labs are free and MIT-licensed. The 29-lesson deep-dive course and weekly live workshops are part of [AI Builder Club](https://www.aibuilderclub.com/?utm_source=github&utm_campaign=agent-roadmap) membership - clearly marked with 🔒 wherever they appear.

**How do I keep up?**
Star this repo (we ship updates weekly), or the [newsletter](https://www.aibuilderclub.com/?utm_source=github&utm_campaign=agent-roadmap) if you prefer email.

## Contributing

Found a broken link, a better free resource for a stage, or a bug in a lab? PRs welcome - see [CONTRIBUTING.md](CONTRIBUTING.md). We only list resources we'd point a builder to ourselves; no link swaps.

## License

Code in `labs/` is MIT. Article links point to their canonical homes on [aibuilderclub.com](https://www.aibuilderclub.com).
