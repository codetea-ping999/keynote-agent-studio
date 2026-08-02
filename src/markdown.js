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

  if (sections.length === 0) {
    throw new TypeError(
      "No slide content found in Markdown input. Ensure there is content between '---' separators."
    );
  }

  const slides = sections.map((section, index) => {
    const lines = section.split(/\r?\n/).map((line) => line.trimEnd());

    let inFence = false;
    const isFenceLine = (line) => /^\s*(```|~~~)/.test(line);
    const fenceFlags = lines.map((line) => {
      if (isFenceLine(line)) {
        inFence = !inFence;
        return true;
      }
      return inFence;
    });

    const headingIndex = lines.findIndex((line, i) => !fenceFlags[i] && /^#{1,6}\s+/.test(line));
    const title = headingIndex >= 0
      ? cleanHeading(lines[headingIndex] ?? "")
      : `Slide ${index + 1}`;
    const bullets = lines
      .filter((line, i) => !fenceFlags[i] && /^[-*+]\s+/.test(line.trim()))
      .map((line) => line.trim().replace(/^[-*+]\s+/, ""));
    const prose = lines
      .filter((line, lineIndex) => {
        if (lineIndex === headingIndex) return false;
        if (fenceFlags[lineIndex]) return true;
        const trimmed = line.trim();
        return trimmed && !/^[-*+]\s+/.test(trimmed) && !/^<!--/.test(trimmed);
      })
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
