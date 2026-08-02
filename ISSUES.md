# Issues for Keynote Agent Studio

## Bug Reports

### 1. Missing error handling in CLI (HIGH PRIORITY)
**File**: `src/cli.js`
**Issue**: The CLI doesn't catch errors from `loadDeck()` or `renderKeynote()`, causing unhandled promise rejections or uncaught exceptions that crash ungracefully.
**Example**: If a Markdown file has invalid JSON embedded, the user gets a raw stack trace instead of a helpful error message.
**Solution**: Wrap commands in try-catch and provide user-friendly error messages.

### 2. No file existence validation (MEDIUM PRIORITY)
**File**: `src/load-deck.js:8`
**Issue**: `readFileSync()` is called without checking if the file exists first, resulting in a cryptic error if the file is not found.
**Impact**: Users get unhelpful error messages like "ENOENT: no such file or directory" instead of "The file 'path/to/file.md' was not found."
**Solution**: Check file existence before reading or provide better error handling.

### 3. JSON parse errors not caught (MEDIUM PRIORITY)
**File**: `src/load-deck.js:15`
**Issue**: `JSON.parse()` can throw a `SyntaxError` if the JSON is malformed, but there's no error handling.
**Impact**: Users get a raw SyntaxError stack trace instead of a message indicating which JSON file is invalid.
**Solution**: Wrap JSON.parse in try-catch.

### 4. Hardcoded theme "White" may not exist (MEDIUM PRIORITY)
**File**: `src/deck-schema.js:53`, `src/markdown.js:46`
**Issue**: Theme defaults to "White" which may not be available on all Keynote installations or language versions.
**Impact**: Rendering fails with an AppleScript error if the theme doesn't exist.
**Solution**: Add validation for theme availability or provide a way to list available themes.

### 5. AppleScript errors not surfaced (HIGH PRIORITY)
**File**: `src/keynote-renderer.js:26`
**Issue**: `execFileSync()` runs osascript but doesn't capture stderr or validate that the script succeeded. AppleScript errors are silent.
**Impact**: Users don't know why a presentation failed to render.
**Solution**: Capture and display stderr/stdout, and validate osascript exit code.

### 6. No validation that PDF export succeeded (MEDIUM PRIORITY)
**File**: `src/keynote-renderer.js`, `src/applescript.js`
**Issue**: The code doesn't verify that the PDF file was actually created or that the export command succeeded.
**Impact**: Users might think PDF export worked when it actually failed silently.
**Solution**: Check that the PDF file exists and has non-zero size after export.

---

## Enhancement Requests

### 7. Better markdown edge case handling (LOW PRIORITY)
**File**: `src/markdown.js:12-15`
**Issue**: Markdown sections split by `---` could result in empty sections or edge cases not properly handled.
**Example**: A file with only `---` separators produces empty slides.
**Suggested fix**: Filter out completely empty sections and handle malformed separators more gracefully.

### 8. Add output directory creation guidance (LOW PRIORITY)
**File**: `README.md`
**Issue**: Examples reference `./out/demo.key` but don't mention that the directory must exist or be created.
**Suggested improvement**: Add a note that output directories are created automatically, or provide a setup script.

### 9. Improve AppleScript string escaping (LOW PRIORITY)
**File**: `src/applescript.js:2-5`
**Issue**: The escaping logic handles `\`, `"`, and `\n`, but may not handle all edge cases (e.g., null bytes, Unicode surrogate pairs).
**Suggested fix**: Add comprehensive tests for edge cases in string escaping.

### 10. Expand test coverage (LOW PRIORITY)
**File**: `test/deck-schema.test.js`
**Issue**: Tests cover happy paths but lack tests for:
  - Invalid input (wrong types, missing fields)
  - Edge cases (empty strings, very long strings)
  - Error conditions (malformed JSON, missing files)
  - AppleScript generation with special characters
**Suggested fix**: Add comprehensive test suite including error cases.

### 11. Add support for multiple themes (LOW PRIORITY)
**File**: `src/deck-schema.js`, `src/applescript.js`
**Issue**: Currently only supports a single hardcoded theme. Would be useful to detect available themes or provide a list.
**Suggested enhancement**: Add a `list-themes` command to inspect available Keynote themes.

### 12. Missing documentation for JSON format (LOW PRIORITY)
**File**: `docs/`, `examples/demo.json`
**Issue**: The README has Markdown format documented but no schema documentation for JSON DeckSpec format.
**Suggested fix**: Add detailed schema documentation or JSON schema file.

---

## Summary

**Critical (should fix before v1.0)**:
- Issue #1: CLI error handling
- Issue #5: AppleScript error visibility

**High (should fix before v1.0)**:
- Issue #2: File existence validation
- Issue #3: JSON parse error handling
- Issue #4: Theme validation

**Medium (nice to have)**:
- Issue #6: PDF export verification
- Issue #7: Markdown edge cases
- Issue #8: Output directory documentation

**Low (future enhancements)**:
- Issue #9: AppleScript escaping edge cases
- Issue #10: Test coverage expansion
- Issue #11: Multiple themes support
- Issue #12: JSON schema documentation
