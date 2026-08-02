# Issues for Keynote Agent Studio

> **Status: All 12 items below have been resolved.** See the "Resolution" note under each
> item and the corresponding GitHub Issue (numbering differs slightly from this file — see
> the mapping table at the end) for details. This file is kept for historical context; the
> GitHub Issues remain the authoritative record.

## Bug Reports

### 1. Missing error handling in CLI (HIGH PRIORITY) — RESOLVED
**File**: `src/cli.js`
**Issue**: The CLI doesn't catch errors from `loadDeck()` or `renderKeynote()`, causing unhandled promise rejections or uncaught exceptions that crash ungracefully.
**Example**: If a Markdown file has invalid JSON embedded, the user gets a raw stack trace instead of a helpful error message.
**Solution**: Wrap commands in try-catch and provide user-friendly error messages.
**Resolution**: `main()` is now wrapped in a top-level `try/catch` that prints `Error: <message>` and exits with code 1 (stack traces available via `DEBUG=1`). Corresponds to GitHub Issue #1.

### 2. No file existence validation (MEDIUM PRIORITY) — RESOLVED
**File**: `src/load-deck.js:8`
**Issue**: `readFileSync()` is called without checking if the file exists first, resulting in a cryptic error if the file is not found.
**Impact**: Users get unhelpful error messages like "ENOENT: no such file or directory" instead of "The file 'path/to/file.md' was not found."
**Solution**: Check file existence before reading or provide better error handling.
**Resolution**: `existsSync()` check added before `readFileSync()`, throwing `File not found: <absolute path>`. Corresponds to GitHub Issue #3.

### 3. JSON parse errors not caught (MEDIUM PRIORITY) — RESOLVED
**File**: `src/load-deck.js:15`
**Issue**: `JSON.parse()` can throw a `SyntaxError` if the JSON is malformed, but there's no error handling.
**Impact**: Users get a raw SyntaxError stack trace instead of a message indicating which JSON file is invalid.
**Solution**: Wrap JSON.parse in try-catch.
**Resolution**: `JSON.parse()` is wrapped in try/catch; `SyntaxError`s are rethrown as `Invalid JSON in <path>: <message>` with the original error attached via `{ cause }`. Corresponds to GitHub Issue #4.

### 4. Hardcoded theme "White" may not exist (MEDIUM PRIORITY) — RESOLVED
**File**: `src/deck-schema.js:53`, `src/markdown.js:46`
**Issue**: Theme defaults to "White" which may not be available on all Keynote installations or language versions.
**Impact**: Rendering fails with an AppleScript error if the theme doesn't exist.
**Solution**: Add validation for theme availability or provide a way to list available themes.
**Resolution**: New `src/theme-registry.js` queries installed Keynote themes; `renderKeynote()` validates `deck.theme` against that list before running AppleScript and fails with a message listing available themes. `render --theme <name>` and `keynote-agent list-themes` were also added (see Issue #11 below). Corresponds to GitHub Issue #5.

### 5. AppleScript errors not surfaced (HIGH PRIORITY) — RESOLVED
**File**: `src/keynote-renderer.js:26`
**Issue**: `execFileSync()` runs osascript but doesn't capture stderr or validate that the script succeeded. AppleScript errors are silent.
**Impact**: Users don't know why a presentation failed to render.
**Solution**: Capture and display stderr/stdout, and validate osascript exit code.
**Resolution**: `stdio` changed to capture stdout/stderr; failures are rethrown as `Keynote automation failed: <stderr>` with a 120s timeout to prevent indefinite hangs. Corresponds to GitHub Issue #2.

### 6. No validation that PDF export succeeded (MEDIUM PRIORITY) — RESOLVED
**File**: `src/keynote-renderer.js`, `src/applescript.js`
**Issue**: The code doesn't verify that the PDF file was actually created or that the export command succeeded.
**Impact**: Users might think PDF export worked when it actually failed silently.
**Solution**: Check that the PDF file exists and has non-zero size after export.
**Resolution**: After `osascript` returns, `renderKeynote()` verifies the `.key` output exists and, if requested, that the PDF exists with non-zero size; otherwise it throws. Corresponds to GitHub Issue #6.

---

## Enhancement Requests

### 7. Better markdown edge case handling (LOW PRIORITY) — RESOLVED
**File**: `src/markdown.js:12-15`
**Issue**: Markdown sections split by `---` could result in empty sections or edge cases not properly handled.
**Example**: A file with only `---` separators produces empty slides.
**Suggested fix**: Filter out completely empty sections and handle malformed separators more gracefully.
**Resolution**: Separator-only input now throws a clear `No slide content found in Markdown input.` error instead of falling through to a generic schema error. Fenced code blocks are now tracked so bullet/heading-like lines inside ``` blocks are no longer misparsed. The inherent ambiguity of `---` (separator vs. horizontal rule vs. setext heading vs. YAML frontmatter) is documented as a known limitation in `README.md` rather than silently "fixed". Corresponds to GitHub Issue #7.

### 8. Add output directory creation guidance (LOW PRIORITY) — RESOLVED
**File**: `README.md`
**Issue**: Examples reference `./out/demo.key` but don't mention that the directory must exist or be created.
**Suggested improvement**: Add a note that output directories are created automatically, or provide a setup script.
**Resolution**: The code already created output directories automatically (`mkdirSync(..., { recursive: true })`); README now documents this explicitly. Corresponds to GitHub Issue #8.

### 9. Improve AppleScript string escaping (LOW PRIORITY) — RESOLVED
**File**: `src/applescript.js:2-5`
**Issue**: The escaping logic handles `\`, `"`, and `\n`, but may not handle all edge cases (e.g., null bytes, Unicode surrogate pairs).
**Suggested fix**: Add comprehensive tests for edge cases in string escaping.
**Resolution**: `test/applescript.test.js` now covers quotes, backslashes, newlines, and combinations thereof in slide text. Folded into the Issue #9/#10 test-coverage work below (tracked as part of GitHub Issue #9, "Insufficient test coverage for error cases").

### 10. Expand test coverage (LOW PRIORITY) — RESOLVED
**File**: `test/deck-schema.test.js`
**Issue**: Tests cover happy paths but lack tests for:
  - Invalid input (wrong types, missing fields)
  - Edge cases (empty strings, very long strings)
  - Error conditions (malformed JSON, missing files)
  - AppleScript generation with special characters
**Suggested fix**: Add comprehensive test suite including error cases.
**Resolution**: Test suite expanded from 3 to 38 tests across 6 files (`load-deck.test.js`, `applescript.test.js`, `markdown-edge-cases.test.js`, `keynote-renderer.test.js`, `theme-registry.test.js`, plus expanded `deck-schema.test.js`), covering missing files, malformed JSON, invalid DeckSpec shapes, AppleScript escaping, Markdown edge cases, and renderer error paths (via a test-seam pattern for `execFileSync`, since Node's core module exports can't be mocked directly). Corresponds to GitHub Issue #9.

### 11. Add support for multiple themes (LOW PRIORITY) — RESOLVED
**File**: `src/deck-schema.js`, `src/applescript.js`
**Issue**: Currently only supports a single hardcoded theme. Would be useful to detect available themes or provide a list.
**Suggested enhancement**: Add a `list-themes` command to inspect available Keynote themes.
**Resolution**: `keynote-agent list-themes` lists installed Keynote themes; `render --theme <name>` overrides the deck's theme. The master-slide index mapping remaining theme-dependent is documented as a known limitation (`docs/architecture.md`) and deferred to a future release. Corresponds to GitHub Issue #10.

### 12. Missing documentation for JSON format (LOW PRIORITY) — RESOLVED
**File**: `docs/`, `examples/demo.json`
**Issue**: The README has Markdown format documented but no schema documentation for JSON DeckSpec format.
**Suggested fix**: Add detailed schema documentation or JSON schema file.
**Resolution**: Added `docs/deckspec.md` (prose documentation) and `schema/deckspec.schema.json` (JSON Schema draft 2020-12), both referenced from `README.md`. Corresponds to GitHub Issue #11.

---

## GitHub Issue number mapping

This file's numbering (1-12) predates the GitHub Issues and does not match 1:1. Mapping:

| This file | GitHub Issue |
|-----------|---------------|
| #1  | #1  |
| #2  | #3  |
| #3  | #4  |
| #4  | #5  |
| #5  | #2  |
| #6  | #6  |
| #7  | #7  |
| #8  | #8  |
| #9  | #9 (partial) |
| #10 | #9 (partial) |
| #11 | #10 |
| #12 | #11 |
