import { analyzeRequest } from "./engine.js";
import { MISSING_PILLARS } from "./rules/missing.js";

export function computeScopeDiff(initialAnalysis, replyText) {
  const cleanReply = (replyText || "").trim();
  if (!cleanReply) {
    return null;
  }

  const replyAnalysis = analyzeRequest(cleanReply);
  const v1ConfirmedFields = new Set(initialAnalysis.confirmed.map((c) => c.category));

  // Items newly confirmed by the client's reply
  const resolvedItems = [];
  for (const item of replyAnalysis.confirmed) {
    resolvedItems.push({
      ...item,
      wasMissing: !v1ConfirmedFields.has(item.category),
      source: "reply"
    });
  }

  // Merge initial + reply confirmed items
  const mergedConfirmed = [
    ...initialAnalysis.confirmed.map((c) => ({ ...c, source: "initial" })),
    ...resolvedItems
  ];

  const mergedExcluded = [
    ...initialAnalysis.excluded,
    ...replyAnalysis.excluded
  ];

  // Recompute remaining missing pillars after reply
  const mergedConfirmedFields = new Set(mergedConfirmed.map((c) => c.category));
  const combinedRaw = `${initialAnalysis.rawText}\n${cleanReply}`;
  const remainingMissing = [];

  for (const pillar of MISSING_PILLARS) {
    if (!mergedConfirmedFields.has(pillar.field) && !pillar.presenceSignals.test(combinedRaw)) {
      remainingMissing.push({
        id: pillar.id,
        type: "missing",
        category: pillar.field,
        priority: pillar.priority,
        question: pillar.question,
        reason: "Still not specified after client reply."
      });
    }
  }

  // Compute v2 readiness score
  const confirmedCategories = new Set(mergedConfirmed.map((c) => c.category)).size;
  const totalUnclear = initialAnalysis.unclear.length + replyAnalysis.unclear.length;
  const penalty = totalUnclear * 5 + remainingMissing.length * 8;
  const rawV2Score = Math.round((confirmedCategories / MISSING_PILLARS.length) * 100 - penalty * 0.3);
  const v2Score = Math.max(initialAnalysis.score, Math.min(100, rawV2Score));

  return {
    replyText: cleanReply,
    replyAnalysis,
    resolvedItems,
    hedgedInReply: replyAnalysis.unclear,
    excludedInReply: replyAnalysis.excluded,
    mergedConfirmed,
    mergedExcluded,
    remainingMissing,
    v1Score: initialAnalysis.score,
    v2Score,
    deltaScore: v2Score - initialAnalysis.score
  };
}
