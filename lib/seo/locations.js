/* ==========================================================================
   Worldwide Services — Complete Bengaluru Locality Inventory (9 Zones)
   Includes ALL 175 localities from existing assets/js/data.js plus 3 areas
   mentioned in Phase 5 (Hoskote, Attibele, Sarjapura) = 178 total areas.
   - 15 core verified hubs (listed in existing JSON-LD areaServed & hubCoords)
     have published Service + Locality pages with genuinely distinct
     neighbourhood context (no fake offices, branches, or landmarks!).
   - Remaining 163 localities stay in status "needs_review" (visible honestly
     in /locations/ directory without generating thin doorway pages).
   ========================================================================== */
"use strict";

const { LAST_MOD, slugify } = require("./constants");
const { SERVICES } = require("./services");

const ZONE_LOCALITIES = {
  "Central Bengaluru": [
    "MG Road", "Indiranagar", "Ulsoor", "Domlur", "Richmond Town",
    "Shivajinagar", "Shantinagar", "Lavelle Road", "Basavanagudi", "Wilson Garden",
    "Frazer Town", "Benson Town", "Vasanth Nagar", "Cunningham Road", "Ashok Nagar",
    "Brigade Road", "Austin Town", "Neelasandra", "Victoria Layout", "Langford Town",
    "Jeevanbheema Nagar", "Kodihalli", "Tippu Sultan Palace Road", "Majestic", "Cottonpet"
  ],
  "East Bengaluru": [
    "Whitefield", "Marathahalli", "Bellandur", "Sarjapur Road", "Varthur",
    "KR Puram", "Mahadevapura", "CV Raman Nagar", "Brookefield", "Kadugodi",
    "Hoodi", "ITPL", "Kundalahalli", "Munnekollal", "AECS Layout",
    "Panathur", "Kaggadasapura", "Old Airport Road", "HAL", "Murugeshpalya",
    "Yemalur", "Doddanekundi", "Thubarahalli", "Spice Garden", "Chinnappanahalli",
    "Nagondanahalli", "Channasandra", "Hope Farm", "Gunjur", "Carmelaram",
    "Kaikondrahalli", "Iblur", "Agara", "Dommasandra", "Ramamurthy Nagar",
    "Vignan Nagar", "GM Palya", "Pai Layout", "Benniganahalli", "Budigere Cross"
  ],
  "North Bengaluru": [
    "HBR Layout", "Hebbal", "Yelahanka", "Yelahanka New Town", "Manyata Tech Park",
    "Kalyan Nagar", "HRBR Layout", "Banaswadi", "Hennur", "Thanisandra",
    "RT Nagar", "Sahakar Nagar", "Nagawara", "Kammanahalli", "Horamavu",
    "Kothanur", "Jakkur", "Sanjaynagar", "Vidyaranyapura", "Kasturi Nagar",
    "Lingarajapuram", "Cooke Town", "Cox Town", "Kacharakanahalli", "Gedalahalli",
    "Kogilu", "Amruthahalli", "Ganganagar", "Sultanpalya", "Matadahalli", "MS Palya"
  ],
  "South Bengaluru": [
    "Koramangala", "HSR Layout", "BTM Layout", "JP Nagar", "Jayanagar",
    "Banashankari", "Bommanahalli", "Madiwala", "Ejipura", "Adugodi",
    "Silk Board", "Kudlu Gate", "Kudlu", "Singasandra", "Hongasandra",
    "Garvebhavipalya", "Begur", "Begur Road", "Akshayanagar", "Arekere",
    "Hulimavu", "Bannerghatta Road", "Gottigere", "Bilekahalli", "Konanakunte",
    "Uttarahalli", "Padmanabhanagar", "Kumaraswamy Layout", "ISRO Layout", "Kanakapura Road",
    "Kothnur", "Anjanapura", "Tavarekere", "Suddagunte Palya"
  ],
  "West Bengaluru": [
    "Malleshwaram", "Rajajinagar", "Vijayanagar", "Basaveshwar Nagar", "Nagarbhavi",
    "Kengeri", "RR Nagar", "Rajarajeshwari Nagar", "Magadi Road", "Chandra Layout",
    "Chamarajpet", "Attiguppe", "Kengeri Satellite Town", "Nayandahalli", "Mysore Road",
    "Kamakshipalya", "RPC Layout", "Govindaraja Nagar", "Banashankari 3rd Stage"
  ],
  "South-East Bengaluru": [
    "Electronic City", "Electronic City Phase 1", "Electronic City Phase 2",
    "Harlur", "Kasavanahalli", "Parappana Agrahara", "Hosa Road", "Sarjapura"
  ],
  "North-West Bengaluru": [
    "Yeshwanthpur", "Peenya", "Jalahalli", "Mathikere", "Mahalakshmi Layout",
    "Nandini Layout", "Seshadripuram", "Sadashivanagar", "Sunkadakatte",
    "Laggere", "Kurubarahalli"
  ],
  "Residential Layouts": [
    "BTM Layout", "HSR Layout", "HBR Layout", "HRBR Layout", "AECS Layout",
    "Pai Layout", "Chandra Layout", "Mahalakshmi Layout", "Nandini Layout",
    "Kumaraswamy Layout", "ISRO Layout", "RPC Layout", "Victoria Layout"
  ],
  "Greater Bengaluru": [
    "Devanahalli", "Bagalur", "Chikkajala", "Doddaballapur Road",
    "Bommasandra", "Chandapura", "Anekal", "Attibele", "Jigani", "Hoskote"
  ]
};

/* 15 core verified hubs with distinct real-world housing & appliance-usage context */
const CORE_HUB_PROFILES = {
  Whitefield: {
    zone: "East Bengaluru",
    nearby: ["Marathahalli", "Bellandur", "Indiranagar", "HSR Layout"],
    context: "Whitefield mixes large gated apartment towers, villa enclaves, and compact studio flats near IT corridors. High-rise borewell water hardness frequently affects washing machine inlet screens and geyser/drain paths, while heavy daytime sun exposure increases split AC coil load in glass-heavy apartments.",
    homePattern: "High-rise gated communities, villa kitchens, and IT-corridor rental apartments"
  },
  Indiranagar: {
    zone: "Central Bengaluru",
    nearby: ["Koramangala", "Marathahalli", "Bellandur", "Malleshwaram"],
    context: "Indiranagar combines independent heritage bungalows, renovated builder floors, and boutique apartment blocks. Tight modular kitchen niches make clean ventilation around refrigerators and safe built-in microwave removal especially important during doorstep diagnosis.",
    homePattern: "Independent homes, renovated builder floors, and compact modular kitchens"
  },
  Marathahalli: {
    zone: "East Bengaluru",
    nearby: ["Whitefield", "Bellandur", "Indiranagar", "HSR Layout"],
    context: "Marathahalli's Outer Ring Road apartments and shared residences see steady year-round demand for washing machines, double-door refrigerators, and split ACs. Road dust along major corridors often clogs AC filters and outdoor condensers earlier than expected.",
    homePattern: "ORR apartment complexes, family flats, and shared urban residences"
  },
  Koramangala: {
    zone: "South Bengaluru",
    nearby: ["HSR Layout", "BTM Layout", "Indiranagar", "Bellandur"],
    context: "Koramangala spans residential layouts, duplex homes, and compact studios across busy blocks. Consistent cooling for refrigerators, reliable front-load washers, and quiet Smart TV diagnostics are frequent household priorities across mixed-age wiring setups.",
    homePattern: "Residential block homes, duplexes, and studio/family apartments"
  },
  "HSR Layout": {
    zone: "South Bengaluru",
    nearby: ["Koramangala", "BTM Layout", "Bellandur", "Electronic City"],
    context: "HSR Layout features wide residential sectors with independent houses, multi-storey flats, and modern modular kitchens. Hard-water deposits on washer inlet meshes, inverter voltage swings on refrigerators, and routine pre-summer split AC servicing are common service calls.",
    homePattern: "Planned residential sectors, independent homes, and modern flats"
  },
  "Electronic City": {
    zone: "South-East Bengaluru",
    nearby: ["HSR Layout", "BTM Layout", "JP Nagar", "Koramangala"],
    context: "Across Electronic City's residential townships and apartment clusters, families rely heavily on daily-run washing machines, frost-free refrigerators, and inverter ACs. Thorough electrical testing before quoting helps avoid repeat trips for power-fluctuation faults.",
    homePattern: "Township apartments, family flats, and South-East commuter homes"
  },
  "HBR Layout": {
    zone: "North Bengaluru",
    nearby: ["Hebbal", "Yelahanka", "Indiranagar", "Malleshwaram"],
    context: "HBR Layout serves North Bengaluru families living in independent houses, duplexes, and mid-rise apartments. Routine AC coil washes ahead of warm afternoons, refrigerator defrost checks, and washer drain-pump servicing keep busy households running smoothly.",
    homePattern: "Independent family houses, duplexes, and mid-rise North Bengaluru flats"
  },
  Bellandur: {
    zone: "East Bengaluru",
    nearby: ["Marathahalli", "HSR Layout", "Whitefield", "Koramangala"],
    context: "Bellandur's lakeside apartment communities and gated towers run high-capacity front-load washers, side-by-side fridges, and multiple split ACs. Moisture and fine dust make drain-line flushing, gasket inspection, and capacitor checks vital before summer.",
    homePattern: "Large gated apartment societies and multi-AC family homes"
  },
  "BTM Layout": {
    zone: "South Bengaluru",
    nearby: ["Koramangala", "HSR Layout", "Jayanagar", "JP Nagar"],
    context: "BTM Layout covers high-density family apartments, independent floors, and PG/shared setups. Compact utility balconies mean front-load vibration leveling, drain-hose routing, and clean drop-cloth workspace handling matter on every visit.",
    homePattern: "Family apartments, independent floors, and compact utility spaces"
  },
  Jayanagar: {
    zone: "South Bengaluru",
    nearby: ["JP Nagar", "BTM Layout", "Koramangala", "Rajajinagar"],
    context: "Jayanagar's established blocks combine long-owned family residences and modern redeveloped apartments. Homes here often own a mix of newer inverter units alongside older dependable models where honest repair-vs-replace guidance genuinely helps.",
    homePattern: "Established residential blocks, heritage homes, and redeveloped flats"
  },
  "JP Nagar": {
    zone: "South Bengaluru",
    nearby: ["Jayanagar", "BTM Layout", "HSR Layout", "Electronic City"],
    context: "JP Nagar stretches from older quiet phases to newer high-rise gated societies. Doorstep diagnosis covers both older direct-cool/semi-automatic appliances and modern inverter frost-free, front-load, and Smart TV systems.",
    homePattern: "Mix of quiet independent phases and newer gated residential towers"
  },
  Hebbal: {
    zone: "North Bengaluru",
    nearby: ["HBR Layout", "Yelahanka", "Malleshwaram", "Rajajinagar"],
    context: "Hebbal connects airport-corridor apartments and established residential neighbourhoods. Warm afternoon exposure and outdoor dust affect split AC heat rejection, making airflow and capacitor checks essential before recommending refrigerant work.",
    homePattern: "Airport-corridor high-rises and established North Bengaluru layouts"
  },
  Yelahanka: {
    zone: "North Bengaluru",
    nearby: ["Hebbal", "HBR Layout", "Malleshwaram", "Rajajinagar"],
    context: "Yelahanka includes spacious New Town layouts, villa plots, and township apartments. Longer travel distances make thorough first-visit multimeter testing and upfront model/issue checks especially helpful for getting repairs resolved efficiently.",
    homePattern: "Spacious New Town layouts, villas, and township apartment blocks"
  },
  Malleshwaram: {
    zone: "West Bengaluru",
    nearby: ["Rajajinagar", "Hebbal", "Indiranagar", "Jayanagar"],
    context: "Malleshwaram blends classic independent homes with newly built boutique apartments. Older electrical earthing and line-voltage shifts can stress microwave fuses, TV power boards, and refrigerator start relays—checked cleanly before any replacement.",
    homePattern: "Classic independent homes, corner plots, and boutique apartment builds"
  },
  Rajajinagar: {
    zone: "West Bengaluru",
    nearby: ["Malleshwaram", "Jayanagar", "Indiranagar", "Hebbal"],
    context: "Rajajinagar's residential blocks and modern towers run high-use kitchen and laundry setups year-round. Transparent fixed quotes and honest spare-part options let families decide calmly whether to repair or upgrade.",
    homePattern: "Established West Bengaluru residential blocks and contemporary towers"
  }
};

/* Deduplicate primary zone assignment across all 178 unique localities */
function buildLocalityInventory() {
  const seen = new Set();
  const list = [];
  for (const [zone, areas] of Object.entries(ZONE_LOCALITIES)) {
    for (const name of areas) {
      if (seen.has(name)) continue;
      seen.add(name);
      const slug = slugify(name);
      const profile = CORE_HUB_PROFILES[name] || null;
      list.push({
        name,
        slug,
        zone: profile ? profile.zone : zone,
        allZones: Object.entries(ZONE_LOCALITIES)
          .filter(([, arr]) => arr.includes(name))
          .map(([z]) => z),
        isCoreHub: Boolean(profile),
        nearby: profile ? profile.nearby : [],
        context: profile ? profile.context : null,
        homePattern: profile ? profile.homePattern : null,
        status: profile ? "published" : "needs_review",
        availableServices: SERVICES.map((s) => s.id),
        lastMod: LAST_MOD
      });
    }
  }
  return list;
}

const LOCALITY_INVENTORY = buildLocalityInventory();
const CORE_HUBS = LOCALITY_INVENTORY.filter((l) => l.isCoreHub);

function makeServiceLocalityPath(serviceId, localitySlug) {
  return `/${serviceId}-repair-${localitySlug}/`;
}

function buildServiceLocalityPages() {
  const pages = [];
  for (const service of SERVICES) {
    for (const loc of CORE_HUBS) {
      const cleanSvc = service.id === "tv" ? "TV" : service.id === "ac" ? "AC" : service.shortName;
      pages.push({
        key: `${service.id}:${loc.slug}`,
        serviceId: service.id,
        serviceName: service.name,
        serviceShort: cleanSvc,
        servicePath: service.path,
        localityName: loc.name,
        localitySlug: loc.slug,
        zone: loc.zone,
        nearby: loc.nearby,
        context: loc.context,
        homePattern: loc.homePattern,
        path: makeServiceLocalityPath(service.id, loc.slug),
        targetKeyword: `${cleanSvc} Repair ${loc.name}`,
        title: `${cleanSvc} Repair in ${loc.name}, Bengaluru | Worldwide Services`,
        description: `Looking for ${cleanSvc.toLowerCase()} repair in ${loc.name}, Bengaluru? Explore doorstep diagnostics, common faults, flat ₹299 visit, and 6-month warranty with Worldwide Services.`,
        h1: `${cleanSvc} Repair in ${loc.name}, Bengaluru`,
        status: "published",
        lastMod: LAST_MOD
      });
    }
  }
  return pages;
}

const PUBLISHED_SERVICE_LOCALITIES = buildServiceLocalityPages();

function getPublishedLocalitiesByService(serviceId) {
  return PUBLISHED_SERVICE_LOCALITIES.filter((p) => p.serviceId === serviceId);
}

module.exports = {
  ZONE_LOCALITIES,
  LOCALITY_INVENTORY,
  CORE_HUBS,
  PUBLISHED_SERVICE_LOCALITIES,
  getPublishedLocalitiesByService,
  makeServiceLocalityPath
};
