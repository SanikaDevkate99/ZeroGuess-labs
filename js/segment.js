export function segmentText(rawText) {
  if (!rawText || !rawText.trim()) return [];

  // Mask periods inside abbreviations and decimals with a single character (\uE000)
  // so string length and character indices remain 100% identical to rawText.
  const masked = rawText
    .replace(/\b(Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|approx|dept|no|Rs)\./gi, "$1\uE000")
    .replace(/\b([A-Za-z])\.([A-Za-z])\./g, "$1\uE000$2\uE000")
    .replace(/(\d)\.(\d)/g, "$1\uE000$2");

  // Match WhatsApp timestamps/senders: "[10:12 am, 17/12/2026] Priya: " or "17/12/26, 10:12 am - Priya: "
  const waPrefixRx = /^(?:\[(?:\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?,?\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:am|pm)?|\d{1,2}:\d{2}(?::\d{2})?\s*(?:am|pm)?,?\s+\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?)\]\s*(?:-|–)?\s*[^:\n]{1,40}:\s*|\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?,?\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:am|pm)?\s*(?:-|–)\s*[^:\n]{1,40}:\s*)/i;
  // Match standalone email header lines: "From: ...", "Sent: ...", "Subject: ..."
  const emailHeaderLineRx = /^(?:from|sent|to|cc|date|subject|on\s.+wrote):\s*.*$/i;
  // Match email quote prefixes: "> "
  const quotePrefixRx = /^>+\s*/;

  const sentences = [];
  const chunkRegex = /[^\n]+/g;
  let lineMatch;
  let idCounter = 1;

  while ((lineMatch = chunkRegex.exec(masked)) !== null) {
    const lineStart = lineMatch.index;
    const lineMasked = lineMatch[0];

    if (emailHeaderLineRx.test(lineMasked.trim())) {
      continue;
    }

    let contentOffset = 0;
    const waMatch = lineMasked.match(waPrefixRx);
    if (waMatch) {
      contentOffset = waMatch[0].length;
    } else {
      const qMatch = lineMasked.match(quotePrefixRx);
      if (qMatch) contentOffset = qMatch[0].length;
    }

    const bodyMasked = lineMasked.slice(contentOffset);
    if (!bodyMasked.trim()) continue;

    const sentRegex = /[^.!?]+(?:[.!?]+(?=\s|$)|$)/g;
    let sentMatch;

    while ((sentMatch = sentRegex.exec(bodyMasked)) !== null) {
      const rawSlice = sentMatch[0];
      const leadingWs = rawSlice.match(/^\s*/)[0].length;
      const trailingWs = rawSlice.match(/\s*$/)[0].length;

      const start = lineStart + contentOffset + sentMatch.index + leadingWs;
      const end = lineStart + contentOffset + sentMatch.index + rawSlice.length - trailingWs;

      if (end > start) {
        sentences.push({
          id: `s-${idCounter++}`,
          start,
          end,
          text: rawText.slice(start, end)
        });
      }
    }
  }

  return sentences;
}
