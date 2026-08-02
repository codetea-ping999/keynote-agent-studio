# Architecture

## Design principle

LLMs decide content and semantic layout names. Application code owns coordinates,
Keynote master selection, validation, and export. This prevents unstable slide
placement and makes generated decks reproducible.

```text
Markdown / JSON
      |
      v
   DeckSpec
      |
      +--> validation
      |
      v
AppleScript renderer
      |
      +--> .key
      +--> .pdf
```

## Current modules

- `deck-schema.js`: versioned intermediate representation.
- `markdown.js`: basic Markdown-to-DeckSpec compiler.
- `applescript.js`: deterministic AppleScript generator.
- `keynote-renderer.js`: macOS execution adapter.
- `cli.js`: `inspect` and `render` commands.

## Planned modules

1. Template registry and master-slide discovery.
2. Image, chart, table, and diagram blocks.
3. PNG export and visual layout validation.
4. MCP server wrapping the same application core.
5. Optional `.key` package parser adapter for controlled bulk replacement.
