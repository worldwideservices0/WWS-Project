/* ==========================================================================
   Worldwide Services — Lightweight Interactive & Bulletproof Scroll Engine
   Zero external dependencies. Includes IO + continuous viewport sweep so
   no heading, card, or image can EVER remain stuck hidden as empty space.
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.WWS_DATA;
  if (!DATA) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );
  const fmtINR = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

  /* 1. Render Data-Driven Sections */
  function renderBrandRibbon() {
    const track = document.getElementById("brand-ribbon-track");
    if (!track) return;
    track.innerHTML = [...DATA.brands, ...DATA.brands]
      .map((b) => `<span class="brand-word">${esc(b)}</span>`)
      .join("");
  }

  function renderStandards() {
    const body = document.getElementById("standards-tbody");
    if (!body) return;
    body.innerHTML = DATA.standards
      .map(
        (s) => `
        <tr>
          <td class="col-factor">${esc(s.factor)}</td>
          <td class="col-typical">${esc(s.typical)}</td>
          <td class="col-wws"><span class="compare-check" aria-hidden="true">✓</span>${esc(s.wws)}</td>
        </tr>`
      )
      .join("");
  }

  function renderProcessSteps() {
    const list = document.getElementById("process-steps");
    if (!list) return;
    list.innerHTML = DATA.processStages
      .map(
        (s, i) => `
        <article class="process-card" data-reveal style="--d:${i * 70}ms">
          <span class="process-step-tag"><span class="step-num">${esc(s.index)}</span>${esc(s.tag)}</span>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.body)}</p>
          <div class="process-step-meta">${esc(s.meta)}</div>
        </article>`
      )
      .join("");
  }

  /* 1b. Hybrid Services Showcase: Scroll on PC (>720px), Tabs on Mobile (≤720px) */
  function initServiceTabs() {
    const jumpBar = document.querySelector(".service-jumps");
    const plates = [...document.querySelectorAll(".service-plate[data-scroll-plate]")];
    if (!jumpBar || !plates.length) return;
    const pills = [...jumpBar.querySelectorAll(".service-jump[href^='#']")];
    const isMobile = () => window.innerWidth <= 720;

    const activateMobile = (targetId, scrollIntoView = false, centerPill = false) => {
      pills.forEach((b) => {
        const active = b.getAttribute("href") === `#${targetId}`;
        b.classList.toggle("is-current", active);
        if (active && centerPill && isMobile()) {
          const jbRect = jumpBar.getBoundingClientRect();
          const bRect = b.getBoundingClientRect();
          const targetLeft = jumpBar.scrollLeft + (bRect.left - jbRect.left) - (jbRect.width - bRect.width) / 2;
          jumpBar.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
        }
      });
      plates.forEach((p) => {
        const active = p.id === targetId;
        p.classList.toggle("is-mobile-active", active);
        if (active) {
          p.classList.add("is-in");
          p.querySelectorAll(".service-media, [data-reveal]").forEach((el) => el.classList.add("is-in"));
        }
      });
      if (scrollIntoView && isMobile()) {
        jumpBar.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      sweepReveals();
    };

    // Default first appliance active on mobile (never scroll window on initial load)
    activateMobile(plates[0].id, false, false);

    jumpBar.addEventListener("click", (e) => {
      const link = e.target.closest(".service-jump[href^='#']");
      if (!link) return;
      const targetId = link.getAttribute("href").slice(1);
      if (isMobile()) {
        e.preventDefault();
        activateMobile(targetId, false, true);
      }
    });

    // Footer & external links to #service-* switch tab cleanly on mobile
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href^='#service-']");
      if (!a || a.closest(".service-jumps")) return;
      if (isMobile()) {
        e.preventDefault();
        activateMobile(a.getAttribute("href").slice(1), true, true);
      }
    });
  }

  function renderPillars() {
    const grid = document.getElementById("pillars-grid");
    if (!grid) return;
    grid.innerHTML = DATA.promises
      .map(
        (p, i) => `
        <article class="pillar-card" data-reveal style="--d:${i * 75}ms">
          <div class="pillar-tag">${esc(p.tag)}</div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.body)}</p>
        </article>`
      )
      .join("");
  }

  function renderFaqs() {
    const list = document.getElementById("faq-list");
    if (!list) return;
    list.innerHTML = DATA.faqs
      .map(
        (f, idx) => `
        <div class="faq-item${idx === 0 ? " is-open" : ""}">
          <button class="faq-trigger" type="button" aria-expanded="${idx === 0 ? "true" : "false"}">
            <span>${esc(f.q)}</span>
            <span class="faq-icon" aria-hidden="true"></span>
          </button>
          <div class="faq-answer"><div class="faq-answer-inner"><p>${esc(f.a)}</p></div></div>
        </div>`
      )
      .join("");

    list.addEventListener("click", (e) => {
      const btn = e.target.closest(".faq-trigger");
      if (!btn) return;
      const item = btn.closest(".faq-item");
      const open = item.classList.contains("is-open");
      list.querySelectorAll(".faq-item.is-open").forEach((el) => {
        el.classList.remove("is-open");
        el.querySelector(".faq-trigger").setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  }

  /* 2. Interactive Precision Diagnostic Blueprint */
  const BLUEPRINT_ART = {
    washer: `
      <rect x="96" y="42" width="228" height="248" rx="14" stroke="currentColor" stroke-width="2" fill="none" class="bp-draw"/>
      <line x1="96" y1="92" x2="324" y2="92" stroke="currentColor" stroke-width="1.4" opacity="0.55" class="bp-draw"/>
      <rect x="114" y="57" width="66" height="22" rx="3" stroke="currentColor" stroke-width="1.4" fill="none" class="bp-draw"/>
      <circle cx="210" cy="68" r="10" stroke="currentColor" stroke-width="1.5" fill="none" class="bp-draw"/>
      <rect x="242" y="59" width="58" height="18" rx="2" stroke="currentColor" stroke-width="1.2" opacity="0.6" fill="none" class="bp-draw"/>
      <circle cx="210" cy="186" r="68" stroke="currentColor" stroke-width="2" fill="none" class="bp-draw"/>
      <circle cx="210" cy="186" r="52" stroke="currentColor" stroke-width="1.4" stroke-dasharray="6 5" fill="none" class="bp-draw"/>
      <path d="M168 186 Q190 156 210 186 T252 186" stroke="#15756f" stroke-width="1.8" fill="none" class="bp-draw"/>
      <rect x="268" y="256" width="38" height="20" rx="3" stroke="currentColor" stroke-width="1.3" fill="none" class="bp-draw"/>`,
    fridge: `
      <rect x="122" y="34" width="176" height="258" rx="12" stroke="currentColor" stroke-width="2" fill="none" class="bp-draw"/>
      <line x1="122" y1="122" x2="298" y2="122" stroke="currentColor" stroke-width="1.8" class="bp-draw"/>
      <line x1="210" y1="34" x2="210" y2="122" stroke="currentColor" stroke-width="1.2" opacity="0.45" class="bp-draw"/>
      <line x1="210" y1="122" x2="210" y2="292" stroke="currentColor" stroke-width="1.2" opacity="0.3" stroke-dasharray="5 5" class="bp-draw"/>
      <line x1="142" y1="68" x2="278" y2="68" stroke="#15756f" stroke-width="1.5" opacity="0.7" class="bp-draw"/>
      <line x1="142" y1="92" x2="278" y2="92" stroke="#15756f" stroke-width="1.5" opacity="0.5" class="bp-draw"/>
      <rect x="136" y="138" width="148" height="22" rx="3" stroke="currentColor" stroke-width="1.2" opacity="0.45" fill="none" class="bp-draw"/>
      <rect x="136" y="180" width="148" height="22" rx="3" stroke="currentColor" stroke-width="1.2" opacity="0.45" fill="none" class="bp-draw"/>
      <rect x="148" y="232" width="124" height="44" rx="5" stroke="currentColor" stroke-width="1.4" opacity="0.6" fill="none" class="bp-draw"/>
      <line x1="274" y1="54" x2="274" y2="104" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="bp-draw"/>
      <line x1="274" y1="142" x2="274" y2="206" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="bp-draw"/>`,
    ac: `
      <rect x="52" y="76" width="316" height="96" rx="14" stroke="currentColor" stroke-width="2" fill="none" class="bp-draw"/>
      <line x1="66" y1="138" x2="354" y2="138" stroke="currentColor" stroke-width="1.4" opacity="0.6" class="bp-draw"/>
      <rect x="74" y="146" width="272" height="14" rx="4" stroke="currentColor" stroke-width="1.4" fill="none" class="bp-draw"/>
      <path d="M110 182 Q104 202 114 216" stroke="#15756f" stroke-width="1.6" fill="none" class="bp-draw"/>
      <path d="M165 182 Q159 204 169 218" stroke="#15756f" stroke-width="1.6" fill="none" class="bp-draw"/>
      <path d="M220 182 Q214 204 224 218" stroke="#15756f" stroke-width="1.6" fill="none" class="bp-draw"/>
      <path d="M275 182 Q269 202 279 216" stroke="#15756f" stroke-width="1.6" fill="none" class="bp-draw"/>
      <rect x="130" y="218" width="160" height="72" rx="8" stroke="currentColor" stroke-width="1.8" stroke-dasharray="6 4" fill="none" class="bp-draw"/>
      <circle cx="182" cy="254" r="22" stroke="currentColor" stroke-width="1.5" fill="none" class="bp-draw"/>
      <line x1="226" y1="240" x2="270" y2="240" stroke="currentColor" stroke-width="1.3" opacity="0.55" class="bp-draw"/>
      <line x1="226" y1="254" x2="270" y2="254" stroke="currentColor" stroke-width="1.3" opacity="0.55" class="bp-draw"/>
      <line x1="226" y1="268" x2="270" y2="268" stroke="currentColor" stroke-width="1.3" opacity="0.55" class="bp-draw"/>`,
    microwave: `
      <rect x="58" y="88" width="304" height="174" rx="12" stroke="currentColor" stroke-width="2" fill="none" class="bp-draw"/>
      <rect x="78" y="108" width="194" height="134" rx="6" stroke="currentColor" stroke-width="1.7" fill="none" class="bp-draw"/>
      <rect x="92" y="122" width="166" height="106" rx="4" stroke="currentColor" stroke-width="1.2" opacity="0.45" fill="none" class="bp-draw"/>
      <ellipse cx="175" cy="208" rx="46" ry="8" stroke="#15756f" stroke-width="1.6" fill="none" class="bp-draw"/>
      <path d="M150 156 Q160 144 170 156 T190 156 T210 156" stroke="#d95829" stroke-width="1.5" opacity="0.85" fill="none" class="bp-draw"/>
      <line x1="292" y1="108" x2="292" y2="242" stroke="currentColor" stroke-width="1.2" opacity="0.4" class="bp-draw"/>
      <rect x="304" y="114" width="42" height="28" rx="3" stroke="currentColor" stroke-width="1.4" fill="none" class="bp-draw"/>
      <circle cx="325" cy="176" r="14" stroke="currentColor" stroke-width="1.4" fill="none" class="bp-draw"/>
      <line x1="306" y1="210" x2="344" y2="210" stroke="currentColor" stroke-width="1.4" opacity="0.6" class="bp-draw"/>
      <line x1="306" y1="224" x2="344" y2="224" stroke="currentColor" stroke-width="1.4" opacity="0.6" class="bp-draw"/>`
  };

  function initBlueprints() {
    const tabs = document.getElementById("blueprint-tabs");
    const stage = document.getElementById("blueprint-stage");
    const svg = document.getElementById("blueprint-svg");
    const inspector = document.getElementById("blueprint-inspector");
    const subtitle = document.getElementById("bp-subtitle");
    if (!tabs || !stage || !svg || !inspector) return;

    function selectNode(id) {
      svg.querySelectorAll(".bp-node").forEach((n) => n.classList.toggle("is-active", Number(n.dataset.id) === id));
      inspector.querySelectorAll(".bp-detail-row").forEach((r) => r.classList.toggle("is-active", Number(r.dataset.id) === id));
    }

    function renderBlueprint(key) {
      const bp = DATA.blueprints[key];
      if (!bp) return;
      const firstId = bp.nodes[0].id;
      if (subtitle) subtitle.textContent = bp.subtitle;

      stage.classList.remove("is-drawn");
      svg.setAttribute("viewBox", bp.viewBox);
      svg.innerHTML =
        BLUEPRINT_ART[key] +
        bp.nodes
          .map(
            (n) => `
            <g class="bp-node${n.id === firstId ? " is-active" : ""}" data-id="${n.id}" tabindex="0" role="button" aria-label="${esc(n.part)}">
              <circle class="node-pulse" cx="${n.x}" cy="${n.y}" r="13"></circle>
              <circle class="node-ring" cx="${n.x}" cy="${n.y}" r="13"></circle>
              <text x="${n.x}" y="${n.y}">${n.id}</text>
            </g>`
          )
          .join("");

      inspector.innerHTML = bp.nodes
        .map(
          (n) => `
          <div class="bp-detail-row${n.id === firstId ? " is-active" : ""}" data-id="${n.id}" role="button" tabindex="0">
            <div class="bp-detail-top">
              <span class="bp-detail-title"><span class="bp-num">${n.id}</span>${esc(n.part)}</span>
              <span class="bp-code-tag">${esc(n.code)}</span>
            </div>
            <p class="bp-detail-desc">${esc(n.issue)}</p>
            <div class="bp-detail-price">
              <span>Guide: ${esc(n.range)}</span>
              <span style="display:inline-flex;gap:0.85rem;">
                <button type="button" data-book-trigger data-appliance="${esc(bp.label)}" data-issue="${esc(n.part)} (${esc(n.code)})" style="text-decoration:underline;text-underline-offset:3px;color:inherit;">Book check →</button>
              </span>
            </div>
          </div>`
        )
        .join("");

      requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add("is-drawn")));
    }

    tabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      tabs.querySelectorAll(".tab-btn").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      renderBlueprint(btn.dataset.bp);
    });
    svg.addEventListener("click", (e) => {
      const node = e.target.closest(".bp-node");
      if (node) selectNode(Number(node.dataset.id));
    });
    svg.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const node = e.target.closest(".bp-node");
        if (node) { e.preventDefault(); selectNode(Number(node.dataset.id)); }
      }
    });
    inspector.addEventListener("click", (e) => {
      if (e.target.closest("[data-book-trigger]")) return;
      const row = e.target.closest(".bp-detail-row");
      if (row) selectNode(Number(row.dataset.id));
    });

    renderBlueprint("washer");
  }

  /* 3. Interactive Free Tools Studio */
  function initTools() {
    const tabBar = document.getElementById("tool-tabs");
    if (tabBar) {
      tabBar.addEventListener("click", (e) => {
        const btn = e.target.closest(".tool-tab");
        if (!btn) return;
        tabBar.querySelectorAll(".tool-tab").forEach((t) => t.setAttribute("aria-selected", String(t === btn)));
        document.querySelectorAll(".tool-panel").forEach((p) => p.classList.toggle("is-open", p.id === btn.dataset.panel));
      });
    }

    /* Tool A: Error Code Finder */
    const errSearch = document.getElementById("error-search");
    const errBrand = document.getElementById("error-brand-filter");
    const errList = document.getElementById("error-list");
    const errCount = document.getElementById("error-count");

    function renderErrorCodes() {
      if (!errList) return;
      const q = (errSearch?.value || "").trim().toLowerCase();
      const br = errBrand?.value || "all";
      const matches = DATA.errorCodes.filter((item) => {
        const brandOk = br === "all" || item.brand.toLowerCase().includes(br.toLowerCase());
        const queryOk =
          !q ||
          item.code.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.appliance.toLowerCase().includes(q) ||
          item.meaning.toLowerCase().includes(q);
        return brandOk && queryOk;
      });
      if (errCount) errCount.textContent = `${matches.length} error code${matches.length === 1 ? "" : "s"} found`;
      if (!matches.length) {
        errList.innerHTML = `<div class="error-card" style="grid-column:1/-1;"><p class="error-meaning">No exact match found for “${esc(q)}”.</p><p class="error-diy">Send a clear photo of your display on WhatsApp and our technician will decode it before visiting.</p></div>`;
        return;
      }
      errList.innerHTML = matches
        .slice(0, 8)
        .map(
          (c) => `
          <div class="error-card">
            <div class="error-card-top">
              <span class="error-code-pill">${esc(c.code)}</span>
              <span class="error-brand">${esc(c.brand)} · ${esc(c.appliance)}</span>
            </div>
            <p class="error-meaning">${esc(c.meaning)}</p>
            <p class="error-diy"><strong>Check first:</strong> ${esc(c.diy)}</p>
            <div class="error-foot">
              <span style="color:var(--ink-subtle);">Likely part: ${esc(c.part)}</span>
              <button type="button" class="text-link" style="font-size:0.78rem;color:var(--accent);" data-book-trigger data-appliance="${esc(c.appliance)}" data-issue="${esc(c.brand)} error ${esc(c.code)} — ${esc(c.meaning)}">Book fix</button>
            </div>
          </div>`
        )
        .join("");
    }
    errSearch?.addEventListener("input", renderErrorCodes);
    errBrand?.addEventListener("change", renderErrorCodes);
    renderErrorCodes();

    /* Tool B: Repair Cost Estimator */
    const estApp = document.getElementById("est-appliance");
    const estSub = document.getElementById("est-subtype");
    const estIssue = document.getElementById("est-issue");
    const estPrice = document.getElementById("est-price");
    const estNote = document.getElementById("est-note");
    const estBookBtn = document.getElementById("est-book-btn");
    const estWaBtn = document.getElementById("est-wa-btn");

    function populateEstimatorOptions() {
      if (!estApp || !estSub || !estIssue) return;
      const cfg = DATA.estimator[estApp.value];
      estSub.innerHTML = cfg.subtypes.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
      estIssue.innerHTML = cfg.issues.map((i, idx) => `<option value="${idx}">${esc(i.label)}</option>`).join("");
      updateEstimate();
    }

    function updateEstimate() {
      if (!estApp || !estIssue || !estPrice) return;
      const cfg = DATA.estimator[estApp.value];
      const issue = cfg.issues[Number(estIssue.value)] || cfg.issues[0];
      const subtype = estSub?.value || cfg.subtypes[0];
      estPrice.textContent = "Depends on what needs to be repaired";
      if (estNote) estNote.textContent = `${issue.note} Exact price is confirmed after inspection depending on what needs to be repaired.`;
      if (estBookBtn) {
        estBookBtn.dataset.appliance = `${cfg.label} (${subtype})`;
        estBookBtn.dataset.issue = `${issue.label} (quote after inspection)`;
      }
      if (estWaBtn) {
        const msg = `Hi ${DATA.brand.name}, I need a repair quote for ${cfg.label} (${subtype}) — ${issue.label}. Can I book a ₹299 visit & inspection?`;
        estWaBtn.href = `https://wa.me/${DATA.brand.whatsappNumber}?text=${encodeURIComponent(msg)}`;
      }
    }
    estApp?.addEventListener("change", populateEstimatorOptions);
    estSub?.addEventListener("change", updateEstimate);
    estIssue?.addEventListener("change", updateEstimate);
    populateEstimatorOptions();

    /* Tool C: Repair or Replace? */
    const rrApp = document.getElementById("rr-appliance");
    const rrAge = document.getElementById("rr-age");
    const rrRepair = document.getElementById("rr-repair-cost");
    const rrNew = document.getElementById("rr-new-cost");
    const rrBadge = document.getElementById("rr-badge");
    const rrHeadline = document.getElementById("rr-headline");
    const rrReason = document.getElementById("rr-reason");
    const rrMeter = document.getElementById("rr-meter");
    const rrRatioLabel = document.getElementById("rr-ratio-label");
    const rrCta = document.getElementById("rr-cta");

    function updateVerdict() {
      if (!rrApp || !rrAge || !rrRepair || !rrBadge) return;
      const spec = DATA.lifespans[rrApp.value] || DATA.lifespans.washer;
      const age = Number(rrAge.value);
      const repairCost = Math.max(0, Number(rrRepair.value) || 0);
      const newCost = Math.max(5000, Number(rrNew?.value) || spec.typicalNew);
      const lifeUsedPct = Math.min(100, Math.round((age / spec.years) * 100));
      const costRatio = repairCost / newCost;
      const costPct = Math.round(costRatio * 100);
      const threshold = lifeUsedPct >= 80 ? 0.35 : 0.5;

      if (rrRatioLabel) rrRatioLabel.textContent = `${costPct}% of new price · ${age} / ${spec.years} yr lifespan`;
      if (rrMeter) rrMeter.style.width = `${Math.min(100, Math.max(4, costPct))}%`;

      if (repairCost <= 0) {
        rrBadge.className = "verdict-badge verdict-badge--repair";
        rrBadge.textContent = "Enter Quote";
        rrHeadline.textContent = "Add a quoted repair cost";
        rrReason.textContent = `Typical new ${spec.label.toLowerCase()} replacement is around ${fmtINR(newCost)} (~${spec.years}-year lifespan).`;
        return;
      }
      if (costRatio < threshold && age < spec.years) {
        rrBadge.className = "verdict-badge verdict-badge--repair";
        rrBadge.textContent = "Repair Recommended";
        rrHeadline.textContent = "Fix it & extend its life";
        rrReason.textContent = `At ${costPct}% of a new unit (${fmtINR(newCost)}) with a 6-month warranty, repairing saves ${fmtINR(newCost - repairCost)} today.`;
        if (rrMeter) rrMeter.style.backgroundColor = "#3fc1b7";
        if (rrCta) {
          rrCta.textContent = "Book ₹299 Diagnosis";
          rrCta.dataset.appliance = spec.label;
          rrCta.dataset.issue = `Repair evaluation (${age} yrs old, quote ${fmtINR(repairCost)})`;
        }
      } else if (costRatio <= 0.62 && age <= spec.years + 1) {
        rrBadge.className = "verdict-badge verdict-badge--borderline";
        rrBadge.textContent = "Borderline — Inspect First";
        rrHeadline.textContent = "Get a second-opinion quote";
        rrReason.textContent = `Repair sits near the 50% rule threshold for a ${age}-year-old ${spec.label.toLowerCase()}. A ₹299 inspection confirms if a lower-cost part fix is viable.`;
        if (rrMeter) rrMeter.style.backgroundColor = "#e0a12d";
        if (rrCta) {
          rrCta.textContent = "Request Second Opinion";
          rrCta.dataset.appliance = spec.label;
          rrCta.dataset.issue = `Borderline repair vs replace (${age} yrs old, quote ${fmtINR(repairCost)})`;
        }
      } else {
        rrBadge.className = "verdict-badge verdict-badge--replace";
        rrBadge.textContent = "Replace Recommended";
        rrHeadline.textContent = "Replacement makes better sense";
        rrReason.textContent = `Spending ${costPct}% of a new unit on a ${age}-year-old ${spec.label.toLowerCase()} (avg lifespan ${spec.years} yrs) risks repeat faults. We also supply & install new units.`;
        if (rrMeter) rrMeter.style.backgroundColor = "#d95829";
        if (rrCta) {
          rrCta.textContent = "Ask About New Appliances";
          rrCta.dataset.appliance = `New ${spec.label}`;
          rrCta.dataset.issue = `Replacement enquiry (${age} yrs old unit quoted ${fmtINR(repairCost)})`;
        }
      }
    }
    rrApp?.addEventListener("change", () => {
      const spec = DATA.lifespans[rrApp.value];
      if (rrNew && spec) rrNew.placeholder = String(spec.typicalNew);
      updateVerdict();
    });
    [rrAge, rrRepair, rrNew].forEach((el) => el?.addEventListener("input", updateVerdict));
    updateVerdict();
  }

  /* 4. Coverage Explorer (All Bengaluru Areas + Nearest-to-Me) */
  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const toRad = (v) => (v * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function initCoverage() {
    const pills = document.getElementById("zone-pills");
    const search = document.getElementById("locality-search");
    const grid = document.getElementById("locality-grid");
    const count = document.getElementById("locality-count");
    const nearestBtn = document.getElementById("find-nearest-btn");
    const nearestStatus = document.getElementById("nearest-status");
    if (!grid) return;
    let activeZone = "All";
    let nearestHub = null;

    function totalAreas() {
      return Object.values(DATA.localities).reduce((sum, arr) => sum + arr.length, 0);
    }

    function render() {
      const q = (search?.value || "").trim().toLowerCase();
      const items = [];
      Object.entries(DATA.localities).forEach(([zone, areas]) => {
        if (activeZone === "All" || activeZone === zone) {
          areas.forEach((area) => {
            if (!q || area.toLowerCase().includes(q) || zone.toLowerCase().includes(q)) {
              items.push({ area, zone });
            }
          });
        }
      });
      if (count) count.textContent = `Showing ${items.length} of ${totalAreas()} Bengaluru localities across South, East, North, West & Central zones — tap any area to book.`;
      grid.innerHTML = items.length
        ? items
            .map((i) => {
              const cls = nearestHub && i.area.toLowerCase() === nearestHub.toLowerCase() ? "locality-chip is-nearest" : "locality-chip";
              return `<button type="button" class="${cls}" data-book-trigger data-locality="${esc(i.area)}">${esc(i.area)}</button>`;
            })
            .join("")
        : `<span style="color:var(--ink-muted);font-size:0.9rem;">We serve nearby “${esc(q)}” across Bengaluru too — tap Book Visit or call ${esc(DATA.brand.phoneDisplay)}.</span>`;
    }

    pills?.addEventListener("click", (e) => {
      const btn = e.target.closest(".zone-pill");
      if (!btn) return;
      activeZone = btn.dataset.zone;
      pills.querySelectorAll(".zone-pill").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      render();
    });
    search?.addEventListener("input", render);

    nearestBtn?.addEventListener("click", () => {
      if (!nearestStatus) return;
      if (!navigator.geolocation) {
        nearestStatus.hidden = false;
        nearestStatus.innerHTML = `<span>Location isn't supported in this browser — search or tap your Bengaluru area below.</span>`;
        return;
      }
      const orig = nearestBtn.textContent;
      nearestBtn.disabled = true;
      nearestBtn.textContent = "Finding nearest…";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          nearestBtn.disabled = false;
          nearestBtn.textContent = orig;
          const hubs = DATA.hubCoords || [];
          let best = hubs[0];
          let bestDist = Infinity;
          hubs.forEach((h) => {
            const d = haversineKm(pos.coords.latitude, pos.coords.longitude, h.lat, h.lng);
            if (d < bestDist) { bestDist = d; best = h; }
          });
          if (!best) return;
          nearestHub = best.name;
          activeZone = best.zone;
          pills?.querySelectorAll(".zone-pill").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.zone === activeZone)));
          if (search) search.value = "";
          render();
          const distText = bestDist <= 30 ? ` (~${bestDist.toFixed(1)} km away)` : " (nearest Bengaluru hub)";
          nearestStatus.hidden = false;
          nearestStatus.innerHTML = `<span><strong>Nearest to you:</strong> ${esc(best.name)} · ${esc(best.zone)} Bengaluru${esc(distText)} — same-day doorstep repair available.</span><button type="button" class="btn btn--primary btn--sm" data-book-trigger data-locality="${esc(best.name)}">Book in ${esc(best.name)}</button>`;
        },
        () => {
          nearestBtn.disabled = false;
          nearestBtn.textContent = orig;
          nearestStatus.hidden = false;
          nearestStatus.innerHTML = `<span>Location permission skipped — search your area below or call <a href="tel:${esc(DATA.brand.phoneRaw)}" style="text-decoration:underline;font-weight:700;">${esc(DATA.brand.phoneDisplay)}</a>.</span>`;
        },
        { enableHighAccuracy: false, timeout: 7000 }
      );
    });

    render();
  }

  /* 5. Booking Drawer (Dropdown Appliance, No Slot Field) */
  function matchApplianceOption(selectEl, raw) {
    if (!selectEl || !raw) return;
    const q = String(raw).toLowerCase();
    const opts = [...selectEl.options];
    const exact = opts.find((o) => o.value.toLowerCase() === q || o.text.toLowerCase() === q);
    if (exact) { selectEl.value = exact.value; return; }
    const rules = [
      ["wash", "Washing Machine"],
      ["fridge", "Refrigerator"],
      ["refrigerator", "Refrigerator"],
      ["air conditioner", "Air Conditioner (AC)"],
      ["ac", "Air Conditioner (AC)"],
      ["microwave", "Microwave Oven"],
      ["tv", "TV (LED / Smart TV)"],
      ["amc", "AMC Maintenance Plan"],
      ["new ", "New Appliance Enquiry"]
    ];
    for (const [needle, val] of rules) {
      if (q.includes(needle)) {
        const hit = opts.find((o) => o.value === val);
        if (hit) { selectEl.value = hit.value; return; }
      }
    }
    selectEl.value = "Other Home Appliance";
  }

  function initBookingDrawer() {
    const backdrop = document.getElementById("drawer-backdrop");
    const drawer = document.getElementById("booking-drawer");
    const drawerBody = drawer?.querySelector(".drawer-body");
    const closeBtn = document.getElementById("drawer-close");
    const form = document.getElementById("booking-form");
    const summary = document.getElementById("booking-summary");
    const waLink = document.getElementById("wa-dispatch-link");
    if (!drawer || !backdrop || !form) return;

    function openDrawer(prefill = {}) {
      const appSel = document.getElementById("book-appliance");
      if (prefill.appliance) matchApplianceOption(appSel, prefill.appliance);
      if (prefill.locality) document.getElementById("book-locality").value = prefill.locality;
      if (prefill.issue) document.getElementById("book-issue").value = prefill.issue;
      form.hidden = false;
      if (summary) summary.hidden = true;
      backdrop.classList.add("is-open");
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (drawerBody) drawerBody.scrollTop = 0;
      setTimeout(() => document.getElementById("book-name")?.focus(), 220);
    }
    function closeDrawer() {
      backdrop.classList.remove("is-open");
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-book-trigger]");
      if (!t) return;
      e.preventDefault();
      openDrawer({ appliance: t.dataset.appliance || "", locality: t.dataset.locality || "", issue: t.dataset.issue || "" });
    });
    closeBtn?.addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && drawer.classList.contains("is-open")) closeDrawer(); });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("drawer-form-error");
      const btn = document.getElementById("drawer-submit-btn");
      if (errBox) errBox.hidden = true;

      const payload = {
        appliance: document.getElementById("book-appliance").value.trim(),
        locality: document.getElementById("book-locality").value.trim(),
        issue: document.getElementById("book-issue").value.trim(),
        name: document.getElementById("book-name").value.trim(),
        phone: document.getElementById("book-phone").value.trim(),
        preferred_slot: "Confirm on call",
        honeypot: document.getElementById("book-website")?.value || "",
        source: "drawer-form"
      };

      const origText = btn?.textContent || "Submit Service Request";
      if (btn) { btn.disabled = true; btn.textContent = "Saving..."; }
      try {
        const saved = window.WWS_DB
          ? await window.WWS_DB.createLead(payload)
          : { ticket_id: "WWS-REQ" };

        const msg = [
          `Hi ${DATA.brand.name} (${saved.ticket_id}), I submitted a ₹299 doorstep visit request:`,
          `• Appliance: ${payload.appliance}`,
          `• Issue: ${payload.issue || "Inspection requested"}`,
          `• Locality: ${payload.locality}`,
          `• Name: ${payload.name}`,
          `• Phone: ${payload.phone}`
        ].join("\n");
        if (waLink) waLink.href = `https://wa.me/${DATA.brand.whatsappNumber}?text=${encodeURIComponent(msg)}`;
        const tidEl = document.getElementById("drawer-ticket-id");
        if (tidEl) tidEl.textContent = saved.ticket_id;
        const summaryText = document.getElementById("booking-summary-text");
        if (summaryText) {
          summaryText.innerHTML = `Your details are saved for <strong>${esc(payload.appliance)}</strong> in <strong>${esc(payload.locality)}</strong>. Our team will call right back — or call <a href="tel:${esc(DATA.brand.phoneRaw)}" style="text-decoration:underline;font-weight:600;">${esc(DATA.brand.phoneDisplay)}</a>.`;
        }
        form.reset();
        form.hidden = true;
        if (summary) summary.hidden = false;
        if (drawerBody) drawerBody.scrollTop = 0;
      } catch (err) {
        if (errBox) {
          errBox.textContent = err.message || "Could not submit right now. Please try again or call us.";
          errBox.hidden = false;
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = origText; }
      }
    });
  }

  /* 5b. Inline Direct Service Request Form */
  function initInlineBookingForm() {
    const form = document.getElementById("inline-booking-form");
    const success = document.getElementById("inline-form-success");
    const errBox = document.getElementById("inline-form-error");
    const btn = document.getElementById("inline-submit-btn");
    const resetBtn = document.getElementById("in-reset-btn");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (errBox) errBox.hidden = true;
      const payload = {
        name: document.getElementById("in-name").value.trim(),
        phone: document.getElementById("in-phone").value.trim(),
        email: document.getElementById("in-email").value.trim(),
        appliance: document.getElementById("in-appliance").value.trim(),
        locality: document.getElementById("in-locality").value.trim(),
        preferred_slot: document.getElementById("in-slot").value,
        issue: document.getElementById("in-issue").value.trim(),
        honeypot: document.getElementById("in-website")?.value || "",
        source: "inline-form"
      };
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Submitting...";
      try {
        const saved = window.WWS_DB
          ? await window.WWS_DB.createLead(payload)
          : { ticket_id: "WWS-REQ" };
        document.getElementById("in-ticket-id").textContent = saved.ticket_id;
        document.getElementById("in-success-text").innerHTML =
          `Thank you, <strong>${esc(payload.name)}</strong>. Your <strong>${esc(payload.appliance)}</strong> request for <strong>${esc(payload.locality)}</strong> is now logged in our system.`;
        const waMsg = `Hi ${DATA.brand.name} (${saved.ticket_id}), I just submitted a request for ${payload.appliance} in ${payload.locality}.`;
        document.getElementById("in-wa-link").href = `https://wa.me/${DATA.brand.whatsappNumber}?text=${encodeURIComponent(waMsg)}`;
        form.reset();
        form.hidden = true;
        if (success) success.hidden = false;
      } catch (err) {
        if (errBox) {
          errBox.textContent = err.message || "Could not submit. Please check your details and try again.";
          errBox.hidden = false;
        }
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });

    resetBtn?.addEventListener("click", () => {
      if (success) success.hidden = true;
      form.hidden = false;
      document.getElementById("in-name")?.focus();
    });
  }

  /* 6. Mobile Nav & Accessible Header Dropdowns */
  function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const panel = document.getElementById("mobile-nav");
    const closeBtn = document.getElementById("mobile-nav-close");
    if (toggle && panel) {
      const close = () => { panel.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; };
      toggle.addEventListener("click", () => { panel.classList.add("is-open"); toggle.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden"; });
      closeBtn?.addEventListener("click", close);
      panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
    }

    const drops = [...document.querySelectorAll(".nav-drop")];
    if (drops.length) {
      const closeDrops = (except = null) => {
        drops.forEach((d) => {
          if (d !== except) {
            d.classList.remove("is-open");
            d.querySelector(".nav-drop-btn")?.setAttribute("aria-expanded", "false");
          }
        });
      };
      drops.forEach((d) => {
        const btn = d.querySelector(".nav-drop-btn");
        btn?.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = !d.classList.contains("is-open");
          closeDrops(d);
          d.classList.toggle("is-open", willOpen);
          btn.setAttribute("aria-expanded", String(willOpen));
        });
      });
      document.addEventListener("click", (e) => {
        if (e.target.closest(".nav-drop-panel") && !e.target.closest("a")) return;
        closeDrops();
      });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrops(); });
    }
  }

  /* 7. Counters */
  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "1";
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const decimals = Number(el.dataset.decimals || 0);
    if (prefersReduced || isNaN(target)) {
      el.textContent = decimals ? target.toFixed(decimals) + suffix : target.toLocaleString("en-IN") + suffix;
      return;
    }
    const duration = 1150;
    const start = performance.now();
    (function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const val = target * (1 - Math.pow(1 - t, 3));
      el.textContent = decimals ? val.toFixed(decimals) + suffix : Math.round(val).toLocaleString("en-IN") + suffix;
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }

  /* 8. Bulletproof Reveal Engine (IO + Viewport Safety Sweep!) */
  let revealNodes = [];
  function revealElement(el) {
    if (el.classList.contains("is-in")) return;
    el.classList.add("is-in");
    if (el.classList.contains("metric-cell")) {
      const num = el.querySelector("[data-count]");
      if (num) animateCounter(num);
    }
  }

  function sweepReveals() {
    const vh = window.innerHeight || 800;
    for (let i = 0; i < revealNodes.length; i++) {
      const el = revealNodes[i];
      if (el.classList.contains("is-in")) continue;
      const r = el.getBoundingClientRect();
      // Reveal if anywhere near viewport OR already scrolled past!
      if (r.top <= vh * 1.06) revealElement(el);
    }
  }

  function initObserver() {
    revealNodes = [...document.querySelectorAll("[data-reveal], .service-media, .metric-cell")];
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealNodes.forEach(revealElement);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            revealElement(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px 90px 0px", threshold: 0 }
    );
    revealNodes.forEach((el) => io.observe(el));
    sweepReveals();
    window.addEventListener("load", sweepReveals, { once: true });
    window.addEventListener("hashchange", () => setTimeout(sweepReveals, 80));
  }

  /* 9. Single Passive Scroll + rAF Choreography Loop */
  function initScrollChoreography() {
    const header = document.getElementById("site-header");
    const hero = document.getElementById("hero");
    const ribbon = document.getElementById("brand-ribbon-track");
    const parallaxImgs = document.querySelectorAll("[data-parallax-media]");
    const scrollPlates = [...document.querySelectorAll("[data-scroll-plate]")];
    const driftEls = document.querySelectorAll("[data-drift]");
    const jumpLinks = [...document.querySelectorAll(".service-jump[href^='#']")];
    const jumpTargets = jumpLinks
      .map((a) => ({ a, el: document.querySelector(a.getAttribute("href")) }))
      .filter((x) => x.el);
    const blueprintStage = document.getElementById("blueprint-stage");
    let blueprintDrawnOnce = false;
    const processSection = document.getElementById("process");
    const processSteps = [...document.querySelectorAll(".process-step")];
    const dialFill = document.getElementById("dial-fill");
    const dialStep = document.getElementById("dial-step");
    const dialLabel = document.getElementById("dial-summary-label");
    const dialTitle = document.getElementById("dial-summary-title");
    const dialNote = document.getElementById("dial-summary-note");
    const navAnchors = [...document.querySelectorAll(".nav-links a[href^='#']")];
    const navTargets = navAnchors
      .map((a) => ({ a, el: document.querySelector(a.getAttribute("href")) }))
      .filter((x) => x.el);
    const DIAL_C = 326.73;

    let ticking = false;
    function updateFrame() {
      ticking = false;
      const sy = window.scrollY || window.pageYOffset;
      const vh = window.innerHeight || 800;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      root.style.setProperty("--scroll-p", Math.min(1, Math.max(0, sy / maxScroll)).toFixed(4));
      header?.classList.toggle("is-scrolled", sy > 36);

      // Guaranteed reveal safety sweep on every scroll frame
      sweepReveals();

      // Active navigation highlight
      let current = null;
      const marker = sy + vh * 0.34;
      for (const item of navTargets) {
        if (item.el.offsetTop <= marker) current = item;
      }
      navTargets.forEach((item) => {
        const active = item === current;
        item.a.classList.toggle("is-current", active);
        if (active) item.a.setAttribute("aria-current", "location");
        else item.a.removeAttribute("aria-current");
      });

      if (prefersReduced) return;

      // Keep hero background image static on scroll (no scroll parallax)
      if (hero) {
        hero.style.setProperty("--hero-y", "0px");
      }

      // Brand ribbon glide
      if (ribbon) {
        const rRect = ribbon.parentElement.getBoundingClientRect();
        if (rRect.bottom > -200 && rRect.top < vh + 200) {
          const rp = (vh - rRect.top) / (vh + rRect.height);
          ribbon.style.setProperty("--ribbon-x", `${(-2 - rp * 20).toFixed(2)}%`);
        }
      }

      // Scroll-linked plate progress bar & active jump pill (images stay static — no parallax!)
      if (window.innerWidth > 720) {
        scrollPlates.forEach((plate) => {
          const r = plate.getBoundingClientRect();
          const prog = Math.min(1, Math.max(0, (vh * 0.92 - r.top) / (vh * 0.72 + r.height * 0.55)));
          plate.style.setProperty("--plate-p", prog.toFixed(3));
          plate.style.setProperty("--plate-scale", "1");
          plate.style.setProperty("--plate-y", "0px");
        });

        let activeJump = null;
        for (const j of jumpTargets) {
          const jr = j.el.getBoundingClientRect();
          if (jr.top <= vh * 0.45 && jr.bottom >= vh * 0.15) activeJump = j;
        }
        jumpTargets.forEach((j) => j.a.classList.toggle("is-current", j === activeJump));
      }

      // Ghost numeral horizontal scroll drift (dramatic & crisp!)
      driftEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const p = (rect.top - vh * 0.5) / vh;
        el.style.setProperty("--drift-x", `${(p * 48).toFixed(1)}px`);
      });

      // Re-draw SVG diagnostic blueprint linework right as user scrolls onto it
      if (blueprintStage && !blueprintDrawnOnce) {
        const br = blueprintStage.getBoundingClientRect();
        if (br.top <= vh * 0.85) {
          blueprintDrawnOnce = true;
          blueprintStage.classList.remove("is-drawn");
          requestAnimationFrame(() => requestAnimationFrame(() => blueprintStage.classList.add("is-drawn")));
        }
      }

      // Sticky Process Storyteller Dial
      if (processSection && processSteps.length && window.innerWidth > 1024) {
        const pRect = processSection.getBoundingClientRect();
        const totalTrack = Math.max(1, pRect.height - vh * 0.42);
        const clampedP = Math.min(1, Math.max(0, (vh * 0.36 - pRect.top) / totalTrack));
        if (dialFill) dialFill.style.strokeDashoffset = (DIAL_C * (1 - clampedP)).toFixed(2);

        let activeIdx = 0;
        let bestDist = Infinity;
        const focusY = vh * 0.45;
        processSteps.forEach((step, idx) => {
          const r = step.getBoundingClientRect();
          const d = Math.abs(r.top + r.height * 0.45 - focusY);
          if (d < bestDist) { bestDist = d; activeIdx = idx; }
        });
        processSteps.forEach((step, idx) => step.classList.toggle("is-active", idx === activeIdx));
        const stage = DATA.processStages[activeIdx];
        if (stage) {
          if (dialStep) dialStep.textContent = stage.index;
          if (dialLabel) dialLabel.textContent = stage.tag;
          if (dialTitle) dialTitle.textContent = stage.title;
          if (dialNote) dialNote.textContent = stage.meta;
        }
      }
    }

    function requestTick() {
      if (!ticking) { ticking = true; requestAnimationFrame(updateFrame); }
    }
    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick, { passive: true });
    updateFrame();
  }

  /* 10. 3-Act Intro Controller (00→100 Calibration Counter + Clean Cleanup + Replay) */
  function initIntro() {
    const pctEl = document.getElementById("intro-pct");
    const replayBtn = document.getElementById("intro-replay");
    const curtain = document.getElementById("intro-curtain");
    let cleanupTimer = null;

    function runMeter() {
      if (!pctEl || prefersReduced) return;
      const start = performance.now();
      const duration = 640;
      (function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        pctEl.textContent = String(Math.round(eased * 100)).padStart(2, "0");
        if (t < 1) requestAnimationFrame(tick);
      })(start);
    }

    function scheduleCleanup() {
      clearTimeout(cleanupTimer);
      cleanupTimer = setTimeout(() => {
        // Detach heavy intro animations cleanly once finished to free GPU layers
        if (curtain) curtain.style.display = "none";
        sweepReveals();
      }, 1700);
    }

    if (root.classList.contains("js-intro")) {
      runMeter();
      scheduleCleanup();
    }

    replayBtn?.addEventListener("click", () => {
      if (prefersReduced) return;
      window.scrollTo({ top: 0, behavior: "instant" });
      if (curtain) curtain.style.display = "";
      root.classList.remove("js-intro");
      // Force single layout reflow to restart CSS keyframe choreography cleanly
      void document.body.offsetWidth;
      // Re-trigger hero intro element animations
      const heroRestart = document.querySelectorAll(".site-header, .intro-beam, .hero-photo-wrap, .hero-photo, .hero-light-sweep, .hero-status, .hero-title .line-inner, .hero-lead, .hero-actions, .hero-micro-strip, .telemetry-card, .telemetry-rule span, .scroll-cue");
      heroRestart.forEach((el) => {
        el.style.animation = "none";
        void el.offsetWidth;
        el.style.animation = "";
      });
      root.classList.add("js-intro");
      runMeter();
      scheduleCleanup();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderBrandRibbon();
    renderStandards();
    renderProcessSteps();
    renderPillars();
    renderFaqs();
    initServiceTabs();
    initBlueprints();
    initTools();
    initCoverage();
    initBookingDrawer();
    initMobileNav();
    initObserver();
    initScrollChoreography();
    initIntro();
  });
})();
