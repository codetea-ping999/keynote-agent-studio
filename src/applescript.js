function escapeAppleScript(value) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\"/g, "\\\"")
    .replace(/\r?\n/g, "\\n");
}

function quoted(value) {
  return `"${escapeAppleScript(value)}"`;
}

function bodyText(slide) {
  if (slide.bullets.length > 0) {
    return slide.bullets.map((item) => `• ${item}`).join("\n");
  }
  return slide.subtitle ?? "";
}

export function buildAppleScript(deck, options) {
  const slideCommands = deck.slides.map((slide, index) => {
    const masterIndex = slide.layout === "title" ? 1 : 2;
    const slideRef = index === 0
      ? "set targetSlide to slide 1"
      : `set targetSlide to make new slide with properties {base slide:master slide ${masterIndex}}`;

    return `
      ${slideRef}
      try
        set base slide of targetSlide to master slide ${masterIndex}
      end try
      tell targetSlide
        try
          set object text of default title item to ${quoted(slide.title)}
        end try
        try
          set object text of default body item to ${quoted(bodyText(slide))}
        end try
        ${slide.speakerNotes ? `try\n          set presenter notes to ${quoted(slide.speakerNotes)}\n        end try` : ""}
      end tell`;
  }).join("\n");

  const exportCommand = options.pdfPath
    ? `export theDocument to POSIX file ${quoted(options.pdfPath)} as PDF`
    : "";
  const closeCommand = options.openAfterRender ? "" : "close theDocument saving no";

  return `
set outputFile to POSIX file ${quoted(options.outputPath)}

tell application "Keynote"
  activate
  set theDocument to make new document with properties {document theme:theme ${quoted(deck.theme)}}
  tell theDocument
    ${slideCommands}
    save in outputFile
    ${exportCommand}
  end tell
  ${closeCommand}
end tell
`;
}
