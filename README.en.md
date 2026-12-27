# Keynote Agent Studio

[日本語](README.md) · [DeckSpec reference](docs/deckspec.md) · [Architecture](docs/architecture.md)

Turn Markdown or JSON into a validated slide outline. Review titles, layouts, bullets and presenter notes before opening Keynote.

![Fictional Night Sky Club outline with a title slide and a two-item field kit, followed by a separate Keynote export step](docs/outline.svg)

## Inspect a fictional deck

With Node.js 20+ in the project root, inspect [Night Sky Club](docs/night.md) without launching Keynote.

```sh
node src/cli.js inspect docs/night.md
```

Look for two entries in the JSON printed to stdout. The first uses the `title` layout. The second uses `title-body` with “Red torch” and “Star map” as bullets. A JSON DeckSpec can also be passed directly to the same command.

Use a standalone `---` between slides and ATX headings for titles. Add presenter notes with `<!-- notes: Check the weather -->`. Avoid YAML front matter and underline-style headings because the parser treats standalone triple dashes as slide boundaries.

## Render separately on macOS

Rendering uses AppleScript and needs Keynote and macOS Automation permission. Check installed theme names first. Replace White with the exact local name if needed.

```sh
node src/cli.js list-themes
node src/cli.js render docs/night.md --theme "White" --output out/night.key --pdf out/night.pdf
```

Omit `--pdf out/night.pdf` for Keynote alone. Master slides are selected by position, so check the final layout after changing themes. Inspection cannot verify the installed theme or final appearance. Images, charts, tables, automated visual checks and LLM integration remain roadmap items.

[MIT](LICENSE)
