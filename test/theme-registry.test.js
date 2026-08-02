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

test("falls back to [White] when osascript is unavailable or fails", () => {
  const original = _internals.execFileSync;
  _internals.execFileSync = () => {
    throw new Error("command not found: osascript");
  };
  try {
    assert.deepEqual(listInstalledThemes(), ["White"]);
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
