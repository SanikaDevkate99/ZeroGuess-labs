# BriefReady — Zero-Assumption Project Brief Reviewer
**By ZeroGuess Labs** | Built for **TryHackingMe Hackathon (Full-Stack Product Engineering Track — Round 3 Final)**

> **Live Demo:** https://netlify.app  
> **Source Repository:** https://github.com  
> **Solo Builder:** Sanika Devkate (`sanikadevkate0708@gmail.com`)

---

## What BriefReady Solves
Freelancers, students, and micro-agencies routinely receive vague, fragmented WhatsApp messages or emails (e.g., *"Need a modern website ASAP, photos later, budget around 25k"*). Guessing missing details leads to unpaid scope creep, while generic AI tools silently invent unstated requirements.

**BriefReady** runs **100% client-side and offline** in the browser with **zero AI models and zero external APIs**, turning raw client messages and multi-turn threads into **citation-locked facts**, an **editable scope brief**, **client follow-up questions**, and a **printable Client Scope Sign-Off PDF**.

---

## Key Features & Delivered Round 3 Upgrades

### Core Citation-Locked Engine
- **Side-by-Side Evidence Workspace:** Displays the locked, read-only original message alongside structured findings with bidirectional click-to-highlight linking.
- **4-Bucket Scope Classification:** Separates **Confirmed**, **Unclear (Hedged/Vague)**, **Missing**, and **Explicitly Excluded** statements using commitment, hedge, and negation guards.
- **Programmatic Citation Verification Gate:** Every extracted quote must pass `rawText.slice(start, end) === quote` before rendering, displaying exact `[start:end]` character offsets and proving zero hallucinations.
- **Tone-Aware Client Questions:** Generates prioritized clarification questions for missing/unclear items with live **WhatsApp (Casual)** and **Formal Email** preview bubbles and one-click copy.

### Round 3 Improvements Delivered
1. **Multi-Message WhatsApp & Email Thread Parser (`js/segment.js`):**
   - Parses pasted WhatsApp exports (`[10:12 am, 17/12/2026] Client:` / `17/12/26, 10:12 am - Client:`) and email headers (`From:`, `Sent:`, `Subject:`, `>` quoted replies) by skipping metadata prefix ranges while keeping `rawText` 100% immutable—preserving exact `[start:end]` character offsets.
   - Includes a one-click **`💬 Thread`** sample preset for instant testing.
2. **Client Reply Ingestion & `v1 → v2` Scope Diff (`js/diff.js`):**
   - Dedicated **`Client Reply & Diff`** tab (with a one-click **`Load Sample Reply`** button) that analyzes client answers through the same citation-locked engine, keeps hedged replies marked `To be confirmed`, auto-resolves verified fields with **`RESOLVED FROM REPLY`** badges, and shows the `v1 → v2` Readiness % delta.
3. **Domain Risk Profiles, Interactive Readiness Simulator & Printable Sign-Off PDF (`js/profiles.js`):**
   - **Domain Risk Profiles (`Solo` · `Agency` · `SaaS`):** Dynamically re-weights critical vs. optional project pillars based on delivery context.
   - **Interactive Scope Readiness Simulator:** Allows toggling unresolved `To be confirmed` fields (`Simulate Confirmed` / `Reset Sim`) with clear **`SIMULATED`** badges so what-if tests never corrupt verified facts.
   - **Printable Client Scope Sign-Off PDF (`🖨 Print Sign-Off PDF`) & Milestone Schedule:** Generates a clean, light-mode Client Scope Sign-Off sheet with signature blocks and an automated **40/30/30 Milestone Payment Schedule** whenever a verified budget figure is detected.

---

## How to Run Locally (Zero Dependencies)
Because BriefReady uses native **ES6 Modules (`<script type="module">`)**, browsers block module imports over `file://` URLs. Serve the folder over HTTP using any static server:

```bash
# 1. Clone the repository
git clone https://github.com
cd ZeroGuess-labs

# 2. Serve locally (choose any one option)
npx serve .
# OR: python -m http.server 8080
# OR: Right-click index.html in VS Code -> "Open with Live Server"
```
Then open `http://localhost:3000` (or `http://localhost:8080`) in your browser.

---

## Technical Architecture (11-Module Vanilla ES6+)

```text
ZeroGuess-labs/
├── index.html              # Semantic workspace, 4-tab view, risk profile pills & modals
├── style.css               # Custom dark-slate design tokens & responsive layout
└── js/
    ├── main.js             # App state, tab/filter orchestration, print PDF & .md export
    ├── segment.js          # Unicode \uE000 offset-preserving sentence & thread segmenter
    ├── engine.js           # Rule orchestrator & programmatic Citation Verification Gate
    ├── diff.js             # v1 -> v2 client reply ingestion & scope resolution engine
    ├── profiles.js         # Domain risk profile weighting (Solo / Agency / SaaS)
    ├── render.js           # Inline source highlights & interactive finding cards
    ├── brief.js            # Editable brief, simulator toggles, 40/30/30 milestones & sign-off
    ├── questions.js        # WhatsApp & Formal Email clarification question generator
    └── rules/
        ├── confirmed.js    # Commitment-guarded extraction patterns
        ├── unclear.js      # Vague-adjective & hedge detectors
        └── missing.js      # 7 core project pillar definitions & presence checks
```

---

## Testing & Verification Summary
- **Empty & Bad Input Handling:** Tested blank submissions, whitespace-only input, repeated `Review request` clicks, and `Clear` resets without runtime errors.
- **Zero-Hallucination & Hedge Protection:** Verified on adversarial inputs (`⚡ Edge Case`) and hedged client replies (`"budget around 25k"`, `"maybe next week"`) that uncertain phrases remain flagged and never falsely confirm brief fields.
- **Multi-Message & Multi-Turn Flows:** Verified `💬 Thread` presets and `Client Reply & Diff` flows maintain 100% verbatim slice matching (`rawText.slice(start, end) === quote`).
- **Cross-Browser & Incognito Checks:** Tested live deployment on `https://netlify.app` in Incognito mode with zero authentication walls.

---

## Disclosures (Compliance & Integrity)
- **Runtime Services & APIs:** Zero external AI models, LLM APIs, databases, or third-party templates are used at runtime; the application runs 100% offline in the browser.
- **Development Assistance:** AI coding and brainstorming assistance was used during the official hackathon build windows to refine regular expressions, edge-case handling, and CSS styling tokens. All system architecture, rule design, integration, and testing were executed by the solo builder (**Sanika Devkate**).
