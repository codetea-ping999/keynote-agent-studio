import { parseDeckSpec } from "./deck-schema.js";

function cleanHeading(line) {
  return line.replace(/^#{1,6}\s+/, "").trim();
}

export function markdownToDeck(markdown) {
  if (typeof markdown !== "string" || markdown.trim().length === 0) {
    throw new TypeError("Markdown input must be a non-empty string.");
  }

  const sections = markdown
    .split(/^---\s*$/m)
    .map((section) => section.trim())
    .filter(Boolean);

  const slides = sections.map((section, index) => {
    const lines = section.split(/\r?\n/).map((line) => line.trimEnd());
    const headingIndex = lines.findIndex((line) => /^#{1,6}\s+/.test(line));
    const title = headingIndex >= 0
      ? cleanHeading(lines[headingIndex] ?? "")
      : `Slide ${index + 1}`;
    const bullets = lines
      .filter((line) => /^[-*+]\s+/.test(line.trim()))
      .map((line) => line.trim().replace(/^[-*+]\s+/, ""));
    const prose = lines
      .filter((line, lineIndex) => lineIndex !== headingIndex)
      .filter((line) => line.trim() && !/^[-*+]\s+/.test(line.trim()) && !/^<!--/.test(line.trim()))
      .join("\n")
      .trim();
    const notesMatch = section.match(/<!--\s*notes:\s*([\s\S]*?)-->/i);

    return {
      id: `slide-${String(index + 1).padStart(3, "0")}`,
      layout: index === 0 ? "title" : bullets.length > 0 ? "title-body" : "section",
      title,
      subtitle: prose || undefined,
      bullets,
      speakerNotes: notesMatch?.[1]?.trim()
    };
  });

  return parseDeckSpec({
    version: "1.0",
    title: slides[0]?.title ?? "Untitled Presentation",
    theme: "White",
    locale: "ja-JP",
    slides
  });
}
