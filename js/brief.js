import { MISSING_PILLARS } from "./rules/missing.js";

export function renderEditableBrief(container, analysis) {
  container.innerHTML = "";
  const { confirmed, excluded } = analysis;

  const title = document.createElement("h3");
  title.textContent = "PROJECT BRIEF DRAFT (CITATION-LOCKED)";
  container.appendChild(title);

  const specList = document.createElement("ul");

  for (const pillar of MISSING_PILLARS) {
    const matches = confirmed.filter(c => c.category === pillar.field);
    const li = document.createElement("li");

    const strong = document.createElement("strong");
    strong.textContent = `${pillar.field}: `;
    li.appendChild(strong);

    const editableVal = document.createElement("span");
    editableVal.contentEditable = "true";
    editableVal.setAttribute("role", "textbox");
    editableVal.setAttribute("aria-label", `Edit ${pillar.field}`);

    if (matches.length > 0) {
      editableVal.textContent = matches.map(m => `"${m.quote}"`).join(", ");
    } else {
      editableVal.className = "tbc-tag";
      editableVal.textContent = "To be confirmed";
    }

    li.appendChild(editableVal);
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
      labelSpan.textContent = `${item.category} — Verified quote: "${item.quote}"`;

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
}
