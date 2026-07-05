import { render } from "ink";
import { App } from "./ui/App.js";
import { missingKeyMessage } from "./services/api/client.js";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error(missingKeyMessage());
  process.exit(1);
}

const instance = render(<App />);
await instance.waitUntilExit();
