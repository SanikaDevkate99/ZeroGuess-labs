export const UNCLEAR_LEXICON = [
    {
        id: "unc-modern",
        term: "modern",
        pattern: /(?<![\p{L}\p{N}])modern(?![\p{L}\p{N}])/giu,
        ignoreIf: [/modern art/i, /modern history/i],
        risk: "Subjective design style — clarify dark/light theme, typography, or 1–2 reference websites."
    },
    {
        id: "unc-simple",
        term: "simple",
        pattern: /(?<![\p{L}\p{N}])simple(?![\p{L}\p{N}])/giu,
        ignoreIf: [/simple syrup/i, /simple syrups/i],
        risk: "Ambiguous scope complexity — confirm exact page count and whether custom backend logic is needed."
    },
    {
        id: "unc-clean",
        term: "clean",
        pattern: /(?<![\p{L}\p{N}])clean(?![\p{L}\p{N}])/giu,
        ignoreIf: [/clean energy/i, /clean water/i],
        risk: "Subjective layout preference — confirm visual references and brand guidelines."
    },
    {
        id: "unc-user-friendly",
        term: "user-friendly",
        pattern: /(?<![\p{L}\p{N}])user[- ]?friendly(?![\p{L}\p{N}])/giu,
        risk: "Unmeasurable UX claim — define mobile-first breakpoints and key conversion actions."
    },
    {
        id: "unc-quickly",
        term: "quickly",
        pattern: /(?<![\p{L}\p{N}])quickly(?![\p{L}\p{N}])/giu,
        risk: "No calendar date — replace 'quickly' with a fixed delivery milestone."
    },
    {
        id: "unc-asap",
        term: "asap",
        pattern: /(?<![\p{L}\p{N}])asap(?![\p{L}\p{N}])/giu,
        risk: "Urgent without a fixed date — clarify exact launch date and feedback turnaround time."
    },
    {
        id: "unc-later",
        term: "later",
        pattern: /(?<![\p{L}\p{N}])later(?![\p{L}\p{N}])/giu,
        risk: "Open-ended dependency — set a firm cutoff date for receiving client content/assets."
    },
    {
        id: "unc-sometime",
        term: "sometime",
        pattern: /(?<![\p{L}\p{N}])sometime(?:\s+next\s+week)?(?![\p{L}\p{N}])/giu,
        risk: "Uncommitted schedule — pin down an exact date for asset delivery."
    },
    {
        id: "unc-hedges",
        term: "hedged requirement",
        pattern: /(?<![\p{L}\p{N}])(maybe|might|around|or maybe|end of month|before next weekend|before the \d{1,2}(?:st|nd|rd|th)?|by (?:mon|tue|wed|thu|fri|sat|sun)[a-z]*)(?![\p{L}\p{N}])/giu,
        risk: "Tentative or relative phrase without a complete date/number — confirm final decision."
    },
    {
        id: "unc-ambiguous-date",
        term: "ambiguous numeric date",
        pattern: /(?<![\p{L}\p{N}])\d{1,2}\/\d{1,2}(?![\p{L}\p{N}])/giu,
        risk: "Ambiguous DD/MM vs MM/DD date format (e.g., 3 April vs 4 March) — confirm exact month and day."
    },
    {
        id: "unc-comparison",
        term: "competitor comparison",
        pattern: /\blike\s+[A-Z][a-zA-Z0-9'’.-]+(?:'s\s+site)?(?:\s+but\s+cheaper)?/g,
        risk: "Reference comparison without feature boundaries — clarify which exact UI elements or features are expected."
    },
    {
        id: "unc-vague-owner",
        term: "unattributed ownership",
        pattern: /\b(?:sorted\s+by\s+the\s+usual\s+guys|someone\s+from\s+our\s+team|the\s+usual\s+guys|taken\s+care\s+of|sorted\s+by|from\s+management)\b/gi,
        risk: "No named owner or approval criteria — identify the exact point of contact and sign-off rules."
    }

];
