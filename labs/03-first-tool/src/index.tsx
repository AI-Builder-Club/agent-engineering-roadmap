import { render } from "ink";
import { App } from "./App.js";
import { missingKeyMessage } from "./client.js";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error(missingKeyMessage());
  process.exit(1);
}

const instance = render(<App />);
await instance.waitUntilExit();
