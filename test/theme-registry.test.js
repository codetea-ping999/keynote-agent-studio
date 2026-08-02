import assert from "node:assert/strict";
import test from "node:test";
import { _internals, isThemeAvailable, listInstalledThemes, resetThemeCache } from "../src/theme-registry.js";

test.beforeEach(() => {
  resetThemeCache();
});

test("parses a comma-separated theme list from osascript output", () => {
  const original = _internals.execFileSync;
  _internals.execFileSync = () => "White, Basic Black, Photo Essay";
  try {
    assert.deepEqual(listInstalledThemes(), ["White", "Basic Black", "Photo Essay"]);
  } finally {
    _internals.execFileSync = original;
  }
});

test("throws a clear error instead of silently falling back when osascript fails", () => {
  const original = _internals.execFileSync;
  _internals.execFileSync = () => {
    const error = new Error("Command failed");
    error.stderr = Buffer.from('execution error: Keynote got an error: Application isn\'t running. (-600)');
    throw error;
  };
  try {
    assert.throws(
      () => listInstalledThemes(),
      /Failed to query installed Keynote themes: .*Application isn't running/
    );
  } finally {
    _internals.execFileSync = original;
  }
});

test("activates Keynote before querying themes (so it works even if Keynote wasn't already running)", () => {
  const original = _internals.execFileSync;
  let receivedScript;
  _internals.execFileSync = (command, args) => {
    receivedScript = args[1];
    return "White";
  };
  try {
    listInstalledThemes();
    assert.match(receivedScript, /activate/);
    assert.match(receivedScript, /get name of every theme|name of every theme/);
  } finally {
    _internals.execFileSync = original;
  }
});

test("isThemeAvailable reflects the installed theme list", () => {
  const original = _internals.execFileSync;
  _internals.execFileSync = () => "White, Basic Black";
  try {
    assert.equal(isThemeAvailable("Basic Black"), true);
    assert.equal(isThemeAvailable("Nonexistent Theme"), false);
  } finally {
    _internals.execFileSync = original;
  }
});
