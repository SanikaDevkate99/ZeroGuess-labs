/**
 * Splits raw client text into sentences/lines while preserving exact {start, end} offsets
 * in the original immutable string. Protects abbreviations (Mr., e.g., Rs.) and decimals.
 */
export function segmentText(rawText) {
  if (!rawText || !rawText.trim()) return [];

  // Mask periods inside abbreviations and decimals with a single character placeholder (\uE000)
  // so string length and character indices remain 100% identical to rawText!
  const masked = rawText
    .replace(/\b(Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|approx|dept|no|Rs)\./gi, "$1\uE000")
    .replace(/\b([A-Za-z])\.([A-Za-z])\./g, "$1\uE000$2\uE000") // e.g., i.e.
    .replace(/(\d)\.(\d)/g, "$1\uE000$2"); // 1.5L, $1.5k

  const sentences = [];
  // Match chunks terminated by sentence punctuation (.!?) or newlines/bullets
  const chunkRegex = /[^\n]+/g;
  let lineMatch;
  let idCounter = 1;

  while ((lineMatch = chunkRegex.exec(masked)) !== null) {
    const lineStart = lineMatch.index;
    const lineMasked = lineMatch[0];

    // Split line into sentences on . ! ? followed by whitespace or end-of-line
    const sentRegex = /[^.!?]+(?:[.!?]+(?=\s|$)|$)/g;
    let sentMatch;

    while ((sentMatch = sentRegex.exec(lineMasked)) !== null) {
      const rawSlice = sentMatch[0];
      const leadingWs = rawSlice.match(/^\s*/)[0].length;
      const trailingWs = rawSlice.match(/\s*$/)[0].length;

      const start = lineStart + sentMatch.index + leadingWs;
      const end = lineStart + sentMatch.index + rawSlice.length - trailingWs;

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
