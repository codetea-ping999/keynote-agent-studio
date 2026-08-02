import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { loadDeck } from "../src/load-deck.js";

function withTempDir(fn) {
  const dir = mkdtempSync(join(tmpdir(), "keynote-agent-test-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("throws a clear error when the input file does not exist", () => {
  withTempDir((dir) => {
    const missingPath = join(dir, "does-not-exist.json");
    assert.throws(() => loadDeck(missingPath), /File not found/);
  });
});

test("throws a clear error for malformed JSON, including the file path", () => {
  withTempDir((dir) => {
    const filePath = join(dir, "broken.json");
    writeFileSync(filePath, "{ not valid json", "utf8");
    assert.throws(() => loadDeck(filePath), (error) => {
      assert.match(error.message, /Invalid JSON in/);
      assert.match(error.message, /broken\.json/);
      assert.ok(error.cause instanceof SyntaxError);
      return true;
    });
  });
});

test("throws for an unsupported file extension", () => {
  withTempDir((dir) => {
    const filePath = join(dir, "deck.txt");
    writeFileSync(filePath, "hello", "utf8");
    assert.throws(() => loadDeck(filePath), /Unsupported input format/);
  });
});

test("loads a valid JSON DeckSpec", () => {
  withTempDir((dir) => {
    const filePath = join(dir, "deck.json");
    writeFileSync(filePath, JSON.stringify({
      title: "Demo",
      slides: [{ id: "slide-001", title: "Demo" }]
    }), "utf8");
    const deck = loadDeck(filePath);
    assert.equal(deck.title, "Demo");
  });
});
