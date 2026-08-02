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
- `theme-registry.js`: queries Keynote for installed theme names (used for validation and `list-themes`).
- `cli.js`: `inspect`, `render`, and `list-themes` commands.

## Known limitation: master-slide index mapping

`applescript.js` maps a slide's `layout` to a Keynote master slide by numeric position
(`master slide 1` / `master slide 2`) rather than by name. This mapping is only known to be
correct for the default `White` theme — other themes may order their master slides
differently, or have fewer master slides, causing the wrong layout (or an AppleScript error)
to be selected. Fixing this properly requires per-theme master-slide name discovery and a
name-based lookup, which is out of scope for v1.0 and tracked as a planned module below.

## Planned modules

1. Name-based master-slide discovery and mapping per theme (fixes the limitation above).
2. Image, chart, table, and diagram blocks.
3. PNG export and visual layout validation.
4. MCP server wrapping the same application core.
5. Optional `.key` package parser adapter for controlled bulk replacement.
