export function renderOriginalPane(container, analysis, onSelectFinding) {
  container.innerHTML = "";
  const { rawText, highlightSpans } = analysis;

  if (!rawText) {
    const span = document.createElement("span");
    span.className = "text-muted-custom fst-italic";
    span.textContent = "Paste a client request above and click \"Review & Extract Scope\".";
    container.appendChild(span);
    return;
  }

  let cursor = 0;
  for (const span of highlightSpans) {
    if (span.start > cursor) {
      container.appendChild(document.createTextNode(rawText.slice(cursor, span.start)));
    }

    const mark = document.createElement("mark");
    mark.className = `quote-mark mark-${span.type}`;
    mark.dataset.findingId = span.id;
    mark.title = `[${span.type.toUpperCase()}] ${span.category}`;
    mark.textContent = rawText.slice(span.start, span.end);

    mark.addEventListener("click", () => {
      highlightActiveSpan(container, span.id);
      if (onSelectFinding) onSelectFinding(span.id);
    });

    container.appendChild(mark);
    cursor = span.end;
  }

  if (cursor < rawText.length) {
    container.appendChild(document.createTextNode(rawText.slice(cursor)));
  }
}

export function highlightActiveSpan(container, findingId) {
  container.querySelectorAll("mark.mark-active").forEach(el => el.classList.remove("mark-active"));
  const target = container.querySelector(`mark[data-finding-id="${findingId}"]`);
  if (target) {
    target.classList.add("mark-active");
    target.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

export function renderFindingCards(elements, analysis, originalContainer) {
  const { confirmed, unclear, missing, excluded } = analysis;

  elements.confirmedCount.textContent = confirmed.length;
  elements.unclearCount.textContent = unclear.length;
  elements.missingCount.textContent = missing.length;
  elements.totalFindingsBadge.textContent = confirmed.length + unclear.length + missing.length;

  renderBucket(elements.confirmedList, confirmed, "No explicit facts confirmed yet.", originalContainer);
  renderBucket(elements.unclearList, unclear, "No ambiguous words or hedges flagged.", originalContainer);
  renderMissingBucket(elements.missingList, missing);

  if (excluded.length > 0) {
    elements.excludedSection.classList.remove("d-none");
    elements.excludedCount.textContent = excluded.length;
    renderBucket(elements.excludedList, excluded, "", originalContainer);
  } else {
    elements.excludedSection.classList.add("d-none");
  }
}

function renderBucket(listEl, items, emptyText, originalContainer) {
  listEl.innerHTML = "";
  if (!items.length) {
    const p = document.createElement("p");
    p.className = "empty-hint";
    p.textContent = emptyText;
    listEl.appendChild(p);
    return;
  }

  for (const item of items) {
    const card = document.createElement("div");
    card.className = "finding-card";
    card.dataset.cardId = item.id;

    const title = document.createElement("div");
    title.className = "fw-semibold text-light";
    title.textContent = item.category;

    const reason = document.createElement("div");
    reason.className = "text-muted-custom mt-1";
    reason.style.fontSize = "0.75rem";
    reason.textContent = item.reason;

    const quote = document.createElement("code");
    quote.className = "finding-quote text-info";
    quote.textContent = `"${item.quote}"`;

    card.append(title, reason, quote);

    card.addEventListener("click", () => {
      highlightActiveSpan(originalContainer, item.id);
    });

    listEl.appendChild(card);
  }
}

function renderMissingBucket(listEl, items) {
  listEl.innerHTML = "";
  if (!items.length) {
    const p = document.createElement("p");
    p.className = "empty-hint text-emerald";
    p.textContent = "All core scope pillars covered!";
    listEl.appendChild(p);
    return;
  }

  for (const item of items) {
    const card = document.createElement("div");
    card.className = "finding-card";

    const title = document.createElement("div");
    title.className = "fw-semibold text-rose";
    title.textContent = item.category;

    const status = document.createElement("div");
    status.className = "text-muted-custom mt-1";
    status.style.fontSize = "0.75rem";
    status.textContent = "Status: To be confirmed";

    card.append(title, status);
    listEl.appendChild(card);
  }
}
