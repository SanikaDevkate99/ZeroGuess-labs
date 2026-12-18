export const RISK_PROFILES = {
  freelancer: {
    id: "freelancer",
    label: "Solo Freelancer",
    weights: {
      "Platform & Domain Type": 1.0,
      "Core Features & Functionality": 1.2,
      "Page Count & Site Structure": 1.0,
      "Confirmed Launch Deadline": 1.3,
      "Budget & Payment Terms": 1.5,
      "Content, Copy & Media Ownership": 1.4,
      "Definition of Done & Revisions": 1.3
    }
  },
  agency: {
    id: "agency",
    label: "Web/Mobile Agency",
    weights: {
      "Platform & Domain Type": 1.1,
      "Core Features & Functionality": 1.4,
      "Page Count & Site Structure": 1.3,
      "Confirmed Launch Deadline": 1.4,
      "Budget & Payment Terms": 1.4,
      "Content, Copy & Media Ownership": 1.1,
      "Definition of Done & Revisions": 1.6
    }
  },
  saas: {
    id: "saas",
    label: "SaaS / E-Commerce",
    weights: {
      "Platform & Domain Type": 1.2,
      "Core Features & Functionality": 1.8,
      "Page Count & Site Structure": 0.9,
      "Confirmed Launch Deadline": 1.2,
      "Budget & Payment Terms": 1.3,
      "Content, Copy & Media Ownership": 0.9,
      "Definition of Done & Revisions": 1.5
    }
  }
};

export function calculateWeightedReadiness(confirmedFieldsSet, unclearCount, missingPillars, profileId = "freelancer") {
  const profile = RISK_PROFILES[profileId] || RISK_PROFILES.freelancer;
  let totalWeight = 0;
  let earnedWeight = 0;

  for (const [field, w] of Object.entries(profile.weights)) {
    totalWeight += w;
    if (confirmedFieldsSet.has(field)) {
      earnedWeight += w;
    }
  }

  const basePct = totalWeight > 0 ? (earnedWeight / totalWeight) * 100 : 0;
  const penalty = unclearCount * 3.5 + missingPillars.length * 2.5;
  return Math.max(0, Math.min(100, Math.round(basePct - penalty)));
}
