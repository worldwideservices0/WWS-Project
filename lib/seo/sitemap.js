/* ==========================================================================
   Worldwide Services — Dynamic XML Sitemap Index & Sub-Sitemaps
   Generated strictly from PUBLISHED_PAGES in lib/seo/registry.js.
   Only canonical, indexable HTTPS URLs — zero drafts, redirects, or 404s.
   ========================================================================== */
"use strict";

const { SITE_ORIGIN, LAST_MOD } = require("./constants");
const { PUBLISHED_PAGES } = require("./registry");

function xmlEsc(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c])
  );
}

const SITEMAP_GROUPS = [
  { route: "/sitemap-services.xml", group: "services" },
  { route: "/sitemap-brands.xml", group: "brands" },
  { route: "/sitemap-locations.xml", group: "locations" },
  { route: "/sitemap-blog.xml", group: "blog" }
];

function buildSitemapIndexXml() {
  const rows = SITEMAP_GROUPS.map(
    (g) => `  <sitemap>
    <loc>${xmlEsc(`${SITE_ORIGIN}${g.route}`)}</loc>
    <lastmod>${LAST_MOD}</lastmod>
  </sitemap>`
  ).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows}
</sitemapindex>
`;
}

function buildGroupSitemapXml(group) {
  const items = PUBLISHED_PAGES.filter(
    (p) => p.sitemapGroup === group && p.status === "published" && p.indexable
  );
  const rows = items
    .map((p) => {
      const loc = p.path === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${p.path}`;
      const priority =
        p.path === "/" ? "1.0" :
        p.type === "service" ? "0.9" :
        p.type === "brands-dir" || p.type === "locations-dir" ? "0.8" :
        p.type === "brand" || p.type === "locality" ? "0.7" :
        p.type === "blog" || p.type === "blog-dir" ? "0.6" : "0.6";
      const freq =
        p.path === "/" || p.type === "service" ? "weekly" : "monthly";
      return `  <url>
    <loc>${xmlEsc(loc)}</loc>
    <lastmod>${xmlEsc(p.lastMod || LAST_MOD)}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows}
</urlset>
`;
}

function getSitemapXml(pathname) {
  if (pathname === "/sitemap.xml") return buildSitemapIndexXml();
  const hit = SITEMAP_GROUPS.find((g) => g.route === pathname);
  if (hit) return buildGroupSitemapXml(hit.group);
  return null;
}

module.exports = { SITEMAP_GROUPS, getSitemapXml, buildSitemapIndexXml, buildGroupSitemapXml };
