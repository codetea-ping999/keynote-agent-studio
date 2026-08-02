import assert from "node:assert/strict";
import test from "node:test";
import { buildAppleScript } from "../src/applescript.js";
import { parseDeckSpec } from "../src/deck-schema.js";

function deckWithSlide(slideOverrides) {
  return parseDeckSpec({
    title: "Demo",
    slides: [{ id: "slide-001", title: "Demo", ...slideOverrides }]
  });
}

test("escapes double quotes in slide text", () => {
  const deck = deckWithSlide({ title: 'He said "hello"' });
  const script = buildAppleScript(deck, { outputPath: "/tmp/out.key" });
  assert.match(script, /He said \\"hello\\"/);
});

test("escapes backslashes in slide text", () => {
  const deck = deckWithSlide({ title: "C:\\path\\to\\file" });
  const script = buildAppleScript(deck, { outputPath: "/tmp/out.key" });
  assert.match(script, /C:\\\\path\\\\to\\\\file/);
});

test("escapes newlines in bullet text", () => {
  const deck = deckWithSlide({ bullets: ["line one\nline two"] });
  const script = buildAppleScript(deck, { outputPath: "/tmp/out.key" });
  assert.match(script, /line one\\nline two/);
  assert.ok(!script.includes("line one\nline two"));
});

test("escapes combined quotes, backslashes, and newlines together", () => {
  const deck = deckWithSlide({ speakerNotes: 'quote " backslash \\ newline\nend' });
  const script = buildAppleScript(deck, { outputPath: "/tmp/out.key" });
  assert.match(script, /quote \\" backslash \\\\ newline\\nend/);
});

test("omits export command when no pdfPath is given", () => {
  const deck = deckWithSlide({});
  const script = buildAppleScript(deck, { outputPath: "/tmp/out.key" });
  assert.ok(!script.includes("export theDocument"));
});

test("includes export command when pdfPath is given", () => {
  const deck = deckWithSlide({});
  const script = buildAppleScript(deck, { outputPath: "/tmp/out.key", pdfPath: "/tmp/out.pdf" });
  assert.match(script, /export theDocument to POSIX file "\/tmp\/out\.pdf" as PDF/);
});
