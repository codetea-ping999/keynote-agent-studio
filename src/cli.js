#!/usr/bin/env node
import { parseArgs } from "node:util";
import { loadDeck } from "./load-deck.js";
import { renderKeynote } from "./keynote-renderer.js";
import { listInstalledThemes } from "./theme-registry.js";

function usage() {
  console.error(`Usage:
  keynote-agent inspect <deck.md|deck.json>
  keynote-agent render <deck.md|deck.json> --output <deck.key> [--pdf <deck.pdf>] [--theme <name>] [--open]
  keynote-agent list-themes
`);
  process.exit(1);
}

function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command) usage();

  if (command === "list-themes") {
    for (const theme of listInstalledThemes()) {
      console.log(theme);
    }
    process.exit(0);
  }

  const [inputPath, ...commandArgs] = rest;
  if (!inputPath) usage();
  const deck = loadDeck(inputPath);

  if (command === "inspect") {
    console.log(JSON.stringify(deck, null, 2));
    process.exit(0);
  }

  if (command === "render") {
    const { values } = parseArgs({
      args: commandArgs,
      options: {
        output: { type: "string", short: "o" },
        pdf: { type: "string" },
        theme: { type: "string" },
        open: { type: "boolean", default: false }
      },
      strict: true
    });

    if (!values.output) usage();
    if (values.theme) deck.theme = values.theme;
    renderKeynote(deck, {
      outputPath: values.output,
      pdfPath: values.pdf,
      openAfterRender: values.open
    });
    console.log(`Created: ${values.output}`);
    if (values.pdf) console.log(`Exported: ${values.pdf}`);
    process.exit(0);
  }

  usage();
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  if (process.env.DEBUG) {
    console.error(error.stack);
    if (error.cause) {
      console.error("Caused by:");
      console.error(error.cause.stack);
    }
  }
  process.exit(1);
}
