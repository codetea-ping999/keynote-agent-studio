#!/usr/bin/env node
import { parseArgs } from "node:util";
import { loadDeck } from "./load-deck.js";
import { renderKeynote } from "./keynote-renderer.js";

function usage() {
  console.error(`Usage:
  keynote-agent inspect <deck.md|deck.json>
  keynote-agent render <deck.md|deck.json> --output <deck.key> [--pdf <deck.pdf>] [--open]
`);
  process.exit(1);
}

const [command, inputPath, ...rest] = process.argv.slice(2);
if (!command || !inputPath) usage();
const deck = loadDeck(inputPath);

if (command === "inspect") {
  console.log(JSON.stringify(deck, null, 2));
  process.exit(0);
}

if (command === "render") {
  const { values } = parseArgs({
    args: rest,
    options: {
      output: { type: "string", short: "o" },
      pdf: { type: "string" },
      open: { type: "boolean", default: false }
    },
    strict: true
  });

  if (!values.output) usage();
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
