/* ==========================================================================
   Worldwide Services — SSR HTML Template Engine (Zero Dependencies)
   Preserves exact brand design, Orbital W SVG, colors, typography, booking
   drawer, phone/WhatsApp CTAs, and responsive layout across all 145+ routes.
   Enforces:
     - Exact 3x lowercase `worldwideservicess` inside <main data-seo-body>
       (P1 intro, middle content paragraph, final paragraph before CTA)
     - P1 homepage link, P3 other/parent service links, middle brand &
       locality links, final-P single contextual next-page link before CTA
     - Honest LocalBusiness/Service/Article/BreadcrumbList JSON-LD
   ========================================================================== */
"use strict";

const { SITE_ORIGIN, BRAND_KEYWORD, BUSINESS, waUrl } = require("./constants");
const { SERVICES } = require("./services");
const { BRAND_INVENTORY, getPublishedBrandsByService } = require("./brands");
const { ZONE_LOCALITIES, LOCALITY_INVENTORY, CORE_HUBS, getPublishedLocalitiesByService, makeServiceLocalityPath } = require("./locations");
const { BLOG_POSTS } = require("./blog");

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

function logoSvg(maskId, darkGround = true) {
  const stroke = darkGround ? "#f0ece4" : "currentColor";
  const fill = darkGround ? "#faf8f4" : "currentColor";
  return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
  <defs>
    <mask id="${maskId}">
      <rect width="64" height="64" fill="#fff" />
      <path d="M9.5 42.8 Q30.5 27 51 33.4" stroke="#000" stroke-width="7.2" stroke-linecap="round" fill="none" />
    </mask>
  </defs>
  <rect x="2.5" y="2.5" width="59" height="59" rx="15" stroke="${stroke}" stroke-width="2.6" opacity="0.28" />
  <path mask="url(#${maskId})" fill="${fill}" d="M10.5 19.5 H16.8 L20.9 37.8 L26.9 23.2 H32.1 L38.1 37.8 L42.2 19.5 H48.5 L41.4 46 H35.3 L29.5 32.1 L23.7 46 H17.6 Z" />
  <path d="M10.8 42 Q30.5 27 49.4 33" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round" fill="none" />
  <circle cx="49.5" cy="42.6" r="4.3" fill="#d95829" />
</svg>`;
}

function renderHeader(activePath = "", isHome = false) {
  const chev = `<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>`;

  const brandCols = SERVICES.map((s) => {
    const items = getPublishedBrandsByService(s.id);
    return `<div class="mega-col">
      <div class="mega-col-head"><a href="${s.path}">${esc(s.shortName)} (${items.length})</a></div>
      <div class="mega-col-links">
        ${items.map((b) => `<a href="${b.path}"${activePath === b.path ? ' class="is-current" aria-current="page"' : ""}>${esc(b.brandName)}</a>`).join("\n        ")}
      </div>
    </div>`;
  }).join("\n    ");

  const areaCols = SERVICES.map((s) => {
    const items = getPublishedLocalitiesByService(s.id);
    return `<div class="mega-col">
      <div class="mega-col-head"><a href="${s.path}">${esc(s.shortName)} (${items.length})</a></div>
      <div class="mega-col-links">
        ${items.map((l) => `<a href="${l.path}"${activePath === l.path ? ' class="is-current" aria-current="page"' : ""}>${esc(l.localityName)}</a>`).join("\n        ")}
      </div>
    </div>`;
  }).join("\n    ");

  const mobileBrandGroups = SERVICES.map((s) => {
    const items = getPublishedBrandsByService(s.id);
    return `<details class="mobile-subdrop">
        <summary>${esc(s.shortName)} (${items.length})</summary>
        <div class="mobile-drop-links">
          ${items.map((b) => `<a href="${b.path}">${esc(b.brandName)}</a>`).join("\n          ")}
        </div>
      </details>`;
  }).join("\n      ");

  const mobileAreaGroups = SERVICES.map((s) => {
    const items = getPublishedLocalitiesByService(s.id);
    return `<details class="mobile-subdrop">
        <summary>${esc(s.shortName)} (${items.length})</summary>
        <div class="mobile-drop-links">
          ${items.map((l) => `<a href="${l.path}">${esc(l.localityName)}</a>`).join("\n          ")}
        </div>
      </details>`;
  }).join("\n      ");

  const headerCls = isHome ? "site-header" : "site-header is-scrolled seo-header";
  const homeHref = isHome ? "#hero" : "/";
  const logoBlock = isHome
    ? `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <mask id="wws-m-head">
              <rect width="64" height="64" fill="#fff" />
              <path d="M9.5 42.8 Q30.5 27 51 33.4" stroke="#000" stroke-width="7.2" stroke-linecap="round" fill="none" />
            </mask>
          </defs>
          <rect x="2.5" y="2.5" width="59" height="59" rx="15" stroke="currentColor" stroke-width="2.6" opacity="0.22" class="logo-stroke" />
          <path mask="url(#wws-m-head)" fill="currentColor" d="M10.5 19.5 H16.8 L20.9 37.8 L26.9 23.2 H32.1 L38.1 37.8 L42.2 19.5 H48.5 L41.4 46 H35.3 L29.5 32.1 L23.7 46 H17.6 Z" />
          <path d="M10.8 42 Q30.5 27 49.4 33" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" fill="none" class="logo-stroke" />
          <circle cx="49.5" cy="42.6" r="4.3" fill="#d95829" class="logo-dot" />
        </svg>`
    : logoSvg("wws-m-seo-head", false);

  return `<header class="${headerCls}" id="site-header">
  <div class="header-inner">
    <a href="${homeHref}" class="brand-mark" aria-label="${esc(BUSINESS.name)} Home">
      ${logoBlock}
      <span>${esc(BUSINESS.name)}</span>
    </a>
    <nav class="nav-links" aria-label="Primary navigation">
      <div class="nav-drop">
        <button type="button" class="nav-drop-btn" aria-haspopup="true" aria-expanded="false">Services ${chev}</button>
        <div class="nav-drop-panel">
          ${SERVICES.map((s) => `<a href="${s.path}"${activePath === s.path ? ' class="is-current" aria-current="page"' : ""}>${esc(s.name)}</a>`).join("\n          ")}
          <a href="/" class="nav-drop-all">Homepage Overview →</a>
        </div>
      </div>
      <div class="nav-drop nav-drop--mega">
        <button type="button" class="nav-drop-btn" aria-haspopup="true" aria-expanded="false">Brands ${chev}</button>
        <div class="nav-drop-panel nav-drop-panel--mega">
          <div class="mega-top">
            <span>All 50 Verified Brand + Service Pages</span>
            <a href="/brands/">Open Brands Directory →</a>
          </div>
          <div class="mega-grid">
            ${brandCols}
          </div>
        </div>
      </div>
      <div class="nav-drop nav-drop--mega">
        <button type="button" class="nav-drop-btn" aria-haspopup="true" aria-expanded="false">Areas ${chev}</button>
        <div class="nav-drop-panel nav-drop-panel--mega">
          <div class="mega-top">
            <span>All 75 Service + Locality Pages (15 Core Hubs × 5 Appliances)</span>
            <a href="/locations/">All 175+ Bengaluru Areas →</a>
          </div>
          <div class="mega-grid">
            ${areaCols}
          </div>
        </div>
      </div>
      <div class="nav-drop">
        <button type="button" class="nav-drop-btn" aria-haspopup="true" aria-expanded="false">Guides ${chev}</button>
        <div class="nav-drop-panel nav-drop-panel--guides">
          ${BLOG_POSTS.map((p) => `<a href="${p.path}"${activePath === p.path ? ' class="is-current" aria-current="page"' : ""}>${esc(p.h1)}</a>`).join("\n          ")}
          <a href="/blog/" class="nav-drop-all">All Repair Guides Hub →</a>
        </div>
      </div>
      <a href="/about-us/"${activePath === "/about-us/" ? ' class="is-current" aria-current="page"' : ""}>About</a>
      <a href="/contact-us/"${activePath === "/contact-us/" ? ' class="is-current" aria-current="page"' : ""}>Contact</a>
    </nav>
    <div class="header-actions">
      <a href="tel:${BUSINESS.phoneHref}" class="header-phone">${esc(BUSINESS.phoneDisplay)}</a>
      <button type="button" class="btn btn--primary btn--sm" data-book-trigger>Book ₹${BUSINESS.inspectionFee} Visit</button>
      <button type="button" class="nav-toggle" id="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      </button>
    </div>
  </div>
</header>
<div class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation">
  <div class="mobile-nav-head">
    <span class="brand-mark">${esc(BUSINESS.name)}</span>
    <button type="button" class="drawer-close" id="mobile-nav-close" aria-label="Close menu" style="border-color:rgba(255,255,255,0.28);color:#fff;">×</button>
  </div>
  <nav class="mobile-nav-links">
    <a href="/">Home</a>
    <details class="mobile-drop" open>
      <summary>Services (5)</summary>
      <div class="mobile-drop-links">
        ${SERVICES.map((s) => `<a href="${s.path}">${esc(s.shortName)}</a>`).join("\n        ")}
      </div>
    </details>
    <details class="mobile-drop">
      <summary>Brands (50)</summary>
      <div class="mobile-subdrop-wrap">
        ${mobileBrandGroups}
        <a href="/brands/" class="mobile-drop-all" style="display:inline-block;padding:0.45rem 0;">Open Brands Directory →</a>
      </div>
    </details>
    <details class="mobile-drop">
      <summary>Bengaluru Areas (75)</summary>
      <div class="mobile-subdrop-wrap">
        ${mobileAreaGroups}
        <a href="/locations/" class="mobile-drop-all" style="display:inline-block;padding:0.45rem 0;">All 175+ Bengaluru Areas →</a>
      </div>
    </details>
    <details class="mobile-drop">
      <summary>Repair Guides (10)</summary>
      <div class="mobile-drop-links mobile-drop-links--single">
        ${BLOG_POSTS.map((p) => `<a href="${p.path}">${esc(p.h1)}</a>`).join("\n        ")}
        <a href="/blog/" class="mobile-drop-all">All Guides Hub →</a>
      </div>
    </details>
    <a href="/about-us/">About Us</a>
    <a href="/contact-us/">Contact Us</a>
  </nav>
  <div style="display:grid;gap:0.7rem;">
    <a href="tel:${BUSINESS.phoneHref}" class="btn btn--ghost-light">Call ${esc(BUSINESS.phoneDisplay)}</a>
    <button type="button" class="btn btn--primary" data-book-trigger>Book ₹${BUSINESS.inspectionFee} Doorstep Visit</button>
  </div>
</div>`;
}

function renderFooter() {
  return `<footer class="cta-band seo-footer">
  <div class="container">
    <div class="footer-grid" style="margin-top:0;padding-top:0;border-top:0;">
      <div class="footer-col">
        <a href="/" class="brand-mark" style="color:#faf8f4;">
          ${logoSvg("wws-m-seo-foot", true)}
          <span>${esc(BUSINESS.name)}</span>
        </a>
        <p class="footer-meta">
          Independent doorstep repair for washing machines, refrigerators, ACs, microwaves, and LED/Smart TVs across Bengaluru. Flat ₹${BUSINESS.inspectionFee} diagnosis adjusted toward labour and ${BUSINESS.warrantyMonths}-month written warranty on repairs and supplied parts.
        </p>
      </div>
      <div class="footer-col">
        <h4>Appliance Services</h4>
        <ul>
          ${SERVICES.map((s) => `<li><a href="${s.path}">${esc(s.name)}</a></li>`).join("\n          ")}
        </ul>
      </div>
      <div class="footer-col">
        <h4>Explore</h4>
        <ul>
          <li><a href="/brands/">Brands Directory</a></li>
          <li><a href="/locations/">Bengaluru Service Areas</a></li>
          <li><a href="/blog/">Repair Guides &amp; Blog</a></li>
          <li><a href="/about-us/">About Us</a></li>
          <li><a href="/contact-us/">Contact Us</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Direct Desk</h4>
        <ul>
          <li><a href="tel:${BUSINESS.phoneHref}">${esc(BUSINESS.phoneDisplay)}</a></li>
          <li><a href="${waUrl("Hi Worldwide Services, I need an appliance technician in Bengaluru.")}" target="_blank" rel="noopener">WhatsApp Support</a></li>
          <li><a href="mailto:${BUSINESS.email}">${esc(BUSINESS.email)}</a></li>
          <li style="color:var(--dark-muted);">${esc(BUSINESS.hoursDisplay)}</li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2027 ${esc(BUSINESS.name)} · ${esc(BUSINESS.city)}, ${esc(BUSINESS.state)}</span>
      <span style="display:inline-flex;flex-wrap:wrap;gap:1.1rem;align-items:center;">
        <span>Flat ₹${BUSINESS.inspectionFee} inspection · ${BUSINESS.warrantyMonths}-month warranty</span>
        <a href="/admin" style="text-decoration:underline;text-underline-offset:3px;opacity:0.78;">Staff Dashboard</a>
      </span>
    </div>
  </div>
</footer>
<div class="mobile-dock" aria-label="Quick contact actions">
  <a href="tel:${BUSINESS.phoneHref}" class="btn btn--ghost-light btn--sm">Call Now</a>
  <button type="button" class="btn btn--primary btn--sm" data-book-trigger>Book ₹${BUSINESS.inspectionFee} Visit</button>
</div>
${renderBookingDrawer()}`;
}

function renderBookingDrawer() {
  return `<div class="drawer-backdrop" id="drawer-backdrop"></div>
<aside class="drawer" id="booking-drawer" aria-hidden="true" aria-labelledby="drawer-title">
  <div class="drawer-head">
    <h3 id="drawer-title">Book Doorstep Visit</h3>
    <button type="button" class="drawer-close" id="drawer-close" aria-label="Close booking form">×</button>
  </div>
  <div class="drawer-body">
    <div class="drawer-promise">
      Flat ₹${BUSINESS.inspectionFee} inspection across Bengaluru — adjusted toward labour if you proceed. Repair price depends on what needs to be repaired.
    </div>
    <form id="booking-form" style="display:grid;gap:0.9rem;">
      <div style="position:absolute;left:-9999px;" aria-hidden="true">
        <label for="book-website">Website</label>
        <input id="book-website" name="website" type="text" tabindex="-1" autocomplete="off" />
      </div>
      <div class="field">
        <label for="book-appliance">Appliance *</label>
        <select id="book-appliance" class="select" required>
          <option value="">Select appliance</option>
          <option value="Washing Machine">Washing Machine</option>
          <option value="Refrigerator">Refrigerator</option>
          <option value="Air Conditioner (AC)">Air Conditioner (AC)</option>
          <option value="Microwave Oven">Microwave Oven</option>
          <option value="TV (LED / Smart TV)">TV (LED / Smart TV)</option>
          <option value="AMC Maintenance Plan">AMC Maintenance Plan</option>
          <option value="New Appliance Enquiry">New Appliance Enquiry</option>
          <option value="Other Home Appliance">Other Home Appliance</option>
        </select>
      </div>
      <div class="field">
        <label for="book-issue">Problem / Error Code (optional)</label>
        <input id="book-issue" class="input" type="text" placeholder="e.g. not cooling, drainage issue, no power" />
      </div>
      <div class="field">
        <label for="book-locality">Bengaluru Locality *</label>
        <input id="book-locality" class="input" type="text" placeholder="e.g. Whitefield, Indiranagar, Koramangala, HSR Layout" required />
      </div>
      <div class="field">
        <label for="book-name">Your Name *</label>
        <input id="book-name" class="input" type="text" placeholder="Full name" required />
      </div>
      <div class="field">
        <label for="book-phone">Phone / WhatsApp Number *</label>
        <input id="book-phone" class="input tabular" type="tel" placeholder="+91 81500 27079" required />
      </div>
      <div class="form-error" id="drawer-form-error" hidden></div>
      <button type="submit" class="btn btn--primary" id="drawer-submit-btn" style="width:100%;margin-top:0.25rem;">Submit Service Request</button>
    </form>
    <div class="drawer-summary" id="booking-summary" hidden>
      <div style="font-family:var(--font-display);font-weight:600;font-size:1.05rem;color:var(--teal);">✓ Request Saved · <span id="drawer-ticket-id" class="tabular"></span></div>
      <p id="booking-summary-text" style="margin:0;font-size:0.9rem;color:var(--ink-muted);"></p>
      <a id="wa-dispatch-link" class="btn btn--primary" style="width:100%;" href="#" target="_blank" rel="noopener">Also Send via WhatsApp</a>
      <a href="tel:${BUSINESS.phoneHref}" class="btn btn--outline" style="width:100%;">Call ${esc(BUSINESS.phoneDisplay)} Instead</a>
    </div>
  </div>
</aside>`;
}

function renderBreadcrumbs(items) {
  return `<nav class="seo-breadcrumb" aria-label="Breadcrumb">
  <ol>
    ${items
      .map((item, idx) =>
        idx === items.length - 1
          ? `<li aria-current="page">${esc(item.name)}</li>`
          : `<li><a href="${item.url}">${esc(item.name)}</a></li>`
      )
      .join("")}
  </ol>
</nav>`;
}

function buildGraphJsonLd(page, breadcrumbs, extraNodes = []) {
  const graph = [
    {
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: BUSINESS.name
    },
    {
      "@type": ["Organization", "LocalBusiness"],
      "@id": `${SITE_ORIGIN}/#business`,
      name: BUSINESS.name,
      url: `${SITE_ORIGIN}/`,
      image: BUSINESS.ogImage,
      telephone: BUSINESS.phoneSchema,
      email: BUSINESS.email,
      priceRange: `₹${BUSINESS.inspectionFee} doorstep diagnosis; repair price depends on fault`,
      areaServed: { "@type": "City", name: BUSINESS.city },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: "00:00",
          closes: "23:59"
        }
      ]
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((b, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: b.name,
        item: b.url.startsWith("http") ? b.url : `${SITE_ORIGIN}${b.url}`
      }))
    },
    ...extraNodes
  ];
  return { "@context": "https://schema.org", "@graph": graph };
}

function renderCtaBlock({ heading, sub, appliance = "", locality = "", issue = "", waMessage }) {
  return `<section class="seo-cta-card" aria-label="Book doorstep service">
  <div>
    <span class="eyebrow eyebrow--dark">Price-First Doorstep Service</span>
    <h2>${esc(heading)}</h2>
    <p>${esc(sub)}</p>
  </div>
  <div class="seo-cta-actions">
    <button type="button" class="btn btn--primary" data-book-trigger${appliance ? ` data-appliance="${esc(appliance)}"` : ""}${locality ? ` data-locality="${esc(locality)}"` : ""}${issue ? ` data-issue="${esc(issue)}"` : ""}>Book ₹${BUSINESS.inspectionFee} Visit</button>
    <a href="tel:${BUSINESS.phoneHref}" class="btn btn--ghost-light">Call ${esc(BUSINESS.phoneDisplay)}</a>
    <a href="${waUrl(waMessage)}" target="_blank" rel="noopener" class="btn btn--ghost-light">WhatsApp Desk</a>
  </div>
</section>`;
}

function renderFaqs(faqs) {
  return `<section class="seo-section">
  <h2>Frequently Asked Questions</h2>
  <div class="faq-list">
    ${faqs
      .map(
        (f, i) => `<div class="faq-item${i === 0 ? " is-open" : ""}">
      <button class="faq-trigger" type="button" aria-expanded="${i === 0 ? "true" : "false"}">
        <span>${esc(f.q)}</span>
        <span class="faq-icon" aria-hidden="true"></span>
      </button>
      <div class="faq-answer"><div class="faq-answer-inner"><p>${esc(f.a)}</p></div></div>
    </div>`
      )
      .join("\n    ")}
  </div>
</section>`;
}

function renderFinalParagraph(page, textBeforeLink, textAfterLink = ".") {
  return `<p class="seo-final-p">${textBeforeLink} <a href="${page.nextPage.path}">${esc(page.nextPage.anchor)}</a>${textAfterLink}</p>`;
}

function wrapDocument({ page, breadcrumbs, jsonLd, bodyHtml, robots = "index, follow, max-image-preview:large, max-snippet:-1", statusNote = "" }) {
  const canonical = page.canonical || `${SITE_ORIGIN}${page.path}`;
  const ogImg = page.ogImage || BUSINESS.ogImage;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}" />
  <meta name="robots" content="${esc(robots)}" />
  <meta name="theme-color" content="#101417" />
  <meta name="geo.region" content="${BUSINESS.regionCode}" />
  <meta name="geo.placename" content="${BUSINESS.city}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="manifest" href="/site.webmanifest" />
  <meta property="og:type" content="${page.type === "blog" ? "article" : "website"}" />
  <meta property="og:locale" content="en_IN" />
  <meta property="og:site_name" content="${esc(BUSINESS.name)}" />
  <meta property="og:title" content="${esc(page.title)}" />
  <meta property="og:description" content="${esc(page.description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(page.title)}" />
  <meta name="twitter:description" content="${esc(page.description)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/css/styles.css?v=2" />
  <link rel="stylesheet" href="/assets/css/seo.css?v=2" />
  <script type="application/ld+json">${safeJsonLd(jsonLd)}</script>
</head>
<body class="seo-body">
  <a href="#main" class="skip-link">Skip to main content</a>
  ${renderHeader(page.path)}
  <main id="main" class="seo-main" data-seo-body="true">
    <div class="container">
      ${breadcrumbs ? renderBreadcrumbs(breadcrumbs) : ""}
      ${statusNote}
      ${bodyHtml}
    </div>
  </main>
  ${renderFooter()}
  <script src="/assets/js/db-config.js" defer></script>
  <script src="/assets/js/db.js" defer></script>
  <script src="/assets/js/seo-page.js?v=2" defer></script>
</body>
</html>
`;
}

/* --------------------- 1. MAIN SERVICE PAGE --------------------- */
function renderServicePage(page) {
  const s = page.data;
  const others = SERVICES.filter((x) => x.id !== s.id);
  const brands = getPublishedBrandsByService(s.id);
  const locs = getPublishedLocalitiesByService(s.id);
  const relatedBlog = BLOG_POSTS.filter((p) => p.primaryServiceId === s.id);
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: s.name, url: s.path }
  ];

  const jsonLd = buildGraphJsonLd(page, breadcrumbs, [
    {
      "@type": "Service",
      name: `${s.name} in ${BUSINESS.city}`,
      serviceType: s.name,
      provider: { "@id": `${SITE_ORIGIN}/#business` },
      areaServed: { "@type": "City", name: BUSINESS.city },
      description: s.description
    }
  ]);

  const bodyHtml = `
    <article class="seo-hero">
      <div class="seo-hero-copy">
        <span class="eyebrow">Level 2 · ${esc(s.shortName)} Specialists</span>
        <h1 class="seo-h1">${esc(s.h1)}</h1>
        <p class="seo-p1">Homeowners looking for reliable <a href="${SITE_ORIGIN}/">Appliance Repair Services in Bengaluru</a> rely on <strong>${BRAND_KEYWORD}</strong> for honest, doorstep diagnostics without inflated quotes or guesswork.</p>
        <p class="seo-lead">${esc(s.keyword)} covers complete on-site electrical and mechanical fault checking for residential households. ${esc(s.lead)}</p>
        <p class="seo-p3">Need help with another home appliance on the same visit? Explore ${others.map((o, idx) => `${idx === others.length - 1 ? "and " : ""}<a href="${o.path}">${esc(o.anchorText)}</a>`).join(", ")}.</p>
        <div class="seo-hero-actions">
          <button type="button" class="btn btn--primary" data-book-trigger data-appliance="${esc(s.bookingLabel)}">Book ₹${BUSINESS.inspectionFee} Diagnosis</button>
          <a href="tel:${BUSINESS.phoneHref}" class="btn btn--outline">${esc(BUSINESS.phoneDisplay)}</a>
        </div>
      </div>
      <div class="seo-hero-media">
        <img src="${s.image}" alt="${esc(s.imageAlt)}" width="${s.imageWidth}" height="${s.imageHeight}" fetchpriority="high" decoding="async" />
        <div class="seo-fact-strip">
          <span><strong>₹${BUSINESS.inspectionFee}</strong> visit adjusted as labour</span>
          <span><strong>${BUSINESS.warrantyMonths}-Mo</strong> written warranty</span>
          <span><strong>${esc(BUSINESS.hoursDisplay)}</strong></span>
        </div>
      </div>
    </article>

    <section class="seo-section">
      <h2>Service Overview &amp; Supported Configurations</h2>
      <p>${esc(s.overview)}</p>
      <p>Through our transparent diagnosis workflow, ${BRAND_KEYWORD} verifies the actual component failure in front of you before quoting—letting you approve the fixed total or decline freely for just the ₹${BUSINESS.inspectionFee} inspection visit.</p>
      <ul class="seo-check-grid">
        ${s.supportedTypes.map((t) => `<li>${esc(t)}</li>`).join("\n        ")}
      </ul>
      <div class="seo-callout seo-callout--teal">
        <strong>Technical Standard:</strong> ${esc(s.careNote)}
      </div>
      <div class="seo-callout seo-callout--warn">
        <strong>Safety Notice:</strong> ${esc(s.safetyNote)}
      </div>
    </section>

    <section class="seo-section">
      <h2>Common Problems, Symptoms, Causes &amp; Solutions</h2>
      <div class="seo-problem-grid">
        ${s.problems
          .map(
            (p) => `<article class="seo-card">
          <h3>${esc(p.issue)}</h3>
          <p><strong>Symptoms:</strong> ${esc(p.symptoms)}</p>
          <p><strong>Possible Causes:</strong> ${esc(p.causes)}</p>
          <p><strong>Repair Approach:</strong> ${esc(p.solution)}</p>
        </article>`
          )
          .join("\n        ")}
      </div>
    </section>

    <section class="seo-section">
      <h2>How Our Repair Process Works</h2>
      <div class="seo-steps-row">
        <div class="seo-step"><span>01</span><h3>Book Enquiry</h3><p>Call, WhatsApp, or book online with your appliance type and Bengaluru locality.</p></div>
        <div class="seo-step"><span>02</span><h3>₹${BUSINESS.inspectionFee} Diagnosis</h3><p>Technician inspects electrical and mechanical faults accurately at your doorstep.</p></div>
        <div class="seo-step"><span>03</span><h3>Fixed Quote First</h3><p>Approve the exact repair quote before work starts—visit fee adjusts toward labour.</p></div>
        <div class="seo-step"><span>04</span><h3>Tested &amp; Covered</h3><p>Live verification run plus ${BUSINESS.warrantyMonths}-month written warranty on work and supplied parts.</p></div>
      </div>
    </section>

    <section class="seo-section">
      <h2>Verified ${esc(s.shortName)} Brands We Service</h2>
      <p>Independent out-of-warranty repair enquiries are welcome for the verified multi-brand lines below (we are an independent service provider, not an official brand service centre). Visit the full <a href="/brands/">Appliance Brands Directory</a> for review status across all tracked brands.</p>
      <div class="seo-chip-grid">
        ${brands.map((b) => `<a class="seo-chip" href="${b.path}">${esc(b.brandName)} ${esc(b.serviceShort)} Repair</a>`).join("\n        ")}
      </div>
    </section>

    <section class="seo-section">
      <h2>${esc(s.shortName)} Repair Across Key Bengaluru Areas</h2>
      <p>Explore localized repair guides across our primary Bengaluru hubs below, or view every inventoried neighbourhood in the <a href="/locations/">Bengaluru Service Areas Directory</a>.</p>
      <div class="seo-chip-grid">
        ${locs.map((l) => `<a class="seo-chip" href="${l.path}">${esc(l.serviceShort)} Repair ${esc(l.localityName)}</a>`).join("\n        ")}
      </div>
    </section>

    ${relatedBlog.length ? `<section class="seo-section">
      <h2>Helpful Troubleshooting Guides</h2>
      <div class="seo-chip-grid">
        ${relatedBlog.map((p) => `<a class="seo-chip" href="${p.path}">${esc(p.h1)}</a>`).join("\n        ")}
      </div>
    </section>` : ""}

    ${renderFaqs(s.faqs)}

    ${renderFinalParagraph(
      page,
      `Before approving any part replacement, compare your options clearly with ${BRAND_KEYWORD}—flat ₹${BUSINESS.inspectionFee} inspection adjusted toward labour, zero surprise add-ons, and a ${BUSINESS.warrantyMonths}-month written warranty after test run. Next, explore`,
      `for detailed fault and service guidance.`
    )}

    ${renderCtaBlock({
      heading: `Need ${s.shortName} repair in Bengaluru?`,
      sub: `Flat ₹${BUSINESS.inspectionFee} doorstep diagnosis adjusted toward labour · Pay via ${BUSINESS.payments}.`,
      appliance: s.bookingLabel,
      waMessage: `Hi Worldwide Services, I need ${s.name} in Bengaluru. Can I enquire about availability?`
    })}
  `;
  return wrapDocument({ page, breadcrumbs, jsonLd, bodyHtml });
}

/* --------------------- 2. BRAND + SERVICE PAGE --------------------- */
function renderBrandPage(page) {
  const b = page.data;
  const s = page.service;
  const prof = b.profile;
  const otherServices = SERVICES.filter((x) => x.id !== s.id).slice(0, 2);
  const relatedBrands = getPublishedBrandsByService(s.id).filter((x) => x.brandName !== b.brandName);
  const locs = getPublishedLocalitiesByService(s.id).slice(0, 8);

  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: s.name, url: s.path },
    { name: `${b.brandName} ${b.serviceShort}`, url: b.path }
  ];

  const jsonLd = buildGraphJsonLd(page, breadcrumbs, [
    {
      "@type": "Service",
      name: `${b.brandName} ${b.serviceShort} Repair in ${BUSINESS.city}`,
      serviceType: `${b.brandName} ${s.name}`,
      brand: { "@type": "Brand", name: b.brandName },
      provider: { "@id": `${SITE_ORIGIN}/#business` },
      areaServed: { "@type": "City", name: BUSINESS.city },
      description: b.description
    }
  ]);

  const faqs = [
    {
      q: `Is Worldwide Services an official ${b.brandName} service centre?`,
      a: `No. Worldwide Services is an independent multi-brand appliance repair provider in Bengaluru. We handle out-of-warranty ${b.brandName} ${b.serviceShort.toLowerCase()} enquiries with clear quotes before repair.`
    },
    {
      q: `What does inspecting a ${b.brandName} ${b.serviceShort.toLowerCase()} cost?`,
      a: `Doorstep inspection across Bengaluru is a flat ₹${BUSINESS.inspectionFee}. If you proceed with the quoted repair, that visit fee counts toward labour. ${prof.faqNote}`
    },
    {
      q: `Which ${b.brandName} ${b.serviceShort.toLowerCase()} configurations can you check?`,
      a: `Typical residential enquiries include ${prof.types.join(", ")}. Exact spare-part fit is verified against your appliance's model plate during inspection.`
    },
    {
      q: `What warranty covers a completed ${b.brandName} repair?`,
      a: `Completed repairs and replacement parts supplied by Worldwide Services carry a ${BUSINESS.warrantyMonths}-month written warranty covering the repaired issue.`
    }
  ];

  const bodyHtml = `
    <article class="seo-hero seo-hero--compact">
      <div class="seo-hero-copy">
        <span class="eyebrow">Level 4 · Independent ${esc(b.brandName)} Support</span>
        <h1 class="seo-h1">${esc(b.h1)}</h1>
        <p class="seo-p1">For transparent out-of-warranty <a href="${SITE_ORIGIN}/">Appliance Repair Bangalore</a> enquiries, homeowners turn to <strong>${BRAND_KEYWORD}</strong> for structured diagnosis before paying for parts.</p>
        <p class="seo-lead">${esc(b.targetKeyword)} focuses on ${esc(prof.focus)}. Every visit begins with clear fault testing and a fixed quote approved by you before any repair starts.</p>
        <p class="seo-p3">Return to our main <a href="${s.path}">${esc(s.anchorText)}</a> guide for full service details, or explore ${otherServices.map((o) => `<a href="${o.path}">${esc(o.anchorText)}</a>`).join(" and ")}.</p>
        <div class="seo-hero-actions">
          <button type="button" class="btn btn--primary" data-book-trigger data-appliance="${esc(s.bookingLabel)}" data-issue="${esc(b.brandName)} ${esc(b.serviceShort)} check">Book ${esc(b.brandName)} Check</button>
          <a href="tel:${BUSINESS.phoneHref}" class="btn btn--outline">${esc(BUSINESS.phoneDisplay)}</a>
        </div>
      </div>
      <div class="seo-hero-media">
        <img src="${s.image}" alt="${esc(b.brandName)} ${esc(b.serviceShort)} doorstep diagnosis in Bengaluru" width="${s.imageWidth}" height="${s.imageHeight}" fetchpriority="high" decoding="async" />
      </div>
    </article>

    <section class="seo-section">
      <h2>Supported ${esc(b.brandName)} ${esc(b.serviceShort)} Types</h2>
      <ul class="seo-check-grid">
        ${prof.types.map((t) => `<li>${esc(t)}</li>`).join("\n        ")}
      </ul>
      <p>As an independent Bengaluru repair desk, ${BRAND_KEYWORD} explains genuine versus compatible spare-part options plainly (where available) so you stay fully in control of repair decisions for your ${esc(b.brandName)} unit.</p>
      <div class="seo-callout seo-callout--teal">
        <strong>Independent Service Notice:</strong> Worldwide Services is not affiliated with ${esc(b.brandName)} or any manufacturer service centre. Model compatibility and part availability are always verified during diagnosis.
      </div>
    </section>

    <section class="seo-section">
      <h2>Common ${esc(b.brandName)} ${esc(b.serviceShort)} Faults We Inspect</h2>
      <div class="seo-problem-grid">
        ${prof.issues
          .map(
            (item) => `<article class="seo-card">
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.detail)}</p>
        </article>`
          )
          .join("\n        ")}
      </div>
      <div class="seo-callout seo-callout--warn">
        <strong>Safety Note:</strong> ${esc(s.safetyNote)}
      </div>
    </section>

    <section class="seo-section">
      <h2>Related ${esc(b.serviceShort)} Brands in Bengaluru</h2>
      <div class="seo-chip-grid">
        ${relatedBrands.map((rb) => `<a class="seo-chip" href="${rb.path}">${esc(rb.brandName)} ${esc(rb.serviceShort)} Repair</a>`).join("\n        ")}
      </div>
    </section>

    <section class="seo-section">
      <h2>Popular Bengaluru Areas for ${esc(b.brandName)} ${esc(b.serviceShort)} Enquiries</h2>
      <div class="seo-chip-grid">
        ${locs.map((l) => `<a class="seo-chip" href="${l.path}">${esc(l.serviceShort)} Repair ${esc(l.localityName)}</a>`).join("\n        ")}
      </div>
    </section>

    ${renderFaqs(faqs)}

    ${renderFinalParagraph(
      page,
      `Share your ${esc(b.brandName)} model sticker photo on WhatsApp when booking with ${BRAND_KEYWORD} so our technician arrives better prepared for your ₹${BUSINESS.inspectionFee} diagnosis. Continue reading`,
      `for more appliance support across Bengaluru.`
    )}

    ${renderCtaBlock({
      heading: `Book ${b.brandName} ${b.serviceShort} inspection`,
      sub: `Independent out-of-warranty repair · Flat ₹${BUSINESS.inspectionFee} visit · ${BUSINESS.warrantyMonths}-month warranty.`,
      appliance: s.bookingLabel,
      issue: `${b.brandName} ${b.serviceShort} diagnosis`,
      waMessage: `Hi Worldwide Services, I need ${b.brandName} ${b.serviceShort} repair in Bengaluru.`
    })}
  `;
  return wrapDocument({ page, breadcrumbs, jsonLd, bodyHtml });
}

/* --------------------- 3. SERVICE + LOCALITY PAGE --------------------- */
function renderLocalityPage(page) {
  const loc = page.data;
  const s = page.service;
  const siblingServices = SERVICES.filter((x) => x.id !== s.id);
  const topBrands = getPublishedBrandsByService(s.id).slice(0, 8);
  const nearbyLinks = loc.nearby.map((name) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return { name, path: makeServiceLocalityPath(s.id, slug) };
  });

  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: s.name, url: s.path },
    { name: loc.localityName, url: loc.path }
  ];

  const jsonLd = buildGraphJsonLd(page, breadcrumbs, [
    {
      "@type": "Service",
      name: `${loc.serviceShort} Repair in ${loc.localityName}, ${BUSINESS.city}`,
      serviceType: s.name,
      provider: { "@id": `${SITE_ORIGIN}/#business` },
      areaServed: { "@type": "Place", name: `${loc.localityName}, ${BUSINESS.city}` },
      description: loc.description
    }
  ]);

  const faqs = [
    {
      q: `Do you provide doorstep ${loc.serviceShort.toLowerCase()} repair in ${loc.localityName}?`,
      a: `Yes. ${loc.localityName} (${loc.zone}) is part of Worldwide Services' core Bengaluru doorstep service area. You can enquire online, call ${BUSINESS.phoneDisplay}, or message on WhatsApp to confirm a visit slot.`
    },
    {
      q: `Is there a branch office in ${loc.localityName}?`,
      a: `Worldwide Services operates as a service-area doorstep team across Bengaluru rather than listing separate branch storefronts. Technicians travel directly to your home for inspection and repair.`
    },
    {
      q: `How much does inspection cost in ${loc.localityName}?`,
      a: `We keep pricing consistent across Bengaluru: a flat ₹${BUSINESS.inspectionFee} inspection visit, adjusted toward labour if you approve the fixed repair quote.`
    },
    {
      q: `Which ${loc.serviceShort.toLowerCase()} brands do you inspect in ${loc.localityName}?`,
      a: `Verified multi-brand support includes ${topBrands.map((b) => b.brandName).join(", ")}, and other out-of-warranty models subject to part confirmation.`
    }
  ];

  const bodyHtml = `
    <article class="seo-hero seo-hero--compact">
      <div class="seo-hero-copy">
        <span class="eyebrow">Level 3 · ${esc(loc.zone)}</span>
        <h1 class="seo-h1">${esc(loc.h1)}</h1>
        <p class="seo-p1">Residents searching for dependable <a href="${SITE_ORIGIN}/">Worldwide Services</a> doorstep support across Bengaluru can enquire with <strong>${BRAND_KEYWORD}</strong> for calm, price-first appliance diagnostics in ${esc(loc.localityName)}.</p>
        <p class="seo-lead">${esc(loc.targetKeyword)} brings structured electrical and mechanical testing right to ${esc(loc.homePattern.toLowerCase())}. Flat ₹${BUSINESS.inspectionFee} inspection with fixed quote approval before work starts.</p>
        <p class="seo-p3">See our complete <a href="${s.path}">${esc(s.anchorText)}</a> overview, or check ${siblingServices.map((x, idx) => `${idx === siblingServices.length - 1 ? "and " : ""}<a href="${makeServiceLocalityPath(x.id, loc.localitySlug)}">${esc(x.id === "tv" ? "TV" : x.id === "ac" ? "AC" : x.shortName)} Repair ${esc(loc.localityName)}</a>`).join(", ")}.</p>
        <div class="seo-hero-actions">
          <button type="button" class="btn btn--primary" data-book-trigger data-appliance="${esc(s.bookingLabel)}" data-locality="${esc(loc.localityName)}">Book in ${esc(loc.localityName)}</button>
          <a href="tel:${BUSINESS.phoneHref}" class="btn btn--outline">${esc(BUSINESS.phoneDisplay)}</a>
        </div>
      </div>
      <div class="seo-hero-media">
        <img src="${s.image}" alt="${esc(loc.serviceShort)} repair doorstep inspection in ${esc(loc.localityName)}, Bengaluru" width="${s.imageWidth}" height="${s.imageHeight}" fetchpriority="high" decoding="async" />
      </div>
    </article>

    <section class="seo-section">
      <h2>Local Service Context in ${esc(loc.localityName)}</h2>
      <p>${esc(loc.context)}</p>
      <p>As a service-area business serving ${esc(loc.zone)}, ${BRAND_KEYWORD} does not list fabricated local offices—our team dispatches directly to homes in ${esc(loc.localityName)} with protective drop cloths, diagnostic meters, and a clear quote-first process.</p>
    </section>

    <section class="seo-section">
      <h2>Common ${esc(loc.serviceShort)} Faults Handled</h2>
      <div class="seo-problem-grid">
        ${s.problems
          .slice(0, 4)
          .map(
            (p) => `<article class="seo-card">
          <h3>${esc(p.issue)}</h3>
          <p>${esc(p.causes)}</p>
          <p><strong>Our Check:</strong> ${esc(p.solution)}</p>
        </article>`
          )
          .join("\n        ")}
      </div>
      <div class="seo-callout seo-callout--warn">
        <strong>Safety Note:</strong> ${esc(s.safetyNote)}
      </div>
    </section>

    <section class="seo-section">
      <h2>Supported ${esc(loc.serviceShort)} Brands in ${esc(loc.localityName)}</h2>
      <div class="seo-chip-grid">
        ${topBrands.map((b) => `<a class="seo-chip" href="${b.path}">${esc(b.brandName)} ${esc(b.serviceShort)} Repair</a>`).join("\n        ")}
      </div>
    </section>

    <section class="seo-section">
      <h2>Nearby Bengaluru Areas Served</h2>
      <div class="seo-chip-grid">
        ${nearbyLinks.map((n) => `<a class="seo-chip" href="${n.path}">${esc(loc.serviceShort)} Repair ${esc(n.name)}</a>`).join("\n        ")}
        <a class="seo-chip" href="/locations/">View All Bengaluru Areas →</a>
      </div>
    </section>

    ${renderFaqs(faqs)}

    ${renderFinalParagraph(
      page,
      `For honest quote-first ${esc(loc.serviceShort.toLowerCase())} checks in ${esc(loc.localityName)}, reach ${BRAND_KEYWORD} anytime (${esc(BUSINESS.hoursDisplay)}) and pay only after completion and testing. Next, check`,
      `for related Bengaluru service coverage.`
    )}

    ${renderCtaBlock({
      heading: `Book ${loc.serviceShort} Repair in ${loc.localityName}`,
      sub: `Flat ₹${BUSINESS.inspectionFee} doorstep diagnosis adjusted toward labour · ${BUSINESS.warrantyMonths}-month written warranty.`,
      appliance: s.bookingLabel,
      locality: loc.localityName,
      waMessage: `Hi Worldwide Services, I need ${s.name} in ${loc.localityName}, Bengaluru.`
    })}
  `;
  return wrapDocument({ page, breadcrumbs, jsonLd, bodyHtml });
}

/* --------------------- 4. BRANDS DIRECTORY --------------------- */
function renderBrandsDir(page) {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Brands Directory", url: "/brands/" }
  ];
  const jsonLd = buildGraphJsonLd(page, breadcrumbs);

  const sections = SERVICES.map((s) => {
    const pub = BRAND_INVENTORY.filter((b) => b.serviceId === s.id && b.status === "published");
    const review = BRAND_INVENTORY.filter((b) => b.serviceId === s.id && b.status !== "published");
    return `<section class="seo-section">
      <h2><a href="${s.path}">${esc(s.name)} Brands</a></h2>
      <p><strong>Verified Published Pages (${pub.length}):</strong> independent out-of-warranty support available for enquiry across Bengaluru.</p>
      <div class="seo-chip-grid">
        ${pub.map((b) => `<a class="seo-chip" href="${b.path}">${esc(b.brandName)} ${esc(b.serviceShort)}</a>`).join("\n        ")}
      </div>
      <details class="seo-details">
        <summary>Tracked brands pending verification / variant review (${review.length}) — not yet published</summary>
        <p class="seo-muted-list">${review.map((r) => `${esc(r.brandName)}${r.status === "variant_review" ? " <em>(variant/alias review)</em>" : ""}`).join(", ")}.</p>
      </details>
    </section>`;
  }).join("\n");

  const bodyHtml = `
    <header class="seo-simple-hero">
      <span class="eyebrow">Verified Brand Directory</span>
      <h1 class="seo-h1">${esc(page.h1)}</h1>
      <p class="seo-p1">Explore every verified appliance brand linked directly from <a href="${SITE_ORIGIN}/">Worldwide Services</a>—maintained accurately by <strong>${BRAND_KEYWORD}</strong> without claiming manufacturer authorization.</p>
      <p class="seo-p3">Jump directly to our main services: ${SERVICES.map((s) => `<a href="${s.path}">${esc(s.shortName)}</a>`).join(" · ")}.</p>
    </header>
    <p>Every brand supplied in our inventory is tracked below. Only brands verified from our existing multi-brand service list are published as active pages; unverified brands and sub-brand variants remain in review status with ${BRAND_KEYWORD} until confirmed.</p>
    ${sections}
    ${renderFinalParagraph(
      page,
      `Don't see your exact model listed yet? Contact ${BRAND_KEYWORD} with a photo of the model sticker so our team can confirm parts availability honestly before booking. Next, explore`,
      `across Bengaluru.`
    )}
    ${renderCtaBlock({
      heading: "Check brand & part availability",
      sub: `Independent multi-brand repair across Bengaluru · Flat ₹${BUSINESS.inspectionFee} diagnosis.`,
      waMessage: "Hi Worldwide Services, can you confirm if you repair my appliance brand in Bengaluru?"
    })}
  `;
  return wrapDocument({ page, breadcrumbs, jsonLd, bodyHtml });
}

/* --------------------- 5. LOCATIONS DIRECTORY --------------------- */
function renderLocationsDir(page) {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Bengaluru Service Areas", url: "/locations/" }
  ];
  const jsonLd = buildGraphJsonLd(page, breadcrumbs);
  const coreNames = new Set(CORE_HUBS.map((c) => c.name));

  const zoneCards = Object.entries(ZONE_LOCALITIES).map(([zone, areas]) => {
    const pubInZone = areas.filter((a) => coreNames.has(a));
    const otherInZone = areas.filter((a) => !coreNames.has(a));
    return `<article class="seo-card">
      <h3>${esc(zone)}</h3>
      ${pubInZone.length ? `<p class="seo-zone-sub"><strong>Dedicated locality guides:</strong></p>
      <div class="seo-chip-grid" style="margin-bottom:0.7rem;">
        ${pubInZone
          .map((name) => {
            const loc = CORE_HUBS.find((c) => c.name === name);
            return `<a class="seo-chip" href="${makeServiceLocalityPath("refrigerator", loc.slug)}">${esc(name)}</a>`;
          })
          .join("")}
      </div>` : ""}
      ${otherInZone.length ? `<p class="seo-muted-list">${otherInZone.map(esc).join(", ")}.</p>` : ""}
    </article>`;
  }).join("\n");

  const bodyHtml = `
    <header class="seo-simple-hero">
      <span class="eyebrow">9 Bengaluru Zones · ${LOCALITY_INVENTORY.length} Inventoried Areas</span>
      <h1 class="seo-h1">${esc(page.h1)}</h1>
      <p class="seo-p1">Plan your doorstep enquiry from <a href="${SITE_ORIGIN}/">Appliance Repair Services in Bengaluru</a>—<strong>${BRAND_KEYWORD}</strong> organizes every listed neighbourhood transparently across 9 geographical zones.</p>
      <p class="seo-p3">Core services available across verified hubs: ${SERVICES.map((s) => `<a href="${s.path}">${esc(s.shortName)}</a>`).join(" · ")}.</p>
    </header>
    <p>Dedicated service + locality pages are published for our 15 primary verified hubs (linked below across all 5 appliances). Additional residential areas tracked in ${BRAND_KEYWORD} remain listed for manual availability confirmation rather than creating thin doorway pages.</p>
    <div class="seo-problem-grid" style="margin-block:1.5rem;">
      ${zoneCards}
    </div>
    ${renderFinalParagraph(
      page,
      `If your street or enclave sits near any listed zone above, confirm technician availability directly with ${BRAND_KEYWORD} on phone or WhatsApp. Next, learn more on`,
      `about our transparent doorstep workflow.`
    )}
    ${renderCtaBlock({
      heading: "Check doorstep availability in your area",
      sub: `Open ${BUSINESS.hoursDisplay} · Flat ₹${BUSINESS.inspectionFee} visit adjusted toward labour.`,
      waMessage: "Hi Worldwide Services, please confirm doorstep availability in my Bengaluru locality."
    })}
  `;
  return wrapDocument({ page, breadcrumbs, jsonLd, bodyHtml });
}

/* --------------------- 6. ABOUT US --------------------- */
function renderAboutPage(page) {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "About Us", url: "/about-us/" }
  ];
  const jsonLd = buildGraphJsonLd(page, breadcrumbs);
  const bodyHtml = `
    <header class="seo-simple-hero">
      <span class="eyebrow">Independent Service-Area Team</span>
      <h1 class="seo-h1">${esc(page.h1)}</h1>
      <p class="seo-p1">Built to take guesswork out of home repairs, <a href="${SITE_ORIGIN}/">Worldwide Services</a>—operated locally as <strong>${BRAND_KEYWORD}</strong>—serves Bengaluru households with clear diagnosis and upfront quotes.</p>
      <p class="seo-p3">We focus on five core household appliances: ${SERVICES.map((s) => `<a href="${s.path}">${esc(s.name)}</a>`).join(", ")}.</p>
    </header>
    <section class="seo-section">
      <h2>How We Work (No Fake Branches, No Surprise Bills)</h2>
      <p>We operate strictly as a doorstep service-area business across Bengaluru—meaning we do not invent street-corner branch addresses or pretend to be an official manufacturer service centre. Every job starts with a flat ₹${BUSINESS.inspectionFee} inspection visit, adjusted toward labour whenever you approve the quoted repair.</p>
      <p>With ${BUSINESS.yearsExperience}+ years of industry experience and ${BUSINESS.appliancesRepairedDisplay} appliances serviced across Bengaluru, ${BRAND_KEYWORD} emphasizes calibrated testing, protective drop cloths, honest OEM vs compatible part options, and a ${BUSINESS.warrantyMonths}-month written warranty on completed repairs and supplied parts.</p>
      <div class="seo-steps-row">
        <div class="seo-step"><span>₹${BUSINESS.inspectionFee}</span><h3>Flat Visit</h3><p>Counted toward labour once you approve the quote.</p></div>
        <div class="seo-step"><span>${BUSINESS.warrantyMonths} Mo</span><h3>Written Warranty</h3><p>Covers workmanship &amp; supplied replacement parts.</p></div>
        <div class="seo-step"><span>24/7</span><h3>Open Daily</h3><p>Monday through Sunday support across Bengaluru.</p></div>
        <div class="seo-step"><span>Pay Late</span><h3>After Test Run</h3><p>UPI, card, or cash only after live verification.</p></div>
      </div>
    </section>
    ${renderFinalParagraph(
      page,
      `Have a question before booking? Reach ${BRAND_KEYWORD} directly anytime by phone or WhatsApp with your appliance type and area. Next, visit`,
      `to send an enquiry or call our desk.`
    )}
    ${renderCtaBlock({
      heading: "Talk to our Bengaluru repair desk",
      sub: `No obligation beyond the ₹${BUSINESS.inspectionFee} inspection visit.`,
      waMessage: "Hi Worldwide Services, I'd like to enquire about an appliance repair."
    })}
  `;
  return wrapDocument({ page, breadcrumbs, jsonLd, bodyHtml });
}

/* --------------------- 7. CONTACT US --------------------- */
function renderContactPage(page) {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Contact Us", url: "/contact-us/" }
  ];
  const jsonLd = buildGraphJsonLd(page, breadcrumbs);
  const bodyHtml = `
    <header class="seo-simple-hero">
      <span class="eyebrow">Open 24 Hours · Mon – Sun</span>
      <h1 class="seo-h1">${esc(page.h1)}</h1>
      <p class="seo-p1">Reach <a href="${SITE_ORIGIN}/">Worldwide Services</a>—your local Bengaluru doorstep desk at <strong>${BRAND_KEYWORD}</strong>—via phone, WhatsApp, email, or the online request form below.</p>
      <p class="seo-p3">Need details before contacting? Review ${SERVICES.map((s) => `<a href="${s.path}">${esc(s.shortName)}</a>`).join(" · ")}.</p>
    </header>
    <section class="seo-section seo-contact-grid">
      <div class="seo-card">
        <h2>Direct Contact Details</h2>
        <ul class="seo-contact-list">
          <li><strong>Phone:</strong> <a href="tel:${BUSINESS.phoneHref}">${esc(BUSINESS.phoneDisplay)}</a></li>
          <li><strong>WhatsApp:</strong> <a href="${waUrl("Hi Worldwide Services, I need an appliance technician in Bengaluru.")}" target="_blank" rel="noopener">Chat on WhatsApp →</a></li>
          <li><strong>Email:</strong> <a href="mailto:${BUSINESS.email}">${esc(BUSINESS.email)}</a></li>
          <li><strong>Hours:</strong> ${esc(BUSINESS.hoursDisplay)}</li>
          <li><strong>Coverage:</strong> Doorstep service across Bengaluru, Karnataka</li>
          <li><strong>Inspection Fee:</strong> Flat ₹${BUSINESS.inspectionFee} (adjusted toward labour if approved)</li>
        </ul>
        <p style="margin-top:1rem;">Every online submission sent through ${BRAND_KEYWORD} is logged directly inside our dispatch system so our desk can confirm availability for your area quickly.</p>
      </div>
      <div class="seo-card">
        <h2>Send a Quick Repair Enquiry</h2>
        <form id="contact-inline-form" style="display:grid;gap:0.8rem;">
          <div style="position:absolute;left:-9999px;" aria-hidden="true">
            <label for="c-website">Website</label>
            <input id="c-website" name="website" type="text" tabindex="-1" autocomplete="off" />
          </div>
          <div class="field-grid">
            <div class="field"><label for="c-name">Name *</label><input id="c-name" class="input" required placeholder="Full name" /></div>
            <div class="field"><label for="c-phone">Phone *</label><input id="c-phone" class="input tabular" type="tel" required placeholder="+91 81500 27079" /></div>
          </div>
          <div class="field-grid">
            <div class="field">
              <label for="c-appliance">Appliance *</label>
              <select id="c-appliance" class="select" required>
                <option value="">Select appliance</option>
                <option value="Washing Machine">Washing Machine</option>
                <option value="Refrigerator">Refrigerator</option>
                <option value="Air Conditioner (AC)">Air Conditioner (AC)</option>
                <option value="Microwave Oven">Microwave Oven</option>
                <option value="TV (LED / Smart TV)">TV (LED / Smart TV)</option>
                <option value="Other Home Appliance">Other Home Appliance</option>
              </select>
            </div>
            <div class="field"><label for="c-locality">Bengaluru Area *</label><input id="c-locality" class="input" required placeholder="e.g. Koramangala, Whitefield" /></div>
          </div>
          <div class="field"><label for="c-issue">Issue / Error Code (optional)</label><input id="c-issue" class="input" placeholder="e.g. not cooling, leaking, no power" /></div>
          <div class="form-error" id="c-error" hidden></div>
          <button type="submit" class="btn btn--primary" id="c-submit">Submit Enquiry</button>
          <div class="drawer-summary" id="c-success" hidden></div>
        </form>
      </div>
    </section>
    ${renderFinalParagraph(
      page,
      `While waiting for a callback from ${BRAND_KEYWORD}, browse safe checks and common fault explanations inside`,
      `to understand your appliance issue clearly.`
    )}
    ${renderCtaBlock({
      heading: "Prefer speaking directly?",
      sub: `Call or message our 24/7 Bengaluru desk right now.`,
      waMessage: "Hi Worldwide Services, I need help with an appliance repair enquiry."
    })}
  `;
  return wrapDocument({ page, breadcrumbs, jsonLd, bodyHtml });
}

/* --------------------- 8. BLOG INDEX --------------------- */
function renderBlogDir(page) {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Repair Guides & Blog", url: "/blog/" }
  ];
  const jsonLd = buildGraphJsonLd(page, breadcrumbs);
  const bodyHtml = `
    <header class="seo-simple-hero">
      <span class="eyebrow">Safety-First Homeowner Guides</span>
      <h1 class="seo-h1">${esc(page.h1)}</h1>
      <p class="seo-p1">Practical troubleshooting guides curated from <a href="${SITE_ORIGIN}/">Worldwide Services</a>—written by <strong>${BRAND_KEYWORD}</strong> so Bengaluru homeowners can spot common faults safely before booking.</p>
      <p class="seo-p3">Jump directly to service pages: ${SERVICES.map((s) => `<a href="${s.path}">${esc(s.shortName)}</a>`).join(" · ")}.</p>
    </header>
    <p>Every guide from ${BRAND_KEYWORD} separates safe homeowner checks from faults that require professional high-voltage or sealed-system testing—never recommending risky DIY shortcuts.</p>
    <div class="seo-problem-grid" style="margin-block:1.5rem;">
      ${BLOG_POSTS.map(
        (post) => `<article class="seo-card">
        <span class="seo-tag">${esc(post.readTime)}</span>
        <h3><a href="${post.path}">${esc(post.h1)}</a></h3>
        <p>${esc(post.description)}</p>
        <a class="text-link" href="${post.path}">Read guide →</a>
      </article>`
      ).join("\n      ")}
    </div>
    ${renderFinalParagraph(
      page,
      `If safe checks don't resolve the issue, book a flat ₹${BUSINESS.inspectionFee} diagnosis with ${BRAND_KEYWORD} rather than risking electrical damage. Start with`,
      `for step-by-step cooling checks.`
    )}
    ${renderCtaBlock({
      heading: "Still unsure what's wrong?",
      sub: `Our technicians test the appliance at your doorstep and quote before work starts.`,
      waMessage: "Hi Worldwide Services, I read your repair guide and want to book an inspection."
    })}
  `;
  return wrapDocument({ page, breadcrumbs, jsonLd, bodyHtml });
}

/* --------------------- 9. BLOG ARTICLE --------------------- */
function renderBlogPost(page) {
  const post = page.data;
  const s = page.service;
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Repair Guides", url: "/blog/" },
    { name: post.h1, url: post.path }
  ];
  const jsonLd = buildGraphJsonLd(page, breadcrumbs, [
    {
      "@type": "Article",
      headline: post.h1,
      description: post.description,
      dateModified: post.lastMod,
      datePublished: post.lastMod,
      author: { "@type": "Organization", name: BUSINESS.name },
      publisher: { "@id": `${SITE_ORIGIN}/#business` },
      image: `${SITE_ORIGIN}${s.image}`,
      mainEntityOfPage: `${SITE_ORIGIN}${post.path}`
    }
  ]);

  const bodyHtml = `
    <article class="seo-article">
      <header class="seo-simple-hero">
        <span class="eyebrow">${esc(s.shortName)} Guide · ${esc(post.readTime)}</span>
        <h1 class="seo-h1">${esc(post.h1)}</h1>
        <p class="seo-p1">This guide from <a href="${SITE_ORIGIN}/">Appliance Repair Services in Bengaluru</a> is published by <strong>${BRAND_KEYWORD}</strong> to help homeowners understand ${esc(post.targetKeyword)} safely without unnecessary part replacements.</p>
        <p class="seo-lead">${esc(post.description)}</p>
        <p class="seo-p3">Need professional testing? Visit our main <a href="${s.path}">${esc(s.anchorText)}</a> page or our dedicated <a href="${post.relatedBrandPath}">${esc(post.relatedBrandLabel)}</a> guide.</p>
      </header>
      <div class="seo-article-img">
        <img src="${s.image}" alt="${esc(post.h1)}" width="${s.imageWidth}" height="${s.imageHeight}" loading="lazy" decoding="async" />
      </div>
      ${post.sections
        .map(
          (sec, idx) => `<section class="seo-section">
        <h2>${esc(sec.h2)}</h2>
        ${sec.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("\n        ")}
        ${idx === 1 ? `<p>During doorstep inspections across Bengaluru, ${BRAND_KEYWORD} verifies the underlying electrical or mechanical fault first and shares a fixed written quote before beginning any repair.</p>` : ""}
      </section>`
        )
        .join("\n      ")}
      <div class="seo-callout seo-callout--warn">
        <strong>Safety Reminder:</strong> ${esc(s.safetyNote)}
      </div>
      ${renderFinalParagraph(
        page,
        `Whenever a symptom repeats after basic checks, schedule a ₹${BUSINESS.inspectionFee} inspection with ${BRAND_KEYWORD} so the fault is diagnosed properly and backed by a ${BUSINESS.warrantyMonths}-month warranty. Next, read`,
        `to keep your appliances protected.`
      )}
      ${renderCtaBlock({
        heading: `Need doorstep ${s.shortName} diagnosis?`,
        sub: `Flat ₹${BUSINESS.inspectionFee} inspection adjusted toward labour · Pay after test run.`,
        appliance: s.bookingLabel,
        waMessage: `Hi Worldwide Services, I read "${post.h1}" and need assistance in Bengaluru.`
      })}
    </article>
  `;
  return wrapDocument({ page, breadcrumbs, jsonLd, bodyHtml });
}

/* --------------------- 10. GENUINE HTTP 404 PAGE --------------------- */
function render404Page(requestedPath) {
  const page = {
    path: requestedPath,
    canonical: `${SITE_ORIGIN}/`,
    type: "404",
    title: "Page Not Found (404) | Worldwide Services Bengaluru",
    description: "The page you requested could not be found. Browse our appliance repair services, brands, and Bengaluru service areas."
  };
  const bodyHtml = `
    <section class="seo-simple-hero" style="padding-block:3.5rem 2.5rem;">
      <span class="eyebrow">HTTP 404 · Page Not Found</span>
      <h1 class="seo-h1">We couldn't find that page.</h1>
      <p class="seo-lead">The URL <code>${esc(requestedPath)}</code> does not match an active published page. Choose one of our verified pages below instead.</p>
      <div class="seo-hero-actions" style="margin-top:1.4rem;">
        <a href="/" class="btn btn--primary">Back to Homepage</a>
        <a href="/locations/" class="btn btn--outline">Bengaluru Service Areas</a>
        <a href="/brands/" class="btn btn--outline">Brands Directory</a>
      </div>
    </section>
    <section class="seo-section">
      <h2>Main Appliance Repair Services</h2>
      <div class="seo-chip-grid">
        ${SERVICES.map((s) => `<a class="seo-chip" href="${s.path}">${esc(s.anchorText)}</a>`).join("\n        ")}
      </div>
    </section>
  `;
  return wrapDocument({
    page,
    breadcrumbs: [{ name: "Home", url: "/" }, { name: "Page Not Found", url: requestedPath }],
    jsonLd: { "@context": "https://schema.org", "@type": "WebSite", name: BUSINESS.name, url: `${SITE_ORIGIN}/` },
    bodyHtml,
    robots: "noindex, follow"
  });
}

function renderPage(page) {
  switch (page.type) {
    case "service": return renderServicePage(page);
    case "brand": return renderBrandPage(page);
    case "locality": return renderLocalityPage(page);
    case "brands-dir": return renderBrandsDir(page);
    case "locations-dir": return renderLocationsDir(page);
    case "about": return renderAboutPage(page);
    case "contact": return renderContactPage(page);
    case "blog-dir": return renderBlogDir(page);
    case "blog": return renderBlogPost(page);
    default: return null;
  }
}

module.exports = { renderPage, render404Page, renderHeader };
