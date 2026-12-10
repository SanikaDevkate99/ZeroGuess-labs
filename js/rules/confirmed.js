export const COMMITMENT_SIGNALS = /\b(need|needs|must|will|shall|should|require|requires|want|wants|include|includes|including|have|has|build|create|launch|deliver|pay|send|provide|provided|share)\b/i;

export const HEDGE_SIGNALS = /\b(maybe|might|perhaps|possibly|around|approx|approximately|sometime|probably|not sure|or maybe|if we|ideally|let's say|should be sorted)\b/i;

export const NEGATION_SIGNALS = /\b(don't|do not|dont|no need|not|without|won't|will not|wont|except|exclude|skip)\b/i;

export const CONFIRMED_RULES = [
  {
    id: "conf-pages",
    category: "Page Count & Structure",
    pattern: /\b(\d+\s*[- ]?page[s]?|landing page|single[- ]?page|multi[- ]?page|(?:menu|about|contact|gallery|pricing|home|services)\s+page)\b/i,
    requireCommitment: true
  },
  {
    id: "conf-features",
    category: "Core Features & Functionality",
    pattern: /\b(digital menu|menu|contact form|booking form|booking system|bookings|whatsapp(?:\s+inquir(?:y|ies)|\s+booking(?:\s+button)?)?|photo gallery|gallery|google maps(?:\s+location)?|location map|pricing cards|testimonials|waitlist(?:\s+signup\s+form)?|signup form|online shop|payment gateway)\b/i,
    requireCommitment: true
   
  },
  {
    id: "conf-scale",
    category: "Project Context & Scale",
    pattern: /\b(digital menu|menu|contact form|booking form|booking system|bookings|whatsapp(?:\s+inquir(?:y|ies)|\s+booking(?:\s+button)?)?|photo gallery|gallery|google maps(?:\s+location)?|location map|pricing cards|testimonials|waitlist(?:\s+signup\s+form)?|signup form|online shop|payment gateway)\b/i,
    requireCommitment: false
  },
  {
    id: "conf-content-owner",
    category: "Content & Asset Ownership",
    pattern: /\b((?:copy|logo|photos|images|content|text)(?:\s+and\s+(?:copy|logo|photos|images|content|text))*\s+(?:will be\s+)?(?:provided|shared|sent)\s+by\s+(?:our team|us|client)|we will (?:share|send|provide)\s+(?:the\s+)?(?:photos|logo|copy|content))\b/i,
    requireCommitment: false,
    rejectIfContains: /\b(later|sometime|someone|usual guys)\b/i
  },
  {
    id: "conf-deadline",
    category: "Confirmed Target Deadline",
    pattern: /\b((?:launch\s+is\s+|by\s+|before\s+)?\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:\s+\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?)\b/i,
    requireCommitment: false
  },
  {
    id: "conf-budget",
    category: "Budget & Commercial Terms",
    pattern: /((?:₹|\$|rs\.?|inr|usd)\s*\d[\d,]*(?:\.\d+)?\s*(?:k|l|lakh|lakhs)?\b|\bbudget\s*(?:is|of)?\s*(?:₹|\$|rs\.?)?\s*\d[\d,]*(?:\.\d+)?\s*(?:k|l|lakh)?)/i,
    requireCommitment: false
  }
];
