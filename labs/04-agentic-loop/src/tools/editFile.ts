import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { Tool, ToolResult } from "./types.js";

/**
 * edit_file: exact string replacement.
 *
 * old_string must match the file exactly once. Zero matches means
 * the model is working from stale content — the error tells it to
 * re-read. Multiple matches means the target is ambiguous — the
 * error asks for more surrounding context. Both errors are
 * feedback the model acts on, not failures.
 */
export const editFileTool: Tool = {
  name: "edit_file",
  description:
    "Edit a file by replacing an exact string with a new string. " +
    "old_string must appear exactly once in the file — include enough " +
    "surrounding lines to make it unique. Read the file first so " +
    "old_string matches the current content exactly.",
  inputSchema: {
    type: "object",
    properties: {
      path: {
        type: "string",
        description: "Path to the file to edit.",
      },
      old_string: {
        type: "string",
        description: "The exact text to replace. Must occur exactly once.",
      },
      new_string: {
        type: "string",
        description: "The text to replace it with.",
      },
    },
    required: ["path", "old_string", "new_string"],
  },
  readOnly: false,

  async run(input): Promise<ToolResult> {
    const path = String(input.path ?? "");
    const oldString = String(input.old_string ?? "");
    const newString = String(input.new_string ?? "");

    if (!oldString) {
      return { content: "old_string must not be empty.", isError: true };
    }

    try {
      const content = await readFile(resolve(path), "utf-8");
      const occurrences = content.split(oldString).length - 1;

      if (occurrences === 0) {
        return {
          content:
            `old_string was not found in ${path}. ` +
            "Read the file again and copy the exact current text.",
          isError: true,
        };
      }
      if (occurrences > 1) {
        return {
          content:
            `old_string appears ${occurrences} times in ${path}. ` +
            "Add more surrounding context so it matches exactly once.",
          isError: true,
        };
      }

      await writeFile(resolve(path), content.replace(oldString, newString), "utf-8");
      return { content: `Edited ${path}: replaced 1 occurrence.` };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { content: `Error editing ${path}: ${message}`, isError: true };
    }
  },
};
