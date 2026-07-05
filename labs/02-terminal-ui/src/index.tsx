import { render } from "ink";
import { App } from "./App.js";
import { missingKeyMessage } from "./client.js";

// Fail before mounting the UI — a clean error beats a broken screen.
if (!process.env.ANTHROPIC_API_KEY) {
  console.error(missingKeyMessage());
  process.exit(1);
}

const instance = render(<App />);
await instance.waitUntilExit();
