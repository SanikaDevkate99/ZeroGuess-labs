export const COMMITMENT_SIGNALS = /\b(need|needs|must|will|shall|should|require|requires|want|wants|include|includes|including|have|has|build|create|develop|design|launch|deliver|pay|send|provide|provided|share)\b/i;

export const HEDGE_SIGNALS = /\b(maybe|might|perhaps|possibly|around|approx|approximately|sometime|probably|not sure|or maybe|if we|ideally|let's say|should be sorted)\b/i;

export const NEGATION_SIGNALS = /\b(don't|do not|dont|no need|not|without|won't|will not|wont|except|exclude|skip)\b/i;

export const CONFIRMED_RULES = [
  {
    id: "conf-pages",
    category: "Page Count & Site Structure",
    pattern: /\b(\d+\s*[- ]?(?:page|screen|view|module)[s]?|landing page|single[- ]?page|multi[- ]?page|(?:menu|about|contact|gallery|pricing|home|services|dashboard|admin)\s+(?:page|screen|panel))\b/gi,
    requireCommitment: true
  },
  {
    id: "conf-features",
    category: "Core Features & Functionality",
    pattern: /\b(digital menu|menu|contact form|booking form|booking system|bookings|whatsapp(?:\s+inquir(?:y|ies)|\s+booking(?:\s+button)?)?|photo gallery|gallery|google maps(?:\s+location)?|location map|pricing cards|testimonials|waitlist(?:\s+signup\s+form)?|signup form|online shop|payment gateway|user authentication|authentication|login(?:\s+system)?|admin panel|dashboard|live analytics|analytics|search(?:\s+bar|\s+filter)?|notifications?|api integration|cms|blog|shopping cart|cart|checkout)\b/gi,
    requireCommitment: true
  },
  {
    id: "conf-platform",
    category: "Platform & Domain Type",
    pattern: /\b(web\s*app(?:lication)?|mobile\s*app|ios\s+and\s+android|saas(?:\s+startup|\s+platform)?|e-?commerce(?:\s+store|\s+site)?|portfolio\s+website|client\s+portal)\b/gi,
    requireCommitment: true
  },
  {
    id: "conf-content-owner",
    category: "Content, Copy & Media Ownership",
    pattern: /\b((?:copy|logo|photos|images|content|text|assets|branding)(?:\s+(?:and|,)\s+(?:copy|logo|photos|images|content|text|assets|branding))*\s+(?:will be\s+)?(?:provided|shared|sent|supplied)\s+by\s+(?:our team|us|the client|client)|we will (?:share|send|provide)\s+(?:the\s+)?(?:photos|logo|copy|content|assets))\b/gi,
    requireCommitment: false,
    rejectIfContains: /\b(later|sometime|someone|usual guys)\b/i
  },
  {
    id: "conf-deadline",
    category: "Confirmed Launch Deadline",
    pattern: /\b((?:launch\s+is\s+|target\s+delivery\s+is\s+|by\s+|before\s+|deadline\s*(?:is|:)?\s*)?\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:\s+\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?(?:\s*,?\s*\d{4})?)\b/gi,
    requireCommitment: false
  },
  {
    id: "conf-budget",
    category: "Budget & Payment Terms",
    pattern: /((?:₹|\$|€|£|rs\.?|inr|usd)\s*\d[\d,]*(?:\.\d+)?\s*(?:k|l|lakh|lakhs|m)?\b|\bbudget\s*(?:is|of|:)?\s*(?:₹|\$|€|£|rs\.?|inr|usd)?\s*\d[\d,]*(?:\.\d+)?\s*(?:k|l|lakh|lakhs)?)/gi,
    requireCommitment: false
  }
];
