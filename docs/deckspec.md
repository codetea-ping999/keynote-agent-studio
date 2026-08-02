# DeckSpec format

`DeckSpec` is the validated intermediate representation between input (Markdown/JSON) and
the AppleScript renderer. Markdown input is compiled into a `DeckSpec` by `src/markdown.js`;
JSON input is validated directly against these rules by `src/deck-schema.js`.

A machine-readable version of this document is available at
[`schema/deckspec.schema.json`](../schema/deckspec.schema.json) (JSON Schema, draft 2020-12).
It is provided for documentation and external tooling — it is not enforced at runtime; the
authoritative validation is the hand-written code in `src/deck-schema.js`.

## Top-level fields

| Field     | Type            | Required | Default   | Notes |
|-----------|-----------------|----------|-----------|-------|
| `version` | string          | no       | `"1.0"`   | Only `"1.0"` is accepted if present. |
| `title`   | string          | yes      | —         | Must be non-empty. |
| `theme`   | string          | no       | `"White"` | Must match an installed Keynote theme; see `keynote-agent list-themes`. Override with `render --theme <name>`. |
| `locale`  | string          | no       | `"ja-JP"` | Informational only. |
| `slides`  | array of Slide  | yes      | —         | Must contain at least one slide. |

## Slide fields

| Field          | Type             | Required | Default        | Notes |
|----------------|------------------|----------|----------------|-------|
| `id`           | string           | yes      | —              | Must be non-empty. |
| `layout`       | string enum      | no       | `"title-body"` | One of `title`, `title-body`, `section`, `blank`. |
| `title`        | string           | no       | `""`           | May be empty. |
| `subtitle`     | string           | no       | (unset)        | Body prose, used when `bullets` is empty. |
| `bullets`      | array of string  | no       | `[]`           | Bullet point text, rendered with a `•` prefix. |
| `speakerNotes` | string           | no       | (unset)        | Presenter notes. |

## Example

See [`examples/demo.json`](../examples/demo.json) for a complete, valid `DeckSpec`.

## Known limitation

`layout` is mapped to a Keynote master slide by numeric position, not by name — this mapping
is only verified for the `White` theme. See the "Known limitation" section in
[`docs/architecture.md`](architecture.md) for details.
