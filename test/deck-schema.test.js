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

test("rejects a non-object DeckSpec", () => {
  assert.throws(() => parseDeckSpec(null), /must be an object/);
  assert.throws(() => parseDeckSpec("not an object"), /must be an object/);
  assert.throws(() => parseDeckSpec([]), /must be an object/);
});

test("rejects an unsupported version", () => {
  assert.throws(() => parseDeckSpec({
    version: "2.0",
    title: "Demo",
    slides: [{ id: "slide-001", title: "Demo" }]
  }), /Unsupported DeckSpec version/);
});

test("rejects an empty slides array", () => {
  assert.throws(() => parseDeckSpec({ title: "Demo", slides: [] }), /at least one slide/);
});

test("rejects a missing slides array", () => {
  assert.throws(() => parseDeckSpec({ title: "Demo" }), /at least one slide/);
});

test("rejects a slide missing a required id", () => {
  assert.throws(() => parseDeckSpec({
    title: "Demo",
    slides: [{ title: "No id" }]
  }), /slides\[0\]\.id/);
});

test("rejects an invalid layout value", () => {
  assert.throws(() => parseDeckSpec({
    title: "Demo",
    slides: [{ id: "slide-001", title: "Demo", layout: "carousel" }]
  }), /layout is invalid/);
});

test("rejects non-string bullets", () => {
  assert.throws(() => parseDeckSpec({
    title: "Demo",
    slides: [{ id: "slide-001", title: "Demo", bullets: ["ok", 42] }]
  }), /bullets must be an array of strings/);
});

test("rejects bullets that are not an array", () => {
  assert.throws(() => parseDeckSpec({
    title: "Demo",
    slides: [{ id: "slide-001", title: "Demo", bullets: "not an array" }]
  }), /bullets must be an array of strings/);
});

test("rejects a slide that is not an object", () => {
  assert.throws(() => parseDeckSpec({
    title: "Demo",
    slides: ["not an object"]
  }), /slides\[0\] must be an object/);
});
