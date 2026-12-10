import { analyzeRequest } from "./engine.js";
import { renderOriginalPane, renderFindingCards } from "./render.js";
import { renderEditableBrief } from "./brief.js";
import { renderClientQuestions } from "./questions.js";

const SAMPLES = {
  cafe: `Hi! I need a modern website for my cafe in Koregaon Park quickly. It should have our digital menu, photo gallery, Google Maps location, and a contact form. We will share photos later.`,
  hotel: `Looking for a simple website for our 12-room boutique homestay in Lonavala. Guests should see room details and send booking inquiries on WhatsApp. Need it ASAP before next weekend, budget is ₹18,000.`,
  startup: `We want a clean, user-friendly landing page for our SaaS startup with pricing cards, testimonials, and a waitlist signup form. Launch is 25 Dec. Copy and logo will be provided by our team.`
};

const requestInput = document.getElementById("requestInput");
const originalPane = document.getElementById("originalPane");
const charStats = document.getElementById("charStats");
const readinessLabel = document.getElementById("readinessLabel");
const readinessProgress = document.getElementById("readinessProgress");
const editableBrief = document.getElementById("editableBrief");
const clientQuestions = document.getElementById("clientQuestions");
const questionsCountBadge = document.getElementById("questionsCountBadge");
const toneSelect = document.getElementById("toneSelect");

const auditElements = {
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

let currentAnalysis = null;

function showToast(message) {
  const toastEl = document.getElementById("copyToast");
  const toastBody = document.getElementById("copyToastBody");
  if (!toastEl || !toastBody) return;
  toastBody.textContent = message;
  const toast = window.bootstrap ? new window.bootstrap.Toast(toastEl, { delay: 2000 }) : null;
  if (toast) toast.show();
}

async function copyTextSafe(text, label) {
  if (!text.trim()) return;
  try {
    await navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard!`);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    showToast(`${label} copied to clipboard!`);
  }
}

function updateReadinessUI(score) {
  readinessProgress.style.width = `${score}%`;
  readinessProgress.className = "progress-bar ";

  if (score === 0) {
    readinessProgress.classList.add("bg-secondary");
    readinessLabel.textContent = "0% — Idle";
  } else if (score >= 75) {
    readinessProgress.classList.add("bg-success");
    readinessLabel.textContent = `${score}% — Ready to Quote`;
  } else if (score >= 45) {
    readinessProgress.classList.add("bg-warning");
    readinessLabel.textContent = `${score}% — Needs Clarification`;
  } else {
    readinessProgress.classList.add("bg-danger");
    readinessLabel.textContent = `${score}% — High Scope Risk`;
  }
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

  charStats.textContent = `${raw.length} chars · ${currentAnalysis.sentences.length} sentences`;
  updateReadinessUI(currentAnalysis.score);

  renderOriginalPane(originalPane, currentAnalysis, (findingId) => {
    const card = document.querySelector(`.finding-card[data-card-id="${findingId}"]`);
    if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  renderFindingCards(auditElements, currentAnalysis, originalPane);
  renderEditableBrief(editableBrief, currentAnalysis);
  renderClientQuestions(clientQuestions, questionsCountBadge, currentAnalysis, toneSelect.value);
}

document.getElementById("reviewBtn").addEventListener("click", runReview);

document.getElementById("clearBtn").addEventListener("click", () => {
  requestInput.value = "";
  localStorage.removeItem("briefready_draft");
  currentAnalysis = null;
  charStats.textContent = "0 chars · 0 sentences";
  updateReadinessUI(0);
  renderOriginalPane(originalPane, { rawText: "", highlightSpans: [] });
  renderFindingCards(auditElements, { confirmed: [], unclear: [], missing: [], excluded: [] }, originalPane);
  editableBrief.innerHTML = `<p class="text-muted-custom mb-0">Run a review to generate your fact-locked project brief and deliverables checklist.</p>`;
  clientQuestions.innerHTML = `<p class="text-muted-custom mb-0">Prioritized clarification questions will appear here ready to copy and send.</p>`;
  questionsCountBadge.textContent = "0";
});

document.querySelectorAll(".sample-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    requestInput.value = SAMPLES[btn.dataset.sample];
    runReview();
  });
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

window.addEventListener("DOMContentLoaded", () => {
  const saved = localStorage.getItem("briefready_draft");
  if (saved) {
    requestInput.value = saved;
    runReview();
  }
});
