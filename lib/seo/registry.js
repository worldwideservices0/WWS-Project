/* ==========================================================================
   Worldwide Services — Centralized SEO Page Registry & Linking Sequence
   Single source of truth for:
   - All published canonical URLs (145 total)
   - Complete CMS inventory (including unverified brands & review localities)
   - Deterministic nextPage internal-linking sequences (zero random/dead links)
   - Sitemap bucket assignments
   ========================================================================== */
"use strict";

const { SITE_ORIGIN, LAST_MOD } = require("./constants");
const { SERVICES } = require("./services");
const { BRAND_INVENTORY, PUBLISHED_BRANDS } = require("./brands");
const { LOCALITY_INVENTORY, CORE_HUBS, PUBLISHED_SERVICE_LOCALITIES } = require("./locations");
const { BLOG_POSTS } = require("./blog");

function buildRegistry() {
  const pages = [];

  /* Level 1: Homepage (served via index.html) */
  pages.push({
    path: "/",
    type: "home",
    sitemapGroup: "services",
    status: "published",
    indexable: true,
    anchor: "Appliance Repair Services in Bengaluru",
    lastMod: LAST_MOD
  });

  /* Level 2: Five Main Service Pages */
  for (const s of SERVICES) {
    pages.push({
      path: s.path,
      canonical: `${SITE_ORIGIN}${s.path}`,
      type: "service",
      sitemapGroup: "services",
      status: "published",
      indexable: true,
      serviceId: s.id,
      title: s.title,
      description: s.description,
      h1: s.h1,
      anchor: s.anchorText,
      targetKeyword: s.keyword,
      ogImage: `${SITE_ORIGIN}${s.image}`,
      data: s,
      lastMod: LAST_MOD
    });
  }

  /* Level 4: Verified Brand + Service Pages */
  for (const b of PUBLISHED_BRANDS) {
    const svc = SERVICES.find((s) => s.id === b.serviceId);
    pages.push({
      path: b.path,
      canonical: `${SITE_ORIGIN}${b.path}`,
      type: "brand",
      sitemapGroup: "brands",
      status: "published",
      indexable: true,
      serviceId: b.serviceId,
      brandName: b.brandName,
      title: b.title,
      description: b.description,
      h1: b.h1,
      anchor: b.targetKeyword,
      targetKeyword: b.targetKeyword,
      ogImage: `${SITE_ORIGIN}${svc.image}`,
      data: b,
      service: svc,
      lastMod: b.lastMod
    });
  }

  /* Level 3: Core Verified Service + Locality Pages */
  for (const loc of PUBLISHED_SERVICE_LOCALITIES) {
    const svc = SERVICES.find((s) => s.id === loc.serviceId);
    pages.push({
      path: loc.path,
      canonical: `${SITE_ORIGIN}${loc.path}`,
      type: "locality",
      sitemapGroup: "locations",
      status: "published",
      indexable: true,
      serviceId: loc.serviceId,
      localityName: loc.localityName,
      title: loc.title,
      description: loc.description,
      h1: loc.h1,
      anchor: `${loc.serviceShort} Repair ${loc.localityName}`,
      targetKeyword: loc.targetKeyword,
      ogImage: `${SITE_ORIGIN}${svc.image}`,
      data: loc,
      service: svc,
      lastMod: loc.lastMod
    });
  }

  /* Directory & Information Pages */
  pages.push(
    {
      path: "/brands/",
      canonical: `${SITE_ORIGIN}/brands/`,
      type: "brands-dir",
      sitemapGroup: "services",
      status: "published",
      indexable: true,
      title: "Supported Appliance Brands in Bengaluru | Worldwide Services",
      description: "Browse verified appliance brands serviced by Worldwide Services in Bengaluru across refrigerators, washing machines, ACs, microwaves, and LED/Smart TVs.",
      h1: "Appliance Brands We Service in Bengaluru",
      anchor: "Appliance Brands Directory",
      targetKeyword: "appliance brand repair Bengaluru",
      ogImage: `${SITE_ORIGIN}/assets/images/hero-kitchen.jpg`,
      lastMod: LAST_MOD
    },
    {
      path: "/locations/",
      canonical: `${SITE_ORIGIN}/locations/`,
      type: "locations-dir",
      sitemapGroup: "services",
      status: "published",
      indexable: true,
      title: "Bengaluru Service Areas & Localities | Worldwide Services",
      description: "Explore all 9 Bengaluru zones and 175+ listed residential areas served by Worldwide Services with doorstep appliance repair, ₹299 diagnosis, and 6-month warranty.",
      h1: "Bengaluru Service Areas & Localities",
      anchor: "Bengaluru Service Areas Directory",
      targetKeyword: "appliance repair service areas Bengaluru",
      ogImage: `${SITE_ORIGIN}/assets/images/hero-kitchen.jpg`,
      lastMod: LAST_MOD
    },
    {
      path: "/about-us/",
      canonical: `${SITE_ORIGIN}/about-us/`,
      type: "about",
      sitemapGroup: "services",
      status: "published",
      indexable: true,
      title: "About Worldwide Services | Doorstep Appliance Repair Bengaluru",
      description: "Learn how Worldwide Services provides transparent, price-first doorstep appliance repair across Bengaluru with ₹299 inspection and a 6-month written warranty.",
      h1: "About Worldwide Services",
      anchor: "About Worldwide Services",
      targetKeyword: "Worldwide Services Bengaluru",
      ogImage: `${SITE_ORIGIN}/assets/images/hero-kitchen.jpg`,
      lastMod: LAST_MOD
    },
    {
      path: "/contact-us/",
      canonical: `${SITE_ORIGIN}/contact-us/`,
      type: "contact",
      sitemapGroup: "services",
      status: "published",
      indexable: true,
      title: "Contact Worldwide Services | Book Appliance Repair Bengaluru",
      description: "Call +91 81500 27079, message on WhatsApp, or submit an online enquiry for doorstep appliance repair in Bengaluru. Open 24 hours, Mon – Sun.",
      h1: "Contact Worldwide Services",
      anchor: "Contact Worldwide Services",
      targetKeyword: "contact appliance repair Bengaluru",
      ogImage: `${SITE_ORIGIN}/assets/images/hero-kitchen.jpg`,
      lastMod: LAST_MOD
    },
    {
      path: "/blog/",
      canonical: `${SITE_ORIGIN}/blog/`,
      type: "blog-dir",
      sitemapGroup: "blog",
      status: "published",
      indexable: true,
      title: "Appliance Repair Guides & Troubleshooting Blog | Worldwide Services",
      description: "Practical, safety-conscious guides on refrigerator cooling, washing machine drainage, AC gas myths, microwave safety, and Smart TV faults for Bengaluru homeowners.",
      h1: "Appliance Repair Guides & Troubleshooting",
      anchor: "Appliance Repair Guides",
      targetKeyword: "appliance repair guides Bengaluru",
      ogImage: `${SITE_ORIGIN}/assets/images/hero-kitchen.jpg`,
      lastMod: LAST_MOD
    }
  );

  /* Blog Articles */
  for (const post of BLOG_POSTS) {
    const svc = SERVICES.find((s) => s.id === post.primaryServiceId);
    pages.push({
      path: post.path,
      canonical: `${SITE_ORIGIN}${post.path}`,
      type: "blog",
      sitemapGroup: "blog",
      status: "published",
      indexable: true,
      serviceId: post.primaryServiceId,
      title: post.title,
      description: post.description,
      h1: post.h1,
      anchor: post.h1,
      targetKeyword: post.targetKeyword,
      ogImage: `${SITE_ORIGIN}${svc.image}`,
      data: post,
      service: svc,
      lastMod: post.lastMod
    });
  }

  /* Assign deterministic, logical, non-circular nextPage links across all non-home pages.
     Order:
       services -> brands -> localities -> /brands/ -> /locations/ -> /about-us/ -> /contact-us/ -> /blog/ -> blog posts -> /about-us/ (only tail points back to /contact-us/ cleanly without self-link) */
  const sequence = pages.filter((p) => p.path !== "/");
  for (let i = 0; i < sequence.length; i++) {
    const cur = sequence[i];
    const next = i < sequence.length - 1 ? sequence[i + 1] : pages.find((p) => p.path === "/contact-us/");
    cur.nextPage = {
      path: next.path,
      anchor: next.anchor
    };
  }
  // Homepage links forward into the first main service page
  pages[0].nextPage = {
    path: SERVICES[0].path,
    anchor: SERVICES[0].anchorText
  };

  return pages;
}

const PUBLISHED_PAGES = buildRegistry();
const PAGE_MAP = new Map(PUBLISHED_PAGES.map((p) => [p.path, p]));

function getPageByPath(pathname) {
  return PAGE_MAP.get(pathname) || null;
}

function getInventorySummary() {
  const byStatus = (arr) =>
    arr.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {});

  return {
    publishedTotal: PUBLISHED_PAGES.length,
    servicesPublished: SERVICES.length,
    brandsTotal: BRAND_INVENTORY.length,
    brandsByStatus: byStatus(BRAND_INVENTORY),
    localitiesTotal: LOCALITY_INVENTORY.length,
    localitiesByStatus: byStatus(LOCALITY_INVENTORY),
    coreHubsPublished: CORE_HUBS.length,
    serviceLocalityPagesPublished: PUBLISHED_SERVICE_LOCALITIES.length,
    blogPostsPublished: BLOG_POSTS.length
  };
}

module.exports = {
  PUBLISHED_PAGES,
  PAGE_MAP,
  getPageByPath,
  getInventorySummary,
  BRAND_INVENTORY,
  LOCALITY_INVENTORY
};
