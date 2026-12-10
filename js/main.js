import { analyzeRequest as analyzeForUX } from './engine.js';
import { decorateFindingCards, renderGateProof } from './render.js';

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

document.querySelectorAll("[data-sample], [data-preset], .sample-btn, .preset-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const key = (btn.dataset.sample || btn.dataset.preset || btn.textContent.trim().toLowerCase());
    if (SAMPLES[key]) {
      requestInput.value = SAMPLES[key];
      runReview();
    }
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
/* ===== UI UPGRADE: tabs, shortcut, edge sample, gate/badges, .md download ===== */
const EDGE_CASE_SAMPLE = `Hi team, Mr. Sharma here (e.g. our hotel in Goa, approx. 40 rooms). We don't need an online shop for now, but maybe later we'll want bookings. Need a clean, modern site, simple and fast, ASAP.
• Booking form
• Gallery - 10 pics
Budget is around 50k, or 80k if we add the booking system. Pay Rs. 1.5L total. Deadline 3/4. Copy will be sent sometime next week by someone from our team. Hosting should be sorted by the usual guys. Final approval from management.`;

(function initUXLayer() {
  const $ = (id) => document.getElementById(id);
  const input = $('requestInput');
  const reviewBtn = $('reviewBtn');

  /* ---- Tabs (click + arrow keys) ---- */
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  function activateTab(tab, focus = false) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => p.classList.toggle('is-active', p.id === tab.getAttribute('aria-controls')));
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); activateTab(tabs[(i + 1) % tabs.length], true); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); activateTab(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
  });

  /* ---- Ctrl/Cmd + Enter triggers review ---- */
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      reviewBtn.click();
    }
  });

  /* ---- Edge Case sample (own attribute, so it can't collide with your sample handler) ---- */
  document.querySelector('[data-edge-sample]')?.addEventListener('click', () => {
    input.value = EDGE_CASE_SAMPLE;
    input.dispatchEvent(new Event('input', { bubbles: true })); // keeps charStats + draft saving in sync
    reviewBtn.click();
  });

  /* ---- After every review: gate proof, offset badges, readiness fallback ---- */
  reviewBtn.addEventListener('click', () => {
    setTimeout(() => { // let your existing handler render first
      const text = input.value;
      if (!text.trim()) return;
      const result = analyzeForUX(text);
      renderGateProof(result);
      decorateFindingCards(result);

      const bar = $('readinessProgress');
      if (bar && bar.tagName !== 'PROGRESS' && !bar.style.width && typeof result.score === 'number') {
        bar.style.width = `${Math.round(result.score <= 1 ? result.score * 100 : result.score)}%`;
      }
    }, 0);
  });

  $('clearBtn').addEventListener('click', () => {
    renderGateProof({ rawText: '', confirmed: [], unclear: [], excluded: [], missing: [] });
  });

  /* ---- Download brief as Markdown ---- */
  function briefToMarkdown(root) {
    const lines = [];
    root.querySelectorAll('h1,h2,h3,h4,p,li').forEach((el) => {
      if (el.tagName === 'P' && el.closest('li')) return;
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;
      if (/^H[1-4]$/.test(el.tagName)) {
        lines.push('', `${'#'.repeat(Number(el.tagName[1]))} ${text}`, '');
      } else if (el.tagName === 'LI') {
        const box = el.querySelector('input[type="checkbox"]');
        lines.push(box ? `- [${box.checked ? 'x' : ' '}] ${text}` : `- ${text}`);
      } else {
        lines.push(text, '');
      }
    });
    const body = lines.length ? lines.join('\n').trim() : root.textContent.trim();
    return `${body}\n\n---\n*Generated offline by BriefReady (ZeroGuess Labs). Facts only; unresolved items are marked "To be confirmed".*\n`;
  }

  $('downloadBriefBtn')?.addEventListener('click', () => {
    const root = $('editableBrief');
    if (!root || !root.textContent.trim()) return;
    const blob = new Blob([briefToMarkdown(root)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `briefready-brief-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
})();