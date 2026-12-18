import { analyzeRequest } from "./engine.js";
import {
  renderOriginalPane,
  renderFindingCards,
  decorateFindingCards,
  renderGateProof
} from "./render.js";
import { renderEditableBrief } from "./brief.js";
import { renderClientQuestions } from "./questions.js";
import { computeScopeDiff } from "./diff.js";
import { calculateWeightedReadiness } from "./profiles.js";


const SAMPLE_CLIENT_REPLY = "We need 6 pages total (Home, Menu, Gallery, About, Location, Contact). Budget is ₹28,000 and launch is 10 Jan. Photos and copy will be provided by our team.";


const SAMPLES = {
  cafe: "Hi! I need a modern website for my cafe in Koregaon Park quickly. It should have our digital menu, photo gallery, Google Maps location, and a contact form. We will share photos later.",
  hotel: "Looking for a simple website for our 12-room boutique homestay in Lonavala. Guests should see room details and send booking inquiries on WhatsApp. Need it ASAP before next weekend, budget is ₹18,000.",
  startup: "We want a clean, user-friendly landing page for our SaaS startup with pricing cards, testimonials, and a waitlist signup form. Launch is 25 Dec. Copy and logo will be provided by our team.",
  thread: "[10:12 am, 17/12/2026] Priya (Client): Hi! We need a 5-page portfolio website and booking form for our studio in Pune.\n[10:14 am, 17/12/2026] Priya (Client): We don't need an online shop.\n[10:15 am, 17/12/2026] Priya (Client): Budget is ₹30,000 and launch is 15 Jan, but photos will be shared later."
};

const EDGE_CASE_SAMPLE = "Hi team, Mr. Sharma here (e.g. our hotel in Goa, approx. 40 rooms). We don't need an online shop for now, but maybe later we'll want bookings. Need a clean, modern site, simple and fast, ASAP.\n• Booking form\n• Gallery - 10 pics\nBudget is around 50k, or 80k if we add the booking system. Pay Rs. 1.5L total. Deadline 3/4. Copy will be sent sometime next week by someone from our team. Hosting should be sorted by the usual guys. Final approval from management.";

const requestInput = document.getElementById("requestInput");
const originalPane = document.getElementById("originalPane");
const charStats = document.getElementById("charStats");
const readinessLabel = document.getElementById("readinessLabel");
const readinessProgress = document.getElementById("readinessProgress");
const editableBrief = document.getElementById("editableBrief");
const clientQuestions = document.getElementById("clientQuestions");
const questionsCountBadge = document.getElementById("questionsCountBadge");
const toneSelect = document.getElementById("toneSelect");
const reviewBtn = document.getElementById("reviewBtn");

let currentAnalysis = null;
let currentDiff = null;
let currentProfile = "freelancer";
const simulatedFields = new Set();



function getAuditElements() {
  return {
    confirmedList: document.getElementById("confirmedList"),
    unclearList: document.getElementById("unclearList"),
    missingList: document.getElementById("missingList"),
    excludedList: document.getElementById("excludedList"),
    excludedSection: document.getElementById("excludedSection"),
    confirmedCount: document.getElementById("confirmedCount"),
    unclearCount: document.getElementById("unclearCount"),
    missingCount: document.getElementById("missingCount"),
    excludedCount: document.getElementById("excludedCount"),
    totalFindingsBadge: document.getElementById("totalFindingsBadge")
  };
}

function showToast(message) {
  const toastEl = document.getElementById("copyToast");
  const toastBody = document.getElementById("copyToastBody");
  if (!toastEl) return;
  if (toastBody) toastBody.textContent = message;
  else toastEl.textContent = message;
  toastEl.classList.add("show", "is-visible");
  setTimeout(() => toastEl.classList.remove("show", "is-visible"), 2000);
}

async function copyTextSafe(text, label) {
  if (!text.trim()) return;
  try {
    await navigator.clipboard.writeText(text);
    showToast(label + " copied to clipboard!");
  } catch {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    showToast(label + " copied to clipboard!");
  }
}

function updateReadinessUI(score) {
  readinessProgress.style.width = score + "%";

  if (score === 0) {
    readinessLabel.textContent = "Awaiting request";
  } else if (score >= 75) {
    readinessLabel.textContent = score + "% — Ready to Quote";
  } else if (score >= 45) {
    readinessLabel.textContent = score + "% — Needs Clarification";
  } else {
    readinessLabel.textContent = score + "% — High Scope Risk";
  }
}

function setActiveChip(activeBtn) {
  document.querySelectorAll(".samples .chip").forEach((c) => c.classList.remove("is-active"));
  if (activeBtn) activeBtn.classList.add("is-active");
}

function runReview() {
  const raw = requestInput.value.trim();
  if (!raw) {
    showToast("Please paste a client request or choose a sample first.");
    requestInput.focus();
    return;
  }

  localStorage.setItem("briefready_draft", raw);
  currentAnalysis = analyzeRequest(raw);

  charStats.textContent = raw.length + " chars · " + currentAnalysis.sentences.length + " sentences";
  updateReadinessUI(currentAnalysis.score);

  renderOriginalPane(originalPane, currentAnalysis, (findingId) => {
    const card = document.querySelector('.finding-card[data-card-id="' + findingId + '"]');
    if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  renderFindingCards(getAuditElements(), currentAnalysis, originalPane);
  renderEditableBrief(editableBrief, currentAnalysis);
  renderClientQuestions(clientQuestions, questionsCountBadge, currentAnalysis, toneSelect.value);

  renderGateProof(currentAnalysis);
  decorateFindingCards(currentAnalysis);
}
function clearWorkspace() {
  requestInput.value = "";
  localStorage.removeItem("briefready_draft");
  currentAnalysis = null;
  charStats.textContent = "0 characters";
  updateReadinessUI(0);
  renderOriginalPane(originalPane, { rawText: "", highlightSpans: [] });
  renderFindingCards(getAuditElements(), { confirmed: [], unclear: [], missing: [], excluded: [] }, originalPane);
  editableBrief.innerHTML = "";
  clientQuestions.innerHTML = "";
  questionsCountBadge.textContent = "0";
  renderGateProof({ rawText: "", confirmed: [], unclear: [], excluded: [], missing: [] });
}

reviewBtn.addEventListener("click", runReview);
document.getElementById("clearBtn").addEventListener("click", clearWorkspace);

document.querySelectorAll("[data-sample]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.sample;
    if (SAMPLES[key]) {
      setActiveChip(btn);
      requestInput.value = SAMPLES[key];
      runReview();
    }
  });
});

const edgeBtn = document.querySelector("[data-edge-sample]");
if (edgeBtn) {
  edgeBtn.addEventListener("click", (e) => {
    setActiveChip(e.currentTarget);
    requestInput.value = EDGE_CASE_SAMPLE;
    runReview();
  });
}

const customBtn = document.querySelector("[data-custom-sample]");
if (customBtn) {
  customBtn.addEventListener("click", (e) => {
    setActiveChip(e.currentTarget);
    clearWorkspace();
    requestInput.placeholder =
      "Paste any custom project request here (e.g., Mobile App, E-Commerce Store, SaaS Dashboard, API Integration, or Custom Website)...";
    requestInput.focus();
    showToast("Other / Custom mode — paste any client inquiry!");
  });
}

document.querySelectorAll(".filter-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("is-active"));
    pill.classList.add("is-active");
    const filter = pill.dataset.filter;
    const conf = document.querySelector(".group-confirmed");
    const uncl = document.querySelector(".group-unclear");
    const miss = document.querySelector(".group-missing");
    if (conf) conf.hidden = filter !== "all" && filter !== "confirmed";
    if (uncl) uncl.hidden = filter !== "all" && filter !== "unclear";
    if (miss) miss.hidden = filter !== "all" && filter !== "missing";
  });
});

requestInput.addEventListener("input", () => {
  const len = requestInput.value.trim().length;
  charStats.textContent = len + " character" + (len === 1 ? "" : "s");
});

toneSelect.addEventListener("change", () => {
  if (currentAnalysis) {
    renderClientQuestions(clientQuestions, questionsCountBadge, currentAnalysis, toneSelect.value);
  }
});

document.getElementById("copyBriefBtn").addEventListener("click", () => {
  copyTextSafe(editableBrief.innerText, "Editable Brief");
});

document.getElementById("copyQuestionsBtn").addEventListener("click", () => {
  copyTextSafe(clientQuestions.innerText, "Client Questions");
});

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

function activateTab(tab, focus = false) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.classList.toggle("is-active", on);
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
  });
  panels.forEach((p) => p.classList.toggle("is-active", p.id === tab.getAttribute("aria-controls")));
  if (focus) tab.focus();
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      activateTab(tabs[(i + 1) % tabs.length], true);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      activateTab(tabs[(i - 1 + tabs.length) % tabs.length], true);
    }
  });
});

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    runReview();
  }
});

function briefToMarkdown(root) {
  const lines = [];
  root.querySelectorAll("h1,h2,h3,h4,p,li").forEach((el) => {
    if (el.closest(".print-signoff-block")) return;
    if (el.tagName === "P" && el.closest("li")) return;
    const text = el.textContent.replace(/\s+/g, " ").trim();
    if (!text) return;
    if (/^H[1-4]$/.test(el.tagName)) {
      lines.push("", "#".repeat(Number(el.tagName[1])) + " " + text, "");
    } else if (el.tagName === "LI") {
      const box = el.querySelector('input[type="checkbox"]');
      lines.push(box ? "- [" + (box.checked ? "x" : " ") + "] " + text : "- " + text);
    } else {
      lines.push(text, "");
    }
  });
  const body = lines.length ? lines.join("\n").trim() : root.textContent.trim();
  return body + '\n\n---\n*Generated offline by BriefReady (ZeroGuess Labs). Facts only; unresolved items are marked "To be confirmed".*\n';
}

const downloadBtn = document.getElementById("downloadBriefBtn");
if (downloadBtn) {
  downloadBtn.addEventListener("click", () => {
    if (!editableBrief || !editableBrief.textContent.trim()) return;
    const blob = new Blob([briefToMarkdown(editableBrief)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "briefready-brief-" + new Date().toISOString().slice(0, 10) + ".md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}
function renderReplyDiffBox(diff) {
  const box = document.getElementById("diffSummaryBox");
  const badge = document.getElementById("replyDiffBadge");
  if (!box) return;

  if (!diff) {
    if (badge) badge.textContent = "v1";
    box.innerHTML = '<p class="hint">No client reply applied yet. Paste a reply above or click <strong>Load Sample Reply</strong> to see v1 &rarr; v2 scope resolution.</p>';
    return;
  }

  if (badge) badge.textContent = `v2 (+${diff.deltaScore}%)`;
  box.innerHTML = "";

  const banner = document.createElement("div");
  banner.className = "diff-banner";
  banner.innerHTML = `<span>Scope Updated: v1 (${diff.v1Score}%) &rarr; v2 (${diff.v2Score}%)</span><span>+${diff.deltaScore}% Readiness</span>`;
  box.appendChild(banner);

  if (diff.resolvedItems.length > 0) {
    for (const item of diff.resolvedItems) {
      const card = document.createElement("div");
      card.className = "diff-card";
      card.innerHTML = `<strong>&#10003; Resolved (${item.category}):</strong> "${item.quote}" <span class="resolved-badge">[${item.start}:${item.end}] VERIFIED</span>`;
      box.appendChild(card);
    }
  } else {
    const empty = document.createElement("div");
    empty.className = "diff-card";
    empty.textContent = "No firm new commitments found in this reply (check hedged items below).";
    box.appendChild(empty);
  }

  for (const hedge of diff.hedgedInReply) {
    const hCard = document.createElement("div");
    hCard.className = "diff-card is-hedged";
    hCard.innerHTML = `<strong>&#9888; Kept "To be confirmed" (Hedged):</strong> "${hedge.quote}" — ${hedge.reason}`;
    box.appendChild(hCard);
  }
}

function applyClientReply() {
  if (!currentAnalysis) {
    showToast("Review an initial client request first.");
    return;
  }
  const replyInput = document.getElementById("replyInput");
  const replyText = replyInput ? replyInput.value.trim() : "";
  if (!replyText) {
    showToast("Paste a client reply or click Load Sample Reply.");
    return;
  }

  currentDiff = computeScopeDiff(currentAnalysis, replyText);
  if (!currentDiff) return;

  updateReadinessUI(currentDiff.v2Score);
  renderEditableBrief(editableBrief, currentAnalysis, currentDiff);
  renderClientQuestions(
    clientQuestions,
    questionsCountBadge,
    { ...currentAnalysis, missing: currentDiff.remainingMissing },
    toneSelect.value
  );
  renderReplyDiffBox(currentDiff);
  showToast(`Applied reply! Readiness updated to ${currentDiff.v2Score}%.`);
}

document.getElementById("loadSampleReplyBtn")?.addEventListener("click", () => {
  const replyInput = document.getElementById("replyInput");
  if (replyInput) {
    replyInput.value = SAMPLE_CLIENT_REPLY;
    applyClientReply();
  }
});

document.getElementById("applyReplyBtn")?.addEventListener("click", applyClientReply);

document.getElementById("clearReplyBtn")?.addEventListener("click", () => {
  const replyInput = document.getElementById("replyInput");
  if (replyInput) replyInput.value = "";
  currentDiff = null;
  renderReplyDiffBox(null);
  if (currentAnalysis) {
    updateReadinessUI(currentAnalysis.score);
    renderEditableBrief(editableBrief, currentAnalysis, null);
    renderClientQuestions(clientQuestions, questionsCountBadge, currentAnalysis, toneSelect.value);
  }
});

function refreshWeightedReadiness() {
  if (!currentAnalysis) return;

  const baseConfirmed = currentDiff
    ? currentDiff.mergedConfirmed
    : currentAnalysis.confirmed;
  const confirmedSet = new Set([
    ...baseConfirmed.map((c) => c.category),
    ...simulatedFields
  ]);

  const unclearCount = currentDiff
    ? currentAnalysis.unclear.length + currentDiff.hedgedInReply.length
    : currentAnalysis.unclear.length;

  const baseMissing = currentDiff
    ? currentDiff.remainingMissing
    : currentAnalysis.missing;
  const effectiveMissing = baseMissing.filter((m) => !simulatedFields.has(m.category));

  const weightedScore = calculateWeightedReadiness(
    confirmedSet,
    unclearCount,
    effectiveMissing,
    currentProfile
  );

  updateReadinessUI(weightedScore);

  const resetBtn = document.getElementById("resetSimBtn");
  if (resetBtn) {
    resetBtn.hidden = simulatedFields.size === 0;
  }
}

function handleToggleSimulate(field) {
  if (simulatedFields.has(field)) {
    simulatedFields.delete(field);
  } else {
    simulatedFields.add(field);
  }
  renderEditableBrief(
    editableBrief,
    currentAnalysis,
    currentDiff,
    simulatedFields,
    handleToggleSimulate
  );
  refreshWeightedReadiness();
}

document.querySelectorAll("[data-profile]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-profile]").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    currentProfile = btn.dataset.profile;
    refreshWeightedReadiness();
    showToast(`Risk profile: ${btn.textContent}`);
  });
});

document.getElementById("resetSimBtn")?.addEventListener("click", () => {
  simulatedFields.clear();
  if (currentAnalysis) {
    renderEditableBrief(
      editableBrief,
      currentAnalysis,
      currentDiff,
      simulatedFields,
      handleToggleSimulate
    );
    refreshWeightedReadiness();
  }
});

document.getElementById("printSignoffBtn")?.addEventListener("click", () => {
  if (!currentAnalysis || !editableBrief) {
    showToast("Review a client request first before printing.");
    return;
  }

  const clone = editableBrief.cloneNode(true);
  clone.querySelectorAll(".sim-toggle-btn").forEach((btn) => btn.remove());

  const printWin = window.open("", "_blank", "width=850,height=950");
  if (!printWin) {
    window.print();
    return;
  }

  printWin.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>BriefReady — Client Scope Sign-Off</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; padding: 36px 44px; line-height: 1.55; }
    .doc-header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 18px; }
    .doc-header h1 { font-size: 18px; margin: 0; }
    .doc-header span { font-size: 12px; color: #475569; }
    h3 { font-size: 12.5px; letter-spacing: 0.05em; text-transform: uppercase; color: #1e293b; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top: 20px; }
    ul { padding-left: 20px; }
    li { margin-bottom: 6px; font-size: 13.5px; }
    .tbc-tag { background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; padding: 1px 6px; border-radius: 4px; font-weight: 600; font-size: 12px; }
    .resolved-badge { background: #d1fae5; color: #065f46; border: 1px solid #10b981; padding: 1px 6px; border-radius: 999px; font-weight: 700; font-size: 11px; margin-left: 6px; }
    .sim-badge { background: #dbeafe; color: #1e40af; border: 1px solid #3b82f6; padding: 1px 6px; border-radius: 999px; font-weight: 700; font-size: 11px; margin-left: 6px; }
    .print-signoff-block { display: block !important; margin-top: 28px; padding: 14px 16px; border: 1.5px solid #0f172a; border-radius: 6px; background: #f8fafc; break-inside: avoid; }
    .signoff-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 16px; font-size: 13px; }
  </style>
</head>
<body>
  <div class="doc-header">
    <h1>BriefReady — Citation-Locked Scope Summary</h1>
    <span>ZeroGuess Labs · ${new Date().toLocaleDateString()}</span>
  </div>
  ${clone.innerHTML}
  <script>window.onload = () => { window.print(); };<\/script>
</body>
</html>`);
  printWin.document.close();
});



function initApp() {
  const saved = localStorage.getItem("briefready_draft");
  if (saved && saved.trim()) {
    requestInput.value = saved;
    runReview();
  } else {
    const defaultBtn = document.querySelector('[data-sample="startup"]');
    if (defaultBtn) setActiveChip(defaultBtn);
    requestInput.value = SAMPLES.startup;
    runReview();
  }
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
