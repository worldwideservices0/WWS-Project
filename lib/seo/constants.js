/* ==========================================================================
   Worldwide Services — Centralized Verified Business Constants
   ONLY verified facts from the existing site configuration live here.
   Never invent addresses, branches, ratings, reviews, or manufacturer claims.
   ========================================================================== */
"use strict";

const SITE_ORIGIN = "https://worldwideservicess.in";
const BRAND_KEYWORD = "worldwideservicess";
const LAST_MOD = "2027-01-02";

const BUSINESS = Object.freeze({
  name: "Worldwide Services",
  shortName: "WWS",
  domain: SITE_ORIGIN,
  city: "Bengaluru",
  cityAlt: "Bangalore",
  state: "Karnataka",
  country: "India",
  countryCode: "IN",
  regionCode: "IN-KA",
  phoneDisplay: "+91 81500 27079",
  phoneHref: "+918150027079",
  phoneSchema: "+91-81500-27079",
  whatsappNumber: "918150027079",
  email: "care@worldwideservicess.in",
  hoursDisplay: "Mon – Sun · Open 24 Hours",
  inspectionFee: 299,
  warrantyMonths: 6,
  yearsExperience: 12,
  appliancesRepairedDisplay: "1,50,000+",
  localitiesDisplay: "175+",
  payments: "UPI (Google Pay, PhonePe, Paytm), Debit/Credit Card, or Cash",
  model: "Service-area doorstep appliance repair across Bengaluru (no invented branch addresses)",
  ogImage: `${SITE_ORIGIN}/assets/images/hero-kitchen.jpg`
});

// Brands explicitly listed in existing assets/js/data.js (verified multi-brand support)
const VERIFIED_CORE_BRANDS = new Set([
  "LG", "Samsung", "Bosch", "IFB", "Whirlpool", "Siemens",
  "Haier", "Godrej", "Panasonic", "Voltas", "Daikin", "Hitachi",
  "Blue Star", "Carrier", "Electrolux", "Onida"
]);

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/\+/g, "-plus-")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function waUrl(message) {
  return `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

module.exports = {
  SITE_ORIGIN,
  BRAND_KEYWORD,
  LAST_MOD,
  BUSINESS,
  VERIFIED_CORE_BRANDS,
  slugify,
  waUrl
};
