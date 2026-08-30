(() => {
  "use strict";

  const report = window.__AUDIT_DATA__ || { generatedAt: null, integrity: { valid: false, checkedEvents: 0, errors: ["No audit data"] }, changes: [] };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const state = { change: null, search: "", result: "all", activeLens: null, lastFocus: null };

  const stageIcons = { change: "C", spec: "S", code: "O", test: "T", artifact: "A", deployment: "D" };
  const statusLabels = { accepted: "Accepted", deployed: "Deployed", implementing: "Implementing", specified: "Specified", proposed: "Proposed", blocked: "Blocked" };
  const lensTargets = {
    observe: ["map-section", "ledger-section"],
    review: ["govern-section", "ledger-section"],
    verify: ["map-section", "measure-section", "ledger-section"],
    cause: ["manage-section", "ledger-section"],
    improve: ["manage-section", "ledger-section"]
  };

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
  }

  function short(value, head = 9, tail = 7) {
    if (!value) return "—";
    const clean = String(value).replace(/^sha256:/, "");
    return clean.length > head + tail + 2 ? `${clean.slice(0, head)}…${clean.slice(-tail)}` : clean;
  }

  function formatDate(value, includeDate = true) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai",
      ...(includeDate ? { month: "2-digit", day: "2-digit" } : {}),
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(date);
  }

  function duration(ms) {
    if (ms == null || Number.isNaN(ms) || ms < 0) return "—";
    const seconds = Math.round(ms / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return hours < 24 ? `${hours}h${rest ? ` ${rest}m` : ""}` : `${Math.floor(hours / 24)}d ${hours % 24}h`;
  }

  function resultClass(result) {
    if (result === "passed") return "state-passed";
    if (result === "failed") return "state-failed";
    if (result === "observed") return "state-observed";
    return "state-pending";
  }

  function toast(message) {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("is-visible");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove("is-visible"), 1800);
  }

  async function copyText(value, label) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      toast(`${label} 已复制`);
    } catch {
      const input = document.createElement("textarea");
      input.value = value;
      document.body.append(input);
      input.select();
      document.execCommand("copy");
      input.remove();
      toast(`${label} 已复制`);
    }
  }

  function setAnchor(selector, value) {
    const code = $(selector);
    const button = code.closest("button");
    code.textContent = short(value);
    code.title = value || "未记录";
    button.dataset.value = value || "";
    button.disabled = !value;
  }

  function renderPassport(change) {
    $("#change-title").textContent = change.title;
    $("#change-meta").textContent = `${change.id} · Owner ${change.owner} · Risk ${change.risk}`;
    const badge = $("#change-status");
    badge.textContent = statusLabels[change.status] || change.status;
    badge.className = `status-badge status-badge--${change.status || "pending"}`;
    setAnchor("#spec-digest", change.locks.specDigest);
    setAnchor("#commit-oid", change.locks.commitOid);
    setAnchor("#artifact-digest", change.locks.artifactDigest);
    setAnchor("#deployment-id", change.locks.deploymentId);
    const banner = $("#data-mode-banner");
    banner.hidden = change.dataMode !== "synthetic";
    banner.textContent = "当前为演示数据：页面行为与计算可验证，但不得将这些记录视为真实企业交付证据。";
    $("#last-rendered").textContent = `Rendered ${formatDate(report.generatedAt)}`;
  }

  function renderLenses(change) {
    const container = $("#lens-buttons");
    container.innerHTML = change.cognitiveLoop.map((lens) => `
      <button class="lens-button" type="button" data-lens="${lens.key}" data-complete="${lens.complete}" aria-pressed="false" title="${lens.complete ? "已有证据" : "尚缺闭环事件"}">
        ${escapeHtml(lens.label)}
      </button>
    `).join("");
  }

  function renderGates(change) {
    const integrityValid = change.integrity?.valid !== false;
    const passed = integrityValid ? change.gates.filter((gate) => gate.status === "passed").length : 0;
    $("#gate-summary").textContent = integrityValid ? `${passed} / ${change.gates.length} passed` : `Integrity failed · ${change.integrity.errors.length} error(s)`;
    $("#gate-rail").innerHTML = change.gates.map((gate) => {
      const effectiveStatus = integrityValid ? gate.status : gate.event ? "failed" : "pending";
      return `
      <li class="gate-item" tabindex="0" role="button" data-event-id="${gate.event?.eventId || ""}" aria-label="${gate.id} ${gate.label}: ${effectiveStatus}">
        <strong>${gate.id}</strong>
        <span class="gate-status state-${effectiveStatus}">${integrityValid ? effectiveStatus : "untrusted"}</span>
        <span>${escapeHtml(gate.label)}</span>
      </li>
    `; }).join("");
  }

  function renderSpine(change) {
    const integrityValid = change.integrity?.valid !== false;
    $("#trace-summary").textContent = integrityValid ? `Trace ${change.metrics.traceCompleteness}% · Data ${change.metrics.dataCompleteness}%` : "Integrity failed · evidence untrusted";
    $("#evidence-spine").innerHTML = change.milestones.map((item, index) => {
      const event = item.event;
      const effectiveStatus = integrityValid ? item.status : event ? "failed" : "pending";
      const marker = effectiveStatus === "verified" ? "✓" : effectiveStatus === "failed" ? "×" : stageIcons[item.key];
      return `
        <li class="spine-node spine-node--${effectiveStatus}">
          <button class="spine-node__button" type="button" data-event-id="${event?.eventId || ""}" ${event ? "" : "disabled"}>
            <span class="spine-node__marker"><span>${marker}</span></span>
            <span class="spine-node__label">${item.label}</span>
            <span class="spine-node__time">${event ? formatDate(event.occurredAt) : "未到达"}</span>
            <span class="spine-node__digest" title="${escapeHtml(item.digest || "")}">${short(item.digest)}</span>
            <span class="spine-node__actor">${escapeHtml(event?.actor?.id || "等待证据")}</span>
          </button>
          ${index < change.milestones.length - 1 ? `<span class="edge-label ${integrityValid && item.edge?.verified ? "" : "edge-label--unverified"}">${item.edge?.duration || "未连接"}</span>` : ""}
        </li>
      `;
    }).join("");

    const evals = change.evals;
    $("#eval-runs").innerHTML = evals.length ? evals.map((event) => `
      <button class="eval-chip eval-chip--${event.result}" type="button" data-event-id="${event.eventId}">
        <strong>${escapeHtml(event.attributes.evalName || "unnamed-eval")} · #${event.attributes.attempt || 1}</strong>
        <span>${event.result} · ${event.attributes.evalType || "candidate"} · ${duration(event.attributes.durationMs)}</span>
      </button>
    `).join("") : `<span class="event-stage">尚无 Eval 记录</span>`;
  }

  function renderMetrics(change) {
    const metrics = [
      ["End-to-end", change.metrics.endToEnd, "Change Created → Prod Accepted"],
      ["Trace Completeness", `${change.metrics.traceCompleteness}%`, "必需锚点与里程碑"],
      ["First-run Eval", change.metrics.firstRunPassRate == null ? "—" : `${change.metrics.firstRunPassRate}%`, "首次结果不会被重跑覆盖"],
      ["Data Completeness", `${change.metrics.dataCompleteness}%`, "OpenSpec / Git / Eval / Artifact / Deploy / Accept"],
      ["Evidence Strength", `${change.metrics.evidenceStrength}%`, "具有可校验锚点或原始证据的来源"],
      ["Eval attempts", String(change.metrics.evalAttempts), `${change.metrics.evalPasses} passed`],
      ["Rework", String(change.metrics.reworkCount), "失败与退回事件"],
      ["Evidence files", String(change.metrics.evidenceCount), "可点击原始证据"],
      ["Failed events", String(change.metrics.failedEventCount), "全部失败均保留"]
    ];
    $("#metric-board").innerHTML = metrics.map(([label, value, note]) => `
      <div><dt>${label}</dt><dd>${value}</dd><small>${note}</small></div>
    `).join("");
  }

  function renderFindings(change) {
    $("#finding-summary").textContent = `${change.findings.length} finding${change.findings.length === 1 ? "" : "s"}`;
    const container = $("#findings-list");
    if (!change.findings.length) {
      container.innerHTML = `<div class="empty-finding"><div><strong>没有开放异常</strong><span>仍需完成规定观察窗口，不能据此推断无缺陷。</span></div></div>`;
    } else {
      container.innerHTML = change.findings.map((event) => `
        <div class="finding" tabindex="0" role="button" data-event-id="${event.eventId}">
          <span class="finding__mark">!</span>
          <span class="finding__body"><strong>${escapeHtml(event.findingId)} · ${escapeHtml(event.eventType)}</strong><span>${escapeHtml(event.message || event.reasonCode || "待分析")}</span></span>
          <span class="finding__state finding__state--${escapeHtml(event.findingStatus)}">${escapeHtml(event.findingStatus)}</span>
        </div>
      `).join("");
    }
    $("#source-coverage-list").innerHTML = change.sourceCoverage.map((source) => `
      <li class="source-item source-item--${source.status}">
        <strong>${escapeHtml(source.source)} · ${source.status}</strong>
        <span>${source.lastEventAt ? `${formatDate(source.lastEventAt)} · ${source.verified}/${source.observed} verified` : "never observed"}</span>
      </li>
    `).join("");
  }

  function eventSearchText(event) {
    return [event.eventType, event.stage, event.message, event.actor?.id, event.actor?.role, event.object?.type, event.object?.ref, event.object?.digest, event.result].join(" ").toLowerCase();
  }

  function renderEvents(change) {
    const query = state.search.trim().toLowerCase();
    const events = [...change.events].reverse().filter((event) => {
      const resultMatches = state.result === "all" || event.result === state.result;
      const searchMatches = !query || eventSearchText(event).includes(query);
      return resultMatches && searchMatches;
    });
    $("#event-count").textContent = `${events.length} / ${change.events.length} events`;
    $("#event-rows").innerHTML = events.map((event) => `
      <tr class="event-row" tabindex="0" data-event-id="${event.eventId}" aria-label="查看 ${escapeHtml(event.eventType)} 证据">
        <td><span class="event-time">${formatDate(event.occurredAt)}</span></td>
        <td><span class="event-type">${escapeHtml(event.eventType)}</span><span class="event-stage">${escapeHtml(event.stage)}</span></td>
        <td class="event-object"><strong>${escapeHtml(event.object?.type || "—")} · ${escapeHtml(short(event.object?.digest || event.object?.ref))}</strong><span>${escapeHtml(event.message || "—")}</span></td>
        <td class="event-actor">${escapeHtml(event.actor?.id || "unknown")}<small>${escapeHtml(event.actor?.role || event.actor?.type || "")}</small></td>
        <td><span class="event-result ${resultClass(event.result)}">${escapeHtml(event.result)}</span></td>
        <td class="event-evidence">${event.evidence?.length || 0} file${event.evidence?.length === 1 ? "" : "s"}</td>
      </tr>
    `).join("");
    $("#empty-events").hidden = events.length > 0;
    const integrity = change.integrity || report.integrity;
    const integrityNode = $("#integrity-status");
    const checkedEvents = Number.isFinite(integrity.checkedEvents) ? integrity.checkedEvents : change.events.length;
    integrityNode.textContent = integrity.valid ? `Hash chain valid · ${checkedEvents} events` : `Integrity failed · ${integrity.errors.length} errors`;
    integrityNode.style.color = integrity.valid ? "var(--green)" : "var(--red)";
  }

  function renderSegmentControls(change) {
    const options = change.events.map((event) => `<option value="${event.eventId}">${formatDate(event.occurredAt, false)} · ${escapeHtml(event.eventType)}</option>`).join("");
    $("#segment-from").innerHTML = options;
    $("#segment-to").innerHTML = options;
    if (change.events.length) {
      $("#segment-from").value = change.events[0].eventId;
      $("#segment-to").value = change.events.at(-1).eventId;
    }
    calculateSegment();
  }

  function calculateSegment() {
    const change = state.change;
    if (!change) return;
    const from = change.events.find((event) => event.eventId === $("#segment-from").value);
    const to = change.events.find((event) => event.eventId === $("#segment-to").value);
    const output = $("#segment-result");
    if (!from || !to) {
      output.innerHTML = `<strong>—</strong><span>请选择两个事件</span>`;
      $("#segment-quality").innerHTML = "";
      return;
    }
    const elapsed = new Date(to.occurredAt) - new Date(from.occurredAt);
    const reversed = elapsed < 0;
    const fromIndex = change.events.findIndex((event) => event.eventId === from.eventId);
    const toIndex = change.events.findIndex((event) => event.eventId === to.eventId);
    const segment = change.events.slice(Math.min(fromIndex, toIndex), Math.max(fromIndex, toIndex) + 1);
    const evals = segment.filter((event) => event.eventType === "EVAL_COMPLETED");
    const failures = segment.filter((event) => event.result === "failed");
    const rework = segment.filter((event) => ["CHANGES_REQUESTED", "RESUBMITTED", "REWORK_STARTED"].includes(event.eventType) || event.result === "failed");
    const evidenceFiles = segment.reduce((sum, event) => sum + (event.evidence?.length || 0), 0);
    const sources = new Set(segment.map((event) => event.sourceSystem).filter(Boolean));
    const quality = {
      events: segment.length,
      failures: failures.length,
      evalPasses: evals.filter((event) => event.result === "passed").length,
      evalAttempts: evals.length,
      rework: rework.length,
      evidenceFiles,
      sourceSystems: sources.size
    };
    output.innerHTML = `<strong>${duration(Math.abs(elapsed))}</strong><span>${reversed ? "终点早于起点；按绝对差展示" : `${from.eventType} → ${to.eventType}`}</span>`;
    $("#segment-quality").innerHTML = [
      [quality.events, "events"],
      [quality.failures, "failed"],
      [`${quality.evalPasses}/${quality.evalAttempts}`, "eval pass"],
      [quality.rework, "rework"],
      [quality.evidenceFiles, "evidence"],
      [quality.sourceSystems, "sources"]
    ].map(([value, label]) => `<div><strong>${value}</strong><span>${label}</span></div>`).join("");
    $("#segment-basis pre").textContent = JSON.stringify({
      formula: "occurred_at(to) - occurred_at(from)",
      clock: "calendar",
      timezone: "Asia/Shanghai",
      occurrence: "selected event IDs",
      pausePolicy: "include all",
      from: { eventId: from.eventId, occurredAt: from.occurredAt, source: from.sourceSystem },
      to: { eventId: to.eventId, occurredAt: to.occurredAt, source: to.sourceSystem },
      elapsedMs: elapsed,
      quality
    }, null, 2);
  }

  function evidenceHref(uri) {
    if (!uri) return "#";
    if (/^https?:/i.test(uri)) return uri;
    return `../${String(uri).replace(/^\/+/, "")}`;
  }

  function setBackgroundInert(inert) {
    [$(".skip-link"), $(".passport"), $("#data-mode-banner"), $(".lens-bar"), $("#main-content")]
      .filter(Boolean)
      .forEach((node) => { node.inert = inert; });
  }

  function showInspector(event, trigger) {
    if (!event) return;
    state.lastFocus = trigger || document.activeElement;
    const inspector = $("#evidence-inspector");
    $("#inspector-title").textContent = event.eventType;
    const evidence = event.evidence?.length ? event.evidence.map((item) => `<a class="evidence-link" href="${escapeHtml(evidenceHref(item.uri))}" target="_blank" rel="noopener">${escapeHtml(item.uri)} · ${short(item.digest)}</a>`).join("") : `<p>此事件没有附加证据文件；请结合 source system 与 object digest 判断证据强度。</p>`;
    const anchors = Object.entries(event.anchors || {}).map(([key, value]) => `<dt>${escapeHtml(key)}</dt><dd><code>${escapeHtml(value)}</code></dd>`).join("") || `<dt>Anchors</dt><dd>—</dd>`;
    $("#inspector-body").innerHTML = `
      <section>
        <h3>Summary</h3>
        <dl>
          <dt>Event ID</dt><dd><code>${escapeHtml(event.eventId)}</code></dd>
          <dt>Occurred</dt><dd>${escapeHtml(event.occurredAt)}<br><small>Asia/Shanghai: ${formatDate(event.occurredAt)}</small></dd>
          <dt>Recorded</dt><dd>${escapeHtml(event.recordedAt)}</dd>
          <dt>Actor</dt><dd>${escapeHtml(event.actor?.id)} · ${escapeHtml(event.actor?.role)} · ${escapeHtml(event.actor?.type)}</dd>
          <dt>Result</dt><dd><span class="event-result ${resultClass(event.result)}">${escapeHtml(event.result)}</span></dd>
          <dt>Message</dt><dd>${escapeHtml(event.message || "—")}</dd>
          <dt>Source</dt><dd>${escapeHtml(event.sourceSystem)} · ${escapeHtml(event.sourceEventId || "no source event ID")}</dd>
        </dl>
      </section>
      <section><h3>Immutable anchors</h3><dl>${anchors}</dl></section>
      <section><h3>Evidence</h3>${evidence}</section>
      <section><h3>Object</h3><dl><dt>Type</dt><dd>${escapeHtml(event.object?.type)}</dd><dt>Reference</dt><dd><code>${escapeHtml(event.object?.ref || "—")}</code></dd><dt>Digest</dt><dd><code>${escapeHtml(event.object?.digest || "—")}</code></dd></dl></section>
      <section><h3>Ledger integrity</h3><dl><dt>Previous hash</dt><dd><code>${escapeHtml(event.previousEventHash || "GENESIS")}</code></dd><dt>Event hash</dt><dd><code>${escapeHtml(event.eventHash)}</code></dd><dt>Policy</dt><dd>${escapeHtml(event.policyVersion)}</dd></dl></section>
      <section><h3>Raw event</h3><pre>${escapeHtml(JSON.stringify(event, null, 2))}</pre></section>
    `;
    inspector.setAttribute("aria-hidden", "false");
    setBackgroundInert(true);
    $("#close-inspector").focus();
  }

  function closeInspector() {
    $("#evidence-inspector").setAttribute("aria-hidden", "true");
    setBackgroundInert(false);
    state.lastFocus?.focus?.();
  }

  function findEvent(id) {
    return state.change?.events.find((event) => event.eventId === id);
  }

  function activateLens(key) {
    state.activeLens = state.activeLens === key ? null : key;
    $$(".lens-button").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.lens === state.activeLens)));
    const targetIds = state.activeLens ? lensTargets[state.activeLens] : [];
    $$(".section").forEach((section) => {
      section.classList.toggle("is-emphasized", Boolean(state.activeLens && targetIds.includes(section.id)));
      section.classList.toggle("is-muted", Boolean(state.activeLens && !targetIds.includes(section.id)));
    });
    if (state.activeLens && targetIds[0]) document.getElementById(targetIds[0])?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function downloadJson() {
    const payload = JSON.stringify({ generatedAt: report.generatedAt, integrity: report.integrity, change: state.change }, null, 2);
    const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${state.change.id}-audit-evidence.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast("证据 JSON 已导出");
  }

  function renderChange(change) {
    state.change = change;
    state.search = "";
    state.result = "all";
    $("#event-search").value = "";
    $("#result-filter").value = "all";
    renderPassport(change);
    renderLenses(change);
    renderGates(change);
    renderSpine(change);
    renderMetrics(change);
    renderFindings(change);
    renderEvents(change);
    renderSegmentControls(change);
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const lens = event.target.closest(".lens-button");
      if (lens) return activateLens(lens.dataset.lens);
      const eventTrigger = event.target.closest("[data-event-id]");
      if (eventTrigger?.dataset.eventId) return showInspector(findEvent(eventTrigger.dataset.eventId), eventTrigger);
      const copy = event.target.closest(".hash-copy");
      if (copy) return copyText(copy.dataset.value, copy.getAttribute("aria-label").replace("复制 ", ""));
    });
    document.addEventListener("keydown", (event) => {
      const inspectorOpen = $("#evidence-inspector").getAttribute("aria-hidden") === "false";
      if (event.key === "Escape" && inspectorOpen) closeInspector();
      if (event.key === "Tab" && inspectorOpen) {
        const focusable = $$('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])', $("#evidence-inspector"));
        if (focusable.length) {
          const first = focusable[0];
          const last = focusable.at(-1);
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
          if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
      }
      const trigger = event.target.closest("[role='button'][data-event-id], .event-row[data-event-id]");
      if (trigger && ["Enter", " "].includes(event.key)) {
        event.preventDefault();
        showInspector(findEvent(trigger.dataset.eventId), trigger);
      }
    });
    $("#close-inspector").addEventListener("click", closeInspector);
    $("#export-json").addEventListener("click", downloadJson);
    $("#event-search").addEventListener("input", (event) => { state.search = event.target.value; renderEvents(state.change); });
    $("#result-filter").addEventListener("change", (event) => { state.result = event.target.value; renderEvents(state.change); });
    $("#segment-from").addEventListener("change", calculateSegment);
    $("#segment-to").addEventListener("change", calculateSegment);
    $("#change-select").addEventListener("change", (event) => renderChange(report.changes.find((change) => change.id === event.target.value)));
  }

  function init() {
    const select = $("#change-select");
    if (!report.changes.length) {
      select.innerHTML = `<option>no-data</option>`;
      $("#change-title").textContent = "尚无审计事件";
      $("#change-meta").textContent = "运行 node audit/scripts/audit.mjs demo 或 init";
      $("#data-mode-banner").hidden = false;
      $("#data-mode-banner").textContent = "没有可展示的数据。先创建 Change 事件账本，再刷新页面。";
      return;
    }
    select.innerHTML = report.changes.map((change) => `<option value="${escapeHtml(change.id)}">${escapeHtml(change.id)}</option>`).join("");
    bindEvents();
    renderChange(report.changes[0]);
  }

  init();
})();
