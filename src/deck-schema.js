const validLayouts = new Set(["title", "title-body", "section", "blank"]);

function assertString(value, field, { allowEmpty = false } = {}) {
  if (typeof value !== "string" || (!allowEmpty && value.trim().length === 0)) {
    throw new TypeError(`${field} must be ${allowEmpty ? "a string" : "a non-empty string"}.`);
  }
  return value;
}

function parseSlide(input, index) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError(`slides[${index}] must be an object.`);
  }

  const layout = input.layout ?? "title-body";
  if (!validLayouts.has(layout)) {
    throw new TypeError(`slides[${index}].layout is invalid: ${String(layout)}`);
  }

  const bullets = input.bullets ?? [];
  if (!Array.isArray(bullets) || bullets.some((item) => typeof item !== "string")) {
    throw new TypeError(`slides[${index}].bullets must be an array of strings.`);
  }

  return {
    id: assertString(input.id, `slides[${index}].id`),
    layout,
    title: assertString(input.title ?? "", `slides[${index}].title`, { allowEmpty: true }),
    subtitle: input.subtitle === undefined
      ? undefined
      : assertString(input.subtitle, `slides[${index}].subtitle`, { allowEmpty: true }),
    bullets,
    speakerNotes: input.speakerNotes === undefined
      ? undefined
      : assertString(input.speakerNotes, `slides[${index}].speakerNotes`, { allowEmpty: true })
  };
}

export function parseDeckSpec(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("DeckSpec must be an object.");
  }
  if (input.version !== undefined && input.version !== "1.0") {
    throw new TypeError(`Unsupported DeckSpec version: ${String(input.version)}`);
  }
  if (!Array.isArray(input.slides) || input.slides.length === 0) {
    throw new TypeError("slides must contain at least one slide.");
  }

  return {
    version: "1.0",
    title: assertString(input.title, "title"),
    theme: assertString(input.theme ?? "White", "theme"),
    locale: assertString(input.locale ?? "ja-JP", "locale"),
    slides: input.slides.map(parseSlide)
  };
}
