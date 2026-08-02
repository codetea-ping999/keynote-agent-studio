import { readFileSync } from "node:fs";
import { extname, resolve } from "node:path";
import { parseDeckSpec } from "./deck-schema.js";
import { markdownToDeck } from "./markdown.js";

export function loadDeck(inputPath) {
  const absolutePath = resolve(inputPath);
  const source = readFileSync(absolutePath, "utf8");
  const extension = extname(absolutePath).toLowerCase();

  if (extension === ".md" || extension === ".markdown") {
    return markdownToDeck(source);
  }
  if (extension === ".json") {
    return parseDeckSpec(JSON.parse(source));
  }
  throw new Error(`Unsupported input format: ${extension || "(none)"}. Use .md or .json.`);
}
