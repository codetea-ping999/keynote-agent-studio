import assert from "node:assert/strict";
import test from "node:test";
import { markdownToDeck } from "../src/markdown.js";
import { parseDeckSpec } from "../src/deck-schema.js";
import { buildAppleScript } from "../src/applescript.js";

const sample = `# Keynote Agent Studio
MarkdownからKeynoteへ

---

## 目的
- 決定論的なレイアウト
- PDFへの自動出力
<!-- notes: デモ用のノート -->`;

test("parses valid DeckSpec input", () => {
  const deck = parseDeckSpec({
    version: "1.0",
    title: "Demo",
    slides: [{ id: "slide-001", title: "Demo" }]
  });
  assert.equal(deck.slides.length, 1);
  assert.equal(deck.theme, "White");
});

test("converts Markdown sections into slides", () => {
  const deck = markdownToDeck(sample);
  assert.equal(deck.title, "Keynote Agent Studio");
  assert.equal(deck.slides.length, 2);
  assert.deepEqual(deck.slides[1].bullets, [
    "決定論的なレイアウト",
    "PDFへの自動出力"
  ]);
  assert.equal(deck.slides[1].speakerNotes, "デモ用のノート");
});

test("generates AppleScript with output and PDF paths", () => {
  const deck = markdownToDeck(sample);
  const script = buildAppleScript(deck, {
    outputPath: "/tmp/demo.key",
    pdfPath: "/tmp/demo.pdf",
    openAfterRender: false
  });
  assert.match(script, /tell application "Keynote"/);
  assert.match(script, /\/tmp\/demo\.key/);
  assert.match(script, /\/tmp\/demo\.pdf/);
  assert.match(script, /presenter notes/);
});
