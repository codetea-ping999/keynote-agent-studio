import { readFileSync, existsSync } from "node:fs";
import { extname, resolve } from "node:path";
import { parseDeckSpec } from "./deck-schema.js";
import { markdownToDeck } from "./markdown.js";

export function loadDeck(inputPath) {
  const absolutePath = resolve(inputPath);

  if (!existsSync(absolutePath)) {
    throw new Error(`File not found: ${absolutePath}`);
  }

  const source = readFileSync(absolutePath, "utf8");
  const extension = extname(absolutePath).toLowerCase();

  if (extension === ".md" || extension === ".markdown") {
    return markdownToDeck(source);
  }
  if (extension === ".json") {
    try {
      return parseDeckSpec(JSON.parse(source));
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error(`Invalid JSON in ${absolutePath}: ${error.message}`, { cause: error });
      }
      throw error;
    }
  }
  throw new Error(`Unsupported input format: ${extension || "(none)"}. Use .md or .json.`);
}
