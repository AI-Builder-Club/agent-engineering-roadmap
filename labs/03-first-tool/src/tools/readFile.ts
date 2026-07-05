import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { Tool, ToolResult } from "./types.js";

function hasCode(err: unknown, code: string): boolean {
  return err instanceof Error && "code" in err && err.code === code;
}

/**
 * read_file: the first real tool.
 * Output is numbered line by line. That is not cosmetic — line
 * numbers give the model a coordinate system it will need the
 * moment it starts editing files.
 */
export const readFileTool: Tool = {
  name: "read_file",
  description:
    "Read a text file from the local filesystem. Returns the content with " +
    "line numbers. Relative paths resolve from the current working directory.",
  inputSchema: {
    type: "object",
    properties: {
      path: {
        type: "string",
        description: "Path to the file to read.",
      },
    },
    required: ["path"],
  },

  async run(input): Promise<ToolResult> {
    const path = String(input.path ?? "");
    try {
      const content = await readFile(resolve(path), "utf-8");
      const lines = content.split("\n");
      const width = String(lines.length).length;
      const numbered = lines
        .map((line, i) => `${String(i + 1).padStart(width, " ")}|${line}`)
        .join("\n");
      return { content: `File: ${path} (${lines.length} lines)\n${numbered}` };
    } catch (err) {
      if (hasCode(err, "ENOENT")) {
        return { content: `File not found: ${path}`, isError: true };
      }
      if (hasCode(err, "EISDIR")) {
        return {
          content: `${path} is a directory, not a file. Use list_files instead.`,
          isError: true,
        };
      }
      const message = err instanceof Error ? err.message : String(err);
      return { content: `Error reading ${path}: ${message}`, isError: true };
    }
  },
};
