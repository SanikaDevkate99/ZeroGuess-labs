export function renderClientQuestions(container, badgeEl, analysis, tone = "whatsapp") {
  container.innerHTML = "";
  const { unclear, missing } = analysis;

  const rawQuestions = [];
  for (const m of missing) {
    rawQuestions.push(m.question);
  }
  for (const u of unclear) {
    const cleanReason = u.reason.replace(/^[^—]+—\s*/, "");
    rawQuestions.push(`Regarding "${u.quote}" (${u.category}): ${cleanReason}`);
  }

  const uniqueQuestions = [...new Set(rawQuestions)].slice(0, 7);
  badgeEl.textContent = uniqueQuestions.length;

  if (!uniqueQuestions.length) {
    const p = document.createElement("p");
    p.className = "text-emerald mb-0";
    p.textContent = "All core project requirements are clear — ready to finalize your proposal!";
    container.appendChild(p);
    return;
  }

  const wrapper = document.createElement("div");
  wrapper.className = tone === "whatsapp" ? "chat-bubble-whatsapp" : "chat-bubble-email";

  const header = document.createElement("div");
  header.className = "preview-meta";
  header.textContent = tone === "whatsapp" ? "WhatsApp Draft Preview · Click text to edit" : "Email Draft Preview · Subject: Quick Clarification Before Kickoff";

  const intro = document.createElement("p");
  intro.className = "mb-2";
  intro.textContent =
    tone === "whatsapp"
      ? "Hi! Thanks for sharing your project details. Before I lock in the timeline and quote, could you quickly clarify a few points?"
      : "Hello, thank you for sharing your project requirements. To ensure accurate scoping and timeline planning, please confirm the following details:";

  const ol = document.createElement("ol");
  ol.className = "mb-2";
  for (const q of uniqueQuestions) {
    const li = document.createElement("li");
    li.className = "mb-1";
    li.textContent = q;
    ol.appendChild(li);
  }

  const outro = document.createElement("p");
  outro.className = "mb-0";
  outro.textContent =
    tone === "whatsapp"
      ? "Once you confirm these, I'll share the exact plan and next steps!"
      : "Once confirmed, I will send over the finalized scope breakdown and schedule. Best regards.";

  const footer = document.createElement("div");
  footer.className = "preview-stamp";
  footer.textContent = tone === "whatsapp" ? "Ready to paste in WhatsApp ✓✓" : "Ready to send via Email";

  wrapper.append(header, intro, ol, outro, footer);
  container.appendChild(wrapper);
}
