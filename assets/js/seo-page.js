/* ==========================================================================
   Worldwide Services — Lightweight Progressive Enhancement for SSR SEO Pages
   Zero SEO dependence on JS. Powers mobile nav, FAQ accordion, booking drawer,
   and /contact-us/ inline enquiry form wired directly to existing /api/leads.
   ========================================================================== */
(function () {
  "use strict";

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );

  /* Mobile Nav */
  const toggle = document.getElementById("nav-toggle");
  const panel = document.getElementById("mobile-nav");
  const closeNav = document.getElementById("mobile-nav-close");
  if (toggle && panel) {
    const close = () => {
      panel.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };
    toggle.addEventListener("click", () => {
      panel.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    });
    closeNav?.addEventListener("click", close);
    panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  }

  /* Accessible Desktop Header Dropdowns */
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

  /* FAQ Accordion */
  document.querySelectorAll(".faq-list").forEach((list) => {
    list.addEventListener("click", (e) => {
      const btn = e.target.closest(".faq-trigger");
      if (!btn) return;
      const item = btn.closest(".faq-item");
      const open = item.classList.contains("is-open");
      list.querySelectorAll(".faq-item.is-open").forEach((el) => {
        el.classList.remove("is-open");
        el.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* Booking Drawer */
  const backdrop = document.getElementById("drawer-backdrop");
  const drawer = document.getElementById("booking-drawer");
  const drawerClose = document.getElementById("drawer-close");
  const form = document.getElementById("booking-form");
  const summary = document.getElementById("booking-summary");
  const waLink = document.getElementById("wa-dispatch-link");

  if (drawer && backdrop && form) {
    const openDrawer = (prefill = {}) => {
      const appSel = document.getElementById("book-appliance");
      if (prefill.appliance && appSel) appSel.value = prefill.appliance;
      if (prefill.locality) document.getElementById("book-locality").value = prefill.locality;
      if (prefill.issue) document.getElementById("book-issue").value = prefill.issue;
      form.hidden = false;
      if (summary) summary.hidden = true;
      backdrop.classList.add("is-open");
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };
    const closeDrawer = () => {
      backdrop.classList.remove("is-open");
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-book-trigger]");
      if (!t) return;
      e.preventDefault();
      openDrawer({
        appliance: t.dataset.appliance || "",
        locality: t.dataset.locality || "",
        issue: t.dataset.issue || ""
      });
    });
    drawerClose?.addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) closeDrawer();
    });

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
        source: "seo-page-drawer"
      };
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Saving...";
      try {
        const saved = window.WWS_DB ? await window.WWS_DB.createLead(payload) : { ticket_id: "WWS-REQ" };
        const msg = [
          `Hi Worldwide Services (${saved.ticket_id}), I submitted a ₹299 doorstep enquiry:`,
          `• Appliance: ${payload.appliance}`,
          `• Issue: ${payload.issue || "Inspection requested"}`,
          `• Locality: ${payload.locality}`,
          `• Name: ${payload.name}`,
          `• Phone: ${payload.phone}`
        ].join("\n");
        if (waLink) waLink.href = `https://wa.me/918150027079?text=${encodeURIComponent(msg)}`;
        document.getElementById("drawer-ticket-id").textContent = saved.ticket_id;
        document.getElementById("booking-summary-text").innerHTML =
          `Saved for <strong>${esc(payload.appliance)}</strong> in <strong>${esc(payload.locality)}</strong>. Our team will call back soon.`;
        form.reset();
        form.hidden = true;
        if (summary) summary.hidden = false;
      } catch (err) {
        if (errBox) {
          errBox.textContent = err.message || "Could not submit right now. Please call +91 81500 27079.";
          errBox.hidden = false;
        }
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });
  }

  /* Inline /contact-us/ Enquiry Form */
  const cForm = document.getElementById("contact-inline-form");
  if (cForm) {
    cForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("c-error");
      const okBox = document.getElementById("c-success");
      const btn = document.getElementById("c-submit");
      if (errBox) errBox.hidden = true;
      if (okBox) okBox.hidden = true;
      const payload = {
        name: document.getElementById("c-name").value.trim(),
        phone: document.getElementById("c-phone").value.trim(),
        appliance: document.getElementById("c-appliance").value.trim(),
        locality: document.getElementById("c-locality").value.trim(),
        issue: document.getElementById("c-issue").value.trim(),
        preferred_slot: "Confirm on call",
        honeypot: document.getElementById("c-website")?.value || "",
        source: "contact-page"
      };
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Submitting...";
      try {
        const saved = window.WWS_DB ? await window.WWS_DB.createLead(payload) : { ticket_id: "WWS-REQ" };
        if (okBox) {
          okBox.innerHTML = `<strong>✓ Enquiry received (${esc(saved.ticket_id)}).</strong> Our Bengaluru desk will reach out shortly.`;
          okBox.hidden = false;
        }
        cForm.reset();
      } catch (err) {
        if (errBox) {
          errBox.textContent = err.message || "Could not submit. Please call +91 81500 27079.";
          errBox.hidden = false;
        }
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });
  }
})();
