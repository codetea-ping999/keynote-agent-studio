import assert from "node:assert/strict";
import test from "node:test";
import { markdownToDeck } from "../src/markdown.js";

test("throws when input is only separators (no slide content)", () => {
  assert.throws(() => markdownToDeck("---\n---\n---"), /No slide content found/);
});

test("throws for empty string input", () => {
  assert.throws(() => markdownToDeck(""), /non-empty string/);
});

test("throws for whitespace-only input", () => {
  assert.throws(() => markdownToDeck("   \n\n  "), /non-empty string/);
});

test("does not treat bullet-like lines inside a fenced code block as bullets", () => {
  const md = "# Title\n```\n- fake bullet\nsome code\n```\n- real bullet";
  const deck = markdownToDeck(md);
  assert.deepEqual(deck.slides[0].bullets, ["real bullet"]);
  assert.match(deck.slides[0].subtitle, /fake bullet/);
});

test("does not treat a heading-like line inside a fenced code block as the title", () => {
  const md = "```\n# not a heading\n```\n\nreal text";
  const deck = markdownToDeck(md);
  assert.equal(deck.slides[0].title, "Slide 1");
});

test("silently drops an unclosed speaker-notes comment (documented current behavior)", () => {
  const md = "# Title\n<!-- notes: unterminated";
  const deck = markdownToDeck(md);
  assert.equal(deck.slides[0].speakerNotes, undefined);
});

test("handles unicode and emoji in titles and bullets", () => {
  const md = "# 日本語タイトル 🎉\n- 箇条書き一つ目 ✅\n- 箇条書き二つ目";
  const deck = markdownToDeck(md);
  assert.equal(deck.slides[0].title, "日本語タイトル 🎉");
  assert.deepEqual(deck.slides[0].bullets, ["箇条書き一つ目 ✅", "箇条書き二つ目"]);
});

test("drops whitespace-only sections between separators without producing bogus slides", () => {
  const md = "# First\ncontent\n---\n   \n---\n# Second\nmore";
  const deck = markdownToDeck(md);
  assert.equal(deck.slides.length, 2);
  assert.equal(deck.slides[0].title, "First");
  assert.equal(deck.slides[1].title, "Second");
});
