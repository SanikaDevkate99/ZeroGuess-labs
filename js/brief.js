import { MISSING_PILLARS } from "./rules/missing.js";

export function renderEditableBrief(container, analysis) {
  container.innerHTML = "";
  const { confirmed, excluded } = analysis;

  const title = document.createElement("h6");
  title.className = "fw-bold text-info mb-2";
  title.textContent = "PROJECT BRIEF DRAFT (CITATION-LOCKED)";
  container.appendChild(title);

  const specList = document.createElement("ul");
  specList.className = "mb-3";

  for (const pillar of MISSING_PILLARS) {
    const matches = confirmed.filter(c => c.category === pillar.field);
    const li = document.createElement("li");
    li.className = "mb-1";

    const strong = document.createElement("strong");
    strong.textContent = `${pillar.field}: `;
    li.appendChild(strong);

    if (matches.length > 0) {
      const span = document.createElement("span");
      span.className = "text-emerald fw-medium";
      span.textContent = matches.map(m => `"${m.quote}"`).join(", ");
      li.appendChild(span);
    } else {
      const tbc = document.createElement("span");
      tbc.className = "tbc-tag";
      tbc.textContent = "To be confirmed";
      li.appendChild(tbc);
    }

    specList.appendChild(li);
  }
  container.appendChild(specList);

  const checkHeading = document.createElement("h6");
  checkHeading.className = "fw-bold text-info mb-2";
  checkHeading.textContent = "DELIVERABLES CHECKLIST (CONFIRMED ONLY)";
  container.appendChild(checkHeading);

  const checkList = document.createElement("ul");
  checkList.className = "mb-3";

  if (confirmed.length > 0) {
    for (const item of confirmed) {
      const li = document.createElement("li");
      li.textContent = `[ ] ${item.category} — Verified quote: "${item.quote}"`;
      checkList.appendChild(li);
    }
  } else {
    const li = document.createElement("li");
    li.textContent = "[ ] No confirmed deliverables yet — ";
    const tbc = document.createElement("span");
    tbc.className = "tbc-tag";
    tbc.textContent = "To be confirmed";
    li.appendChild(tbc);
    checkList.appendChild(li);
  }
  container.appendChild(checkList);

  if (excluded.length > 0) {
    const exHeading = document.createElement("h6");
    exHeading.className = "fw-bold text-slate-light mb-1";
    exHeading.textContent = "OUT OF SCOPE / EXCLUDED";
    container.appendChild(exHeading);

    const exList = document.createElement("ul");
    exList.className = "mb-0";
    for (const ex of excluded) {
      const li = document.createElement("li");
      li.textContent = `Excluded: "${ex.quote}"`;
      exList.appendChild(li);
    }
    container.appendChild(exList);
  }
}
