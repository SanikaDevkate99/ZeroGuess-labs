import { MISSING_PILLARS } from "./rules/missing.js";

export function renderEditableBrief(
  container,
  analysis,
  diffResult = null,
  simulatedFields = new Set(),
  onToggleSimulate = null
) {
  container.innerHTML = "";
  const confirmed = diffResult ? diffResult.mergedConfirmed : analysis.confirmed;
  const excluded = diffResult ? diffResult.mergedExcluded : analysis.excluded;

  const title = document.createElement("h3");
  title.textContent = diffResult
    ? "PROJECT BRIEF DRAFT (V2 · UPDATED WITH CLIENT REPLY)"
    : "PROJECT BRIEF DRAFT (CITATION-LOCKED)";
  container.appendChild(title);

  const specList = document.createElement("ul");

  for (const pillar of MISSING_PILLARS) {
    const matches = confirmed.filter((c) => c.category === pillar.field);
    const isSimulated = matches.length === 0 && simulatedFields.has(pillar.field);
    const li = document.createElement("li");

    const strong = document.createElement("strong");
    strong.textContent = `${pillar.field}: `;
    li.appendChild(strong);

    const editableVal = document.createElement("span");
    editableVal.contentEditable = "true";
    editableVal.setAttribute("role", "textbox");
    editableVal.setAttribute("aria-label", `Edit ${pillar.field}`);

    if (matches.length > 0) {
      editableVal.textContent = matches.map((m) => `"${m.quote}"`).join(", ");
      li.appendChild(editableVal);

      if (matches.some((m) => m.source === "reply")) {
        const badge = document.createElement("span");
        badge.className = "resolved-badge";
        badge.textContent = "RESOLVED FROM REPLY";
        li.appendChild(badge);
      }
    } else if (isSimulated) {
      editableVal.className = "sim-tag";
      editableVal.textContent = "Simulated confirmation (what-if preview)";
      li.appendChild(editableVal);

      const simBadge = document.createElement("span");
      simBadge.className = "sim-badge";
      simBadge.textContent = "SIMULATED";
      li.appendChild(simBadge);
    } else {
      editableVal.className = "tbc-tag";
      editableVal.textContent = "To be confirmed";
      li.appendChild(editableVal);
    }

    // Interactive Readiness Simulator toggle for unresolved fields
    if (matches.length === 0 && typeof onToggleSimulate === "function") {
      const simBtn = document.createElement("button");
      simBtn.type = "button";
      simBtn.className = `sim-toggle-btn ${isSimulated ? "is-active" : ""}`;
      simBtn.textContent = isSimulated ? "Undo Sim" : "Simulate Confirmed";
      simBtn.addEventListener("click", () => onToggleSimulate(pillar.field));
      li.appendChild(simBtn);
    }

    specList.appendChild(li);
  }
  container.appendChild(specList);

  const checkHeading = document.createElement("h3");
  checkHeading.textContent = "DELIVERABLES CHECKLIST (CONFIRMED ONLY)";
  container.appendChild(checkHeading);

  const checkList = document.createElement("ul");

  if (confirmed.length > 0) {
    for (const item of confirmed) {
      const li = document.createElement("li");
      const cb = document.createElement("input");
      cb.type = "checkbox";

      const labelSpan = document.createElement("span");
      labelSpan.contentEditable = "true";
      const srcTag = item.source === "reply" ? " [Client Reply]" : "";
      labelSpan.textContent = `${item.category} — Verified quote: "${item.quote}"${srcTag}`;

      li.append(cb, labelSpan);
      checkList.appendChild(li);
    }
  } else {
    const li = document.createElement("li");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    const span = document.createElement("span");
    span.contentEditable = "true";
    span.textContent = "No confirmed deliverables yet — To be confirmed";
    li.append(cb, span);
    checkList.appendChild(li);
  }
  container.appendChild(checkList);

  if (excluded.length > 0) {
    const exHeading = document.createElement("h3");
    exHeading.textContent = "OUT OF SCOPE / EXCLUDED";
    container.appendChild(exHeading);

    const exList = document.createElement("ul");
    for (const ex of excluded) {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.contentEditable = "true";
      span.textContent = `Excluded: "${ex.quote}"`;
      li.append(span);
      exList.appendChild(li);
    }
    container.appendChild(exList);
  }

  // Bonus: Automated 40/30/30 Milestone Schedule when a verified budget figure is present
  const budgetMatches = confirmed.filter((c) => c.category === "Budget & Payment Terms");
  const numMatch = budgetMatches.map((m) => m.quote).join(" ").match(/(₹|\$|rs\.?|inr|usd)?\s*([\d,]{3,})/i);
  if (numMatch) {
    const currency = (numMatch[1] || "₹").trim();
    const total = Number(numMatch[2].replace(/,/g, ""));
    if (!Number.isNaN(total) && total > 0) {
      const m1 = Math.round(total * 0.4).toLocaleString("en-IN");
      const m2 = Math.round(total * 0.3).toLocaleString("en-IN");
      const m3 = (total - Math.round(total * 0.4) - Math.round(total * 0.3)).toLocaleString("en-IN");

      const payHeading = document.createElement("h3");
      payHeading.textContent = "SUGGESTED MILESTONE SCHEDULE (FROM VERIFIED BUDGET)";
      container.appendChild(payHeading);

      const payList = document.createElement("ul");
      [
        `Milestone 1 — Project Kickoff (40%): ${currency}${m1}`,
        `Milestone 2 — Design & Staging Review (30%): ${currency}${m2}`,
        `Milestone 3 — Final Handover & Deployment (30%): ${currency}${m3}`
      ].forEach((line) => {
        const li = document.createElement("li");
        const span = document.createElement("span");
        span.contentEditable = "true";
        span.textContent = line;
        li.appendChild(span);
        payList.appendChild(li);
      });
      container.appendChild(payList);
    }
  }


  // Print-only Client Sign-Off Block (visible when printing / saving Sign-Off PDF)
  const signoff = document.createElement("div");
  signoff.className = "print-signoff-block";
  signoff.innerHTML = `
    <h3>CLIENT SCOPE SIGN-OFF AGREEMENT</h3>
    <p>Generated by BriefReady (ZeroGuess Labs) · Citation-Locked Scope Summary</p>
    <div class="signoff-grid">
      <div><strong>Client Name &amp; Signature:</strong> ___________________________</div>
      <div><strong>Builder / Agency Sign-Off:</strong> ___________________________</div>
      <div><strong>Date:</strong> ___________________________</div>
    </div>
  `;
  container.appendChild(signoff);
}
