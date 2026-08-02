import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { renderKeynote, _internals as rendererInternals } from "../src/keynote-renderer.js";
import { _internals as themeInternals, resetThemeCache } from "../src/theme-registry.js";
import { parseDeckSpec } from "../src/deck-schema.js";

function withDarwinPlatform(fn) {
  const original = Object.getOwnPropertyDescriptor(process, "platform");
  Object.defineProperty(process, "platform", { value: "darwin", configurable: true });
  try {
    return fn();
  } finally {
    Object.defineProperty(process, "platform", original);
  }
}

function withMockedExec(execImpl, fn) {
  const originalExec = rendererInternals.execFileSync;
  const originalThemeExec = themeInternals.execFileSync;
  rendererInternals.execFileSync = execImpl;
  themeInternals.execFileSync = () => "White";
  resetThemeCache();
  try {
    return fn();
  } finally {
    rendererInternals.execFileSync = originalExec;
    themeInternals.execFileSync = originalThemeExec;
    resetThemeCache();
  }
}

function withTempDir(fn) {
  const dir = mkdtempSync(join(tmpdir(), "keynote-agent-test-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const sampleDeck = parseDeckSpec({
  title: "Demo",
  slides: [{ id: "slide-001", title: "Demo" }]
});

test("throws with a non-macOS-specific message on unsupported platforms", () => {
  const original = Object.getOwnPropertyDescriptor(process, "platform");
  Object.defineProperty(process, "platform", { value: "linux", configurable: true });
  try {
    assert.throws(
      () => renderKeynote(sampleDeck, { outputPath: "/tmp/out.key" }),
      /requires macOS/
    );
  } finally {
    Object.defineProperty(process, "platform", original);
  }
});

test("wraps osascript failures with captured stderr", () => {
  withDarwinPlatform(() => {
    withTempDir((dir) => {
      withMockedExec(() => {
        const error = new Error("Command failed");
        error.stderr = Buffer.from("Keynote got an error: theme not found");
        error.status = 1;
        throw error;
      }, () => {
        assert.throws(
          () => renderKeynote(sampleDeck, { outputPath: join(dir, "out.key") }),
          /Keynote automation failed: Keynote got an error: theme not found/
        );
      });
    });
  });
});

test("throws when the .key output file was not actually created", () => {
  withDarwinPlatform(() => {
    withTempDir((dir) => {
      withMockedExec(() => {
        // simulate osascript succeeding without writing the output file
        return "";
      }, () => {
        assert.throws(
          () => renderKeynote(sampleDeck, { outputPath: join(dir, "out.key") }),
          /did not produce the expected output file/
        );
      });
    });
  });
});

test("throws when the PDF file was not created despite a successful osascript run", () => {
  withDarwinPlatform(() => {
    withTempDir((dir) => {
      const outputPath = join(dir, "out.key");
      withMockedExec(() => {
        writeFileSync(outputPath, "fake key file");
        return "";
      }, () => {
        assert.throws(
          () => renderKeynote(sampleDeck, { outputPath, pdfPath: join(dir, "out.pdf") }),
          /PDF export failed/
        );
      });
    });
  });
});

test("passes a timeout to execFileSync so a hung osascript cannot block forever", () => {
  withDarwinPlatform(() => {
    withTempDir((dir) => {
      const outputPath = join(dir, "out.key");
      let receivedOptions;
      withMockedExec((command, args, options) => {
        receivedOptions = options;
        writeFileSync(outputPath, "fake key file");
        return "";
      }, () => {
        renderKeynote(sampleDeck, { outputPath });
      });
      assert.ok(typeof receivedOptions.timeout === "number" && receivedOptions.timeout > 0);
    });
  });
});
