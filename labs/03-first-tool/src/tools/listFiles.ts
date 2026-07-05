import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import type { Tool, ToolResult } from "./types.js";

/**
 * list_files: lets the model explore before it reads.
 * Directories are marked with a trailing slash so the model can
 * tell what to descend into and what to read.
 */
export const listFilesTool: Tool = {
  name: "list_files",
  description:
    "List the files and directories at a given path. Directories are " +
    "marked with a trailing '/'. Defaults to the current working directory.",
  inputSchema: {
    type: "object",
    properties: {
      path: {
        type: "string",
        description: "Directory to list. Defaults to '.'",
      },
    },
    required: [],
  },

  async run(input): Promise<ToolResult> {
    const path = String(input.path ?? ".");
    try {
      const entries = await readdir(resolve(path), { withFileTypes: true });
      if (entries.length === 0) {
        return { content: `${path} is empty.` };
      }
      const listing = entries
        .map((entry) => (entry.isDirectory() ? `${entry.name}/` : entry.name))
        .sort()
        .join("\n");
      return { content: `Contents of ${path}:\n${listing}` };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { content: `Error listing ${path}: ${message}`, isError: true };
    }
  },
};
