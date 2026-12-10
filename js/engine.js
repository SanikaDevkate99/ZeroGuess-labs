import { segmentText } from "./segment.js";
import {
    COMMITMENT_SIGNALS,
    HEDGE_SIGNALS,
    NEGATION_SIGNALS,
    CONFIRMED_RULES
} from "./rules/confirmed.js";
import { UNCLEAR_LEXICON } from "./rules/unclear.js";
import { MISSING_PILLARS } from "./rules/missing.js";

export function analyzeRequest(rawText) {
    const sentences = segmentText(rawText);
    const rawFindings = [];
    let idSeq = 1;

    for (const sent of sentences) {
        for (const entry of UNCLEAR_LEXICON) {
            if (entry.ignoreIf && entry.ignoreIf.some((rx) => rx.test(sent.text))) {
                continue;
            }

            entry.pattern.lastIndex = 0;
            let match;
            while ((match = entry.pattern.exec(sent.text)) !== null) {
                const start = sent.start + match.index;
                const end = start + match[0].length;
                rawFindings.push({
                    id: `f-${idSeq++}`,
                    type: "unclear",
                    category: entry.term,
                    start,
                    end,
                    sentenceStart: sent.start,
                    sentenceEnd: sent.end,
                    quote: rawText.slice(start, end),
                    reason: entry.risk
                });
            }
        }

        for (const rule of CONFIRMED_RULES) {
            if (rule.rejectIfContains && rule.rejectIfContains.test(sent.text)) {
                continue;
            }

            rule.pattern.lastIndex = 0;
            let match;
            while ((match = rule.pattern.exec(sent.text)) !== null) {
                const start = sent.start + match.index;
                let end = start + match[0].length;
                while (end > start && /[\s,.;:]/.test(rawText[end - 1])) {
                    end--;
                }
                const prefixWindow = sent.text.slice(Math.max(0, match.index - 45), match.index);
                if (NEGATION_SIGNALS.test(prefixWindow)) {
                    rawFindings.push({
                        id: `f-${idSeq++}`,
                        type: "excluded",
                        category: rule.category,
                        start,
                        end,
                        sentenceStart: sent.start,
                        sentenceEnd: sent.end,
                        quote: rawText.slice(start, end),
                        reason: "Explicitly excluded by client negation in this sentence."
                    });
                    continue;
                }
                if (HEDGE_SIGNALS.test(sent.text)) {
                    rawFindings.push({
                        id: `f-${idSeq++}`,
                        type: "unclear",
                        category: `Tentative: ${rule.category}`,
                        start,
                        end,
                        sentenceStart: sent.start,
                        sentenceEnd: sent.end,
                        quote: rawText.slice(start, end),
                        reason: "Mentioned with hedging/uncertainty — confirm before treating as committed scope."
                    });
                    continue;
                }

                if (rule.requireCommitment && !COMMITMENT_SIGNALS.test(sent.text)) {
                    continue;
                }

                rawFindings.push({
                    id: `f-${idSeq++}`,
                    type: "confirmed",
                    category: rule.category,
                    start,
                    end,
                    sentenceStart: sent.start,
                    sentenceEnd: sent.end,
                    quote: rawText.slice(start, end),
                    reason: `Explicitly stated in client request (${sent.text}).`
                });
            }
        }
    }

    const verified = rawFindings.filter(
        (f) => f.start >= 0 && f.end <= rawText.length && rawText.slice(f.start, f.end) === f.quote
    );

    const priorityMap = { unclear: 3, excluded: 2, confirmed: 1 };
    const sorted = [...verified].sort((a, b) => {
        if (a.start !== b.start) return a.start - b.start;
        if (priorityMap[b.type] !== priorityMap[a.type]) {
            return priorityMap[b.type] - priorityMap[a.type];
        }
        return b.end - b.start - (a.end - a.start);
    });

    const nonOverlapping = [];
    let lastEnd = -1;
    for (const item of sorted) {
        if (item.start >= lastEnd) {
            nonOverlapping.push(item);
            lastEnd = item.end;
        }
    }

    const confirmed = nonOverlapping.filter((f) => f.type === "confirmed");
    const unclear = nonOverlapping.filter((f) => f.type === "unclear");
    const excluded = nonOverlapping.filter((f) => f.type === "excluded");

    const missing = [];
    for (const pillar of MISSING_PILLARS) {
        const hasConfirmedForField = confirmed.some((c) => c.category === pillar.field);
        if (!hasConfirmedForField && !pillar.presenceSignals.test(rawText)) {
            missing.push({
                id: pillar.id,
                type: "missing",
                category: pillar.field,
                priority: pillar.priority,
                question: pillar.question,
                reason: "Not specified anywhere in the client request."
            });
        }
    }

    const confirmedCategories = new Set(confirmed.map((c) => c.category)).size;
    const penalty = unclear.length * 6 + missing.length * 8;
    const rawScore = Math.round((confirmedCategories / MISSING_PILLARS.length) * 100 - penalty * 0.35);
    const score = rawText.trim() ? Math.max(12, Math.min(100, rawScore)) : 0;

    return {
        rawText,
        sentences,
        confirmed,
        unclear,
        missing,
        excluded,
        highlightSpans: nonOverlapping,
        score
    };
}
