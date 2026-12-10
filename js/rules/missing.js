export const MISSING_PILLARS = [
  {
    id: "miss-pages",
    field: "Page Count & Site Structure",
    priority: 1,
    presenceSignals: /\b(\d+\s*[- ]?page[s]?|landing page|single[- ]?page|multi[- ]?page|page)\b/i,
    question: "How many total pages or sections do you need (e.g., Home, About, Menu/Rooms, Contact)?"
  },
  {
    id: "miss-features",
    field: "Core Features & Functionality",
    priority: 2,
    presenceSignals: /\b(menu|form|whatsapp|booking|gallery|map|pricing|waitlist|signup|shop|testimonials)\b/i,
    question: "What specific interactive features or visitor actions are required on the site?"
  },
  {
    id: "miss-content",
    field: "Content, Copy & Media Ownership",
    priority: 3,
    presenceSignals: /\b(provided by our team|we will send|we will provide)\b/i,
    question: "Who will provide the final website text/copy, logo, and photos—and by what exact date?"
  },
  {
    id: "miss-deadline",
    field: "Confirmed Launch Deadline",
    priority: 4,
    presenceSignals: /\b(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2})\b/i,
    question: "What is your exact target launch date (day and month)?"
  },
  {
    id: "miss-budget",
    field: "Budget & Payment Terms",
    priority: 5,
    presenceSignals: /((?:₹|\$|rs\.?|inr|usd)\s*\d|\bbudget\b)/i,
    question: "What is your confirmed budget range and preferred payment milestone structure?"
  },
  {
    id: "miss-hosting",
    field: "Domain, Hosting & Deployment",
    priority: 6,
    presenceSignals: /\b(domain|hosting|server|deploy|vercel|netlify|godaddy|namecheap|cpanel|dns)\b/i,
    question: "Do you already own a domain and hosting provider, or should we handle deployment and SSL setup?"
  },
  {
    id: "miss-done",
    field: "Definition of Done & Revisions",
    priority: 7,
    presenceSignals: /\b(revision[s]?|sign[- ]?off|mobile[- ]?friendly|responsive|seo|definition of done)\b/i,
    question: "What defines final sign-off for launch (e.g., mobile responsiveness, speed score, and included revision rounds)?"
  }
];
