# BriefReady — Zero-Assumption Project Brief Reviewer
**By ZeroGuess Labs** | Built for **TryHackingMe Hackathon (Full-Stack Product Engineering Track)**

> **Live Demo:** https://zeroguess-labs.netlify.app/
> **Solo Builder:** Sanika Devkate (`sanikadevkate0708@gmail.com`)

---

## The Problem
Freelancers and micro-agencies frequently receive vague project inquiries over WhatsApp or email (e.g., *"Build a modern website quickly"*), missing page counts, content owners, target deadlines, budgets, and definition of done. Standard AI assistants often silently invent assumptions to fill gaps—leading to unpaid revisions, scope creep, and delayed launches.

## The Solution
**BriefReady** is a **100% client-side, offline, deterministic, zero-hallucination project brief reviewer**. It turns any pasted client request into:
1. **Citation-Locked Findings:** Separates requirements into **Confirmed**, **Unclear**, **Missing**, and **Explicitly Excluded**, with verbatim quotes and `[start:end]` character offsets.
2. **Citation Verification Gate:** Programmatically verifies every extracted span against the untouched input (`rawText.slice(start, end) === quote`) before rendering.
3. **Editable Brief & Checklist:** Generates a `contenteditable` brief and deliverables checklist populated strictly with confirmed facts—marking every unresolved gap as `To be confirmed`—with one-click copy and `.md` export.
4. **Client Follow-Up Generator:** Produces prioritized clarification questions formatted for **WhatsApp** or **Formal Email**.

---

## Architecture (9-Module Vanilla ES6+ Pipeline)
BriefReady runs completely in the browser with **zero backend servers, zero external APIs, and zero data uploads**:

- `index.html` — Semantic, accessible split-screen workspace with ARIA tabs and keyboard shortcuts (`Ctrl/Cmd + Enter`).
- `style.css` — Custom executive slate design system with inline citation highlights and WhatsApp/Email preview bubbles.
- `js/segment.js` — Masks abbreviations (`Mr.`, `e.g.`, `Rs.`) and decimals using a single-character Unicode Private Use placeholder (`\uE000`) to preserve exact 1-to-1 character indices.
- `js/rules/confirmed.js` — Extracts explicit facts across 6 project dimensions using commitment, hedge, and negation guards.
- `js/rules/unclear.js` — Flags subjective terms (`modern`, `simple`, `ASAP`, `later`), ambiguous dates (`DD/MM`), competitor comparisons, and unattributed owners.
- `js/rules/missing.js` — Audits 7 essential project scope pillars for absence and maps gaps to prioritized client questions.
- `js/engine.js` — Orchestrates scanning, resolves overlapping spans, runs the **Citation Verification Gate**, and calculates the **Brief Readiness %** score.
- `js/render.js` — Renders locked original wording, bidirectional click-to-highlight spans, `[start:end]` badges, and the verification gate bar.
- `js/brief.js` & `js/questions.js` — Builds the `contenteditable` brief, deliverables checklist, and tone-aware client question drafts.
- `js/main.js` — Handles sample presets (`Cafe`, `Hotel`, `Startup`, `Edge Case`), `Other / Custom` mode, `localStorage` draft persistence, and `.md` export.

---

## Local Setup
No build step or package installation required:
```bash
git clone https://github.com
cd ZeroGuess-labs
npx serve .
```

---

## Hackathon Disclosures (Submission Integrity)
- **External Services & Models:** BriefReady uses **no external AI models, APIs, databases, or third-party templates**. All parsing and verification run deterministically in client-side JavaScript.
- **Development Assistance Disclosure:** AI coding and brainstorming assistance was used during the official hackathon build window to refine regular expressions, review edge cases, and polish CSS layout tokens. All architecture decisions, testing, and integration were completed by the participant.
