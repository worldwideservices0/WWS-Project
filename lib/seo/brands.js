/* ==========================================================================
   Worldwide Services — Complete Brand Inventory & Verified Brand Profiles
   Retains EVERY SINGLE brand supplied in Phase 4 across all 5 categories.
   - Verified brands from existing WWS_DATA.brands (published = true) get rich,
     brand-and-category-specific technical content.
   - Unverified brands remain in status "needs_business_verification".
   - Variants / sub-brands / duplicates are flagged "variant_review" so no
     misleading duplicate pages are published.
   - NEVER claims manufacturer authorization or official service-centre status.
   ========================================================================== */
"use strict";

const { LAST_MOD, slugify } = require("./constants");
const { SERVICES } = require("./services");

/* Exact supplied brand inventories from Phase 4 — zero omissions */
const RAW_BRAND_LISTS = {
  refrigerator: [
    "Samsung", "LG", "Whirlpool", "Godrej", "Haier", "Bosch", "Panasonic", "Voltas", "IFB", "Hitachi",
    "Siemens", "Electrolux", "Kelvinator", "Hisense", "Midea", "Liebherr", "Toshiba", "Sharp", "Beko", "Videocon",
    "Onida", "Lloyd", "Mitashi", "Sansui", "Daewoo", "Maytag", "Frigidaire", "GE Appliances", "KitchenAid", "Kenmore",
    "Sub-Zero", "Smeg", "Gorenje", "Haier Thermocool", "Vestfrost", "Fujitsu General", "Croma", "AmazonBasics", "Blue Star", "Carrier"
  ],
  "washing-machine": [
    "Samsung", "LG", "Whirlpool", "IFB", "Bosch", "Haier", "Godrej", "Panasonic", "Siemens", "Voltas",
    "Electrolux", "Midea", "Lloyd", "Onida", "BPL", "Kelvinator", "Toshiba", "Hisense", "Videocon", "Mitashi",
    "Sansui", "Daewoo", "Maytag", "GE Appliances", "Frigidaire", "Kenmore", "AEG", "Miele", "Beko", "Candy",
    "Hoover", "Zanussi", "Gorenje", "Fisher & Paykel", "Speed Queen", "Admiral", "Amana", "White-Westinghouse", "Croma", "AmazonBasics"
  ],
  ac: [
    "Daikin", "Voltas", "LG", "Samsung", "Blue Star", "Hitachi", "Carrier", "Panasonic", "Whirlpool", "Godrej",
    "Haier", "Lloyd", "Mitsubishi Electric", "Mitsubishi Heavy Industries", "Toshiba", "O General", "Hisense", "Onida", "Midea", "Trane",
    "Fujitsu", "Gree", "York", "Johnson Controls", "Rheem", "Goodman", "Amana", "Lennox", "Bryant", "Friedrich",
    "American Standard", "Samsung WindFree", "Electrolux", "Bosch", "Siemens", "Kelvinator", "Kenstar", "Cruise", "Cruise AC", "MarQ",
    "Croma", "AmazonBasics", "Toshiba Carrier", "Sanyo", "Sharp", "AUX", "Haier MRV", "Hitachi Cooling & Heating", "Blue Star VRF", "Panasonic Miraie"
  ],
  microwave: [
    "LG", "Samsung", "IFB", "Whirlpool", "Panasonic", "Bosch", "Godrej", "Haier", "Siemens", "Electrolux",
    "Morphy Richards", "Bajaj", "Glen", "Sharp", "Midea", "Toshiba", "Prestige", "Kenstar", "Voltas", "Onida",
    "BPL", "Croma", "AmazonBasics", "Black+Decker", "Inalsa", "Usha", "Havells", "Sanyo", "Daewoo", "Moulinex",
    "Russell Hobbs", "DeLonghi", "KitchenAid", "Smeg", "Candy", "Hoover", "Beko", "Teka", "Faber", "Kaff",
    "Fisher & Paykel", "Viking", "JennAir", "Frigidaire", "GE Appliances"
  ],
  tv: [
    "Samsung", "LG", "Sony", "Xiaomi", "OnePlus", "TCL", "Hisense", "Panasonic", "Haier", "Philips",
    "Toshiba", "Vu", "Thomson", "Kodak", "Motorola", "Acer", "Onida", "BPL", "Realme", "Sansui",
    "Sharp", "Blaupunkt", "Nokia", "iFFALCON", "Infinix", "Micromax", "Videocon", "Lloyd", "Mitashi", "CloudWalker",
    "Daiwa", "Kevin", "Croma", "AmazonBasics", "Westinghouse", "JVC", "Sanyo", "Hitachi", "Akai", "Panasonic Viera",
    "Grundig", "Thomson RCA", "Insignia", "Vizio", "Hisense Toshiba", "Skyworth", "Changhong", "Haier LE", "Metz", "Loewe",
    "Bang & Olufsen", "Sharp Aquos", "Element", "Polaroid", "Magnavox", "RCA", "Telefunken", "Vestel", "Blaupunkt Germany", "Bush"
  ]
};

/* Sub-brands, product lines, or duplicate aliases flagged for editorial review */
const VARIANT_FLAGS = {
  "refrigerator:Haier Thermocool": "Sub-brand variant of Haier — review before creating separate URL",
  "ac:Samsung WindFree": "Product line under Samsung AC — merge into /samsung-ac-repair-bangalore/ instead of duplicating",
  "ac:Cruise AC": "Duplicate naming variant of Cruise AC brand",
  "ac:Toshiba Carrier": "Joint-venture / overlapping name with Toshiba and Carrier",
  "ac:Haier MRV": "Commercial VRF/MRV system variant under Haier — verify commercial scope",
  "ac:Hitachi Cooling & Heating": "Brand-division alias of Hitachi AC",
  "ac:Blue Star VRF": "Commercial VRF system line under Blue Star — verify commercial scope",
  "ac:Panasonic Miraie": "Smart platform line under Panasonic AC — merge into /panasonic-ac-repair-bangalore/",
  "tv:Panasonic Viera": "Legacy model line under Panasonic TV — merge into /panasonic-tv-repair-bangalore/",
  "tv:Thomson RCA": "Dual-brand variant overlapping Thomson and RCA",
  "tv:Hisense Toshiba": "Joint/overlapping naming variant of Hisense and Toshiba",
  "tv:Haier LE": "Model prefix variant under Haier TV",
  "tv:Sharp Aquos": "Model line under Sharp TV",
  "tv:Blaupunkt Germany": "Regional naming variant of Blaupunkt"
};

/* Unique, category-specific engineering profiles for VERIFIED published brand pages */
const BRAND_PROFILES = {
  // ---------------- REFRIGERATOR (12 published) ----------------
  "refrigerator:Samsung": {
    focus: "Digital Inverter single-door, double-door frost-free, convertible, and side-by-side cooling architectures",
    types: ["Single-door direct-cool", "Double-door frost-free & convertible", "Side-by-side & French-door models"],
    issues: [
      { title: "Upper freezer cold, lower fridge warm", detail: "Commonly tied to frosted evaporator ducts, defrost sensor drift, or a stalled evaporator fan behind the rear panel." },
      { title: "Convertible mode & display board faults", detail: "Voltage fluctuations can upset digital inverter control PCBs or temperature panel responsiveness." },
      { title: "Ice buildup & clogged defrost drain", detail: "Water pooling under vegetable bins usually points to a blocked drain funnel or weakened gasket seal." }
    ],
    faqNote: "We check Samsung digital inverter relays, thermistors, damper flaps, and sealed lines carefully before quoting any repair."
  },
  "refrigerator:LG": {
    focus: "Smart Inverter & Linear compressor configurations, multi-air-flow double-door, and side-by-side units",
    types: ["Direct-cool single-door", "Double-door Smart Inverter frost-free", "Side-by-side Door-in-Door & multi-door models"],
    issues: [
      { title: "Gradual cooling drop while compressor runs", detail: "Requires careful verification of inverter compressor output, condenser cleanliness, and sealed-system pressure." },
      { title: "Rear-panel fan noise or frosting", detail: "Ice creeping around evaporator blades signals a defrost heater, thermal fuse, or sensor issue." },
      { title: "Door gasket air leak & condensation", detail: "Humid Bengaluru kitchens accelerate moisture beading when magnetic seals lose compression." }
    ],
    faqNote: "Our independent diagnosis confirms whether an LG fridge fault is electrical, sensor-based, or sealed-system related before quoting."
  },
  "refrigerator:Whirlpool": {
    focus: "Intellifresh frost-free, Protton triple-door, and IceMagic direct-cool domestic refrigerators",
    types: ["Direct-cool single-door", "Double-door frost-free", "Triple-door Protton configurations"],
    issues: [
      { title: "Uneven cooling across three compartments", detail: "Air-damper positioning and defrost drain flow must be inspected across upper and lower bays." },
      { title: "Frequent relay clicking without cooling", detail: "A worn start relay or overload protector often mimics compressor failure and is checked first." },
      { title: "Excess ice around freezer evaporator", detail: "Checked via defrost timer/bimetal continuity and door-seal tightness." }
    ],
    faqNote: "We inspect Whirlpool relay kits, sensors, and frost channels cleanly without unnecessary gas top-ups."
  },
  "refrigerator:Godrej": {
    focus: "Edge single-door direct-cool and Eon double-door frost-free refrigerators common in Bengaluru homes",
    types: ["Single-door direct-cool", "Double-door frost-free", "Inverter compressor domestic models"],
    issues: [
      { title: "Chiller tray freezing solid or dripping", detail: "Mechanical thermostat calibration or defrost push-button switch wear often causes erratic cooling." },
      { title: "Low cooling after summer load spikes", detail: "Dusty rear condenser mesh and weak door seals raise runtime significantly." },
      { title: "Water overflow in rear compressor tray", detail: "Defrost drain blockages or cracked drip trays are traced directly." }
    ],
    faqNote: "Independent repair for out-of-warranty Godrej domestic refrigerators across supported Bengaluru localities."
  },
  "refrigerator:Haier": {
    focus: "Bottom-mount refrigerators, side-by-side inverter models, and compact single/double-door units",
    types: ["Bottom-mounted freezer models", "Double-door frost-free", "Side-by-side & compact single-door units"],
    issues: [
      { title: "Bottom freezer warm with weak airflow", detail: "Evaporator drain freeze-ups and fan motor stalls are frequent checks on bottom-mount layouts." },
      { title: "Control panel temperature reset loops", detail: "Door harness flex wires near the upper hinge and power boards are checked with a multimeter." },
      { title: "Condensation along cabinet frame", detail: "Inspect mullion seal alignment and gasket wear on multi-door doors." }
    ],
    faqNote: "We confirm part availability for Haier bottom-mount and side-by-side models before you approve work."
  },
  "refrigerator:Bosch": {
    focus: "Bottom-freezer frost-free, VitaFresh double-door, and built-in/freestanding European-style refrigerators",
    types: ["Freestanding double-door frost-free", "Bottom-freezer VitaFresh layouts", "Multi-door inverter units"],
    issues: [
      { title: "Fresh-zone vegetable drawer freezing or warming", detail: "Damper control motors and dedicated compartment NTC sensors are tested individually." },
      { title: "High-pitched fan whine or alarm chime", detail: "Door-ajar reed switches and evaporator fan clearances are inspected before opening panels." },
      { title: "Defrost cycle stalling in humid weather", detail: "Heater resistance, thermal limiter, and PCB drive outputs are checked systematically." }
    ],
    faqNote: "Independent diagnosis for Bosch refrigerators—spares options and warranties are explained clearly before repair."
  },
  "refrigerator:Panasonic": {
    focus: "Econavi inverter double-door, bottom-mount, and direct-cool family refrigerators",
    types: ["Single-door direct-cool", "Double-door inverter frost-free", "Bottom-freezer Econavi models"],
    issues: [
      { title: "Cooling fluctuates after power cuts", detail: "Sensor drift and inverter control protection locks require structured voltage and resistance checks." },
      { title: "Frost blockage inside multi-duct rear panel", detail: "Checked via defrost heater circuit and internal drain path clearing." },
      { title: "Rattling condenser tray or vibration", detail: "Cabinet leveling and fan shroud clearance restore quiet operation." }
    ],
    faqNote: "We diagnose Panasonic cooling and sensor faults independently across Bengaluru homes."
  },
  "refrigerator:Voltas": {
    focus: "Single-door direct-cool and double-door frost-free domestic units (including Beko joint models)",
    types: ["Single-door direct-cool", "Double-door frost-free", "Compact household units"],
    issues: [
      { title: "Cooling drops after prolonged runtime", detail: "Condenser ventilation, start relay integrity, and thermostat switching are checked first." },
      { title: "Drain tray leaks beneath crisper", detail: "Blocked defrost channel cleaning resolves most interior puddle complaints." },
      { title: "Door seal gap causing heavy frost", detail: "Gasket seating and hinge tilt are corrected during inspection." }
    ],
    faqNote: "Please share your Voltas/Voltas Beko model plate photo on enquiry so we check exact part fit."
  },
  "refrigerator:IFB": {
    focus: "Contemporary single- and double-door household refrigerators serviced with electrical and sensor checks",
    types: ["Single-door domestic models", "Double-door frost-free models"],
    issues: [
      { title: "Intermittent cooling or silent compressor", detail: "Tested via relay/overload assembly, thermostat reading, and mains supply stability." },
      { title: "Excess moisture around freezer compartment", detail: "Door seal inspection and defrost drain clearing help restore dry airflow." },
      { title: "Interior light or fan switch malfunction", detail: "Checked cleanly at the door plunger switch and wiring loom." }
    ],
    faqNote: "Independent repair enquiry—part availability is confirmed directly after inspecting your IFB unit."
  },
  "refrigerator:Hitachi": {
    focus: "Large-capacity double-door, French-door, and side-by-side inverter refrigerators",
    types: ["Double-door frost-free inverter", "Side-by-side inverter", "Multi-door & French-door configurations"],
    issues: [
      { title: "Dual-fan airflow imbalance between compartments", detail: "Independent freezer and fridge dampers/fans must be tested together." },
      { title: "Blinking LED diagnostic sequence", detail: "Exact fault interpretation depends on the specific Hitachi model series confirmed at inspection." },
      { title: "Ice-maker or drain freeze buildup", detail: "Checked safely without forcing plastic liners or water lines." }
    ],
    faqNote: "Share your Hitachi model sticker during booking so we can confirm component options upfront."
  },
  "refrigerator:Siemens": {
    focus: "Premium freestanding and bottom-freezer frost-free refrigerators with precision electronic controls",
    types: ["Bottom-freezer frost-free", "Double-door electronic control", "Side-by-side units (subject to part check)"],
    issues: [
      { title: "Temperature alarm or uneven crisper cooling", detail: "Internal thermistors and electronic damper actuators are verified using multimeter readings." },
      { title: "Defrost icing behind rear shroud", detail: "Heater element continuity and PCB relay switching are tested cleanly." },
      { title: "Cabinet noise or compressor cycling", detail: "Start control and fan clearance are checked before suggesting heavy parts." }
    ],
    faqNote: "Out-of-warranty independent service for Siemens refrigerators in supported Bengaluru areas."
  },
  "refrigerator:Electrolux": {
    focus: "Single-door, double-door frost-free, and older freestanding domestic refrigerators",
    types: ["Single-door direct-cool", "Double-door frost-free", "Side-by-side legacy units (part availability checked)"],
    issues: [
      { title: "Warm fridge despite normal freezer ice", detail: "Air duct blockage and defrost heater/timer faults are checked systematically." },
      { title: "Weak door magnetic seal", detail: "Realignment or matching gasket options are quoted after checking cabinet frame flatness." },
      { title: "Overheating side walls & start clicking", detail: "Condenser airflow clearance and compressor relay testing come first." }
    ],
    faqNote: "For older Electrolux models, spare-part availability is always verified openly before you commit to repair."
  },

  // ---------------- WASHING MACHINE (11 published) ----------------
  "washing-machine:Samsung": {
    focus: "Front-load EcoBubble, top-load wobble/magic-filter, and Digital Inverter automatic washers",
    types: ["Front-load fully automatic", "Top-load fully automatic", "Semi-automatic twin-tub models"],
    issues: [
      { title: "Drainage stoppages during rinse/spin", detail: "Lower pump filter debris, jammed impellers, and drain pump motor voltage are tested first." },
      { title: "Door latch refusing to lock or release", detail: "Door lock switch continuity and latch alignment prevent cycle starts until corrected." },
      { title: "Spin imbalance & drum vibration", detail: "Floor leveling, suspension rods/shocks, and load balance sensors are inspected together." }
    ],
    faqNote: "Display fault codes vary by Samsung series—we confirm the exact code against the machine label before quoting."
  },
  "washing-machine:LG": {
    focus: "Direct Drive front-load, Smart Inverter top-load, and semi-automatic washers widely used in Bengaluru",
    types: ["Front-load Direct Drive automatic", "Top-load Smart Inverter", "Semi-automatic washers"],
    issues: [
      { title: "Water trapped inside drum after wash", detail: "Drain filter cleaning, hose height check, and drain pump motor testing pinpoint the cause." },
      { title: "Drum not rotating smoothly or jerky start", detail: "Hall/RPM sensor signals, motor wiring, and door interlock feedback are checked accurately." },
      { title: "Slow fill & hard-water scale", detail: "Inlet valve mesh clogging from borewell water is cleared and solenoid coils tested." }
    ],
    faqNote: "Independent repair for out-of-warranty LG washers with upfront fixed quotes."
  },
  "washing-machine:Whirlpool": {
    focus: "Top-load automatic, front-load, and Ace semi-automatic washing machines",
    types: ["Top-load fully automatic", "Front-load automatic", "Semi-automatic twin-tub models"],
    issues: [
      { title: "Slow fill or inlet timeout", detail: "Low overhead tank pressure and mineral-blocked inlet strainers are checked alongside solenoid coils." },
      { title: "Agitator / pulsator slipping or grinding", detail: "Clutch assembly, gearbox noise, and belt condition are inspected on top-load and semi units." },
      { title: "Long drain or spinning failure", detail: "Lid switch interlock, drain motor/pump, and hose kinks are checked step by step." }
    ],
    faqNote: "We diagnose Whirlpool mechanical and electronic faults plainly before recommending part swaps."
  },
  "washing-machine:IFB": {
    focus: "Front-load Cradle Wash, Senator/Eva series, and top-load fully automatic washing machines",
    types: ["Front-load fully automatic", "Top-load fully automatic", "In-built heater models"],
    issues: [
      { title: "Heavy banging or bearing noise in spin", detail: "Shock absorbers, drum spider condition, and floor leveling are evaluated carefully." },
      { title: "Door lock failure & water inlet delays", detail: "Thermal door interlocks and hard-water scaled inlet solenoid screens are common wear items." },
      { title: "Drain pump buzz without emptying", detail: "Pump impeller obstruction and motor winding resistance are tested cleanly." }
    ],
    faqNote: "Our independent diagnosis covers out-of-warranty IFB front-load and top-load washers across Bengaluru."
  },
  "washing-machine:Bosch": {
    focus: "Front-load EcoSilence Drive, Serie 4/6/8 washers, and compact top-load automatics",
    types: ["Front-load fully automatic", "High-spin inverter front-load models", "Top-load models (where supported)"],
    issues: [
      { title: "Pump trap blockage halting final spin", detail: "Emergency drain clearing, impeller spin test, and pump coil checks come first." },
      { title: "Door lock refusing to release at end", detail: "Electronic door lock switch and residual water sensor readings are verified carefully." },
      { title: "Slow intake / AquaStop valve sensitivity", detail: "Inlet screen buildup and supply tap pressure are checked before replacing valves." }
    ],
    faqNote: "We clearly distinguish genuine vs compatible spare options (where available) before any Bosch repair starts."
  },
  "washing-machine:Haier": {
    focus: "Top-load Oceanus wave, front-load direct-motion, and semi-automatic washers",
    types: ["Front-load fully automatic", "Top-load fully automatic", "Semi-automatic twin-tub"],
    issues: [
      { title: "Spin cycle stopping mid-way", detail: "Lid/door safety switch and suspension rod tilt are tested for imbalance triggers." },
      { title: "Water draining slowly or backing up", detail: "Lint trap cleaning and drain motor checks restore full flow." },
      { title: "Control panel dead or unresponsive", detail: "Mains socket, surge-damaged PCB power section, and connector moisture are inspected." }
    ],
    faqNote: "Out-of-warranty independent service across supported Bengaluru zones."
  },
  "washing-machine:Godrej": {
    focus: "Top-load Edge/Eon fully automatic, front-load, and semi-automatic washers",
    types: ["Top-load fully automatic", "Semi-automatic twin-tub", "Front-load models"],
    issues: [
      { title: "Spin tub humming without turning", detail: "Checked via capacitor rating, lid switch contact, and belt tension." },
      { title: "Weak inlet flow in hard-water areas", detail: "Mineral scale flushed from hose mesh and solenoid coils tested." },
      { title: "Drain valve leaking water continuously", detail: "Drain rubber bellow debris and pull-cable alignment are cleaned and reset." }
    ],
    faqNote: "Simple honest quotes on Godrej domestic washer repairs with a 6-month written warranty."
  },
  "washing-machine:Panasonic": {
    focus: "Top-load Econavi, front-load automatic, and semi-automatic household washing machines",
    types: ["Top-load fully automatic", "Front-load fully automatic", "Semi-automatic models"],
    issues: [
      { title: "Drum imbalance interrupting high spin", detail: "Suspension rods and feet leveling are inspected before quoting motor or board parts." },
      { title: "Drainage delay & foam residue buildup", detail: "Internal pump trap clearing and drain hose routing are verified." },
      { title: "Touch button / display moisture glitches", detail: "Control fascia and ribbon connectors are tested carefully." }
    ],
    faqNote: "Independent repair enquiry for Panasonic washing machines in Bengaluru."
  },
  "washing-machine:Siemens": {
    focus: "Front-load iQdrive precision washers used in apartments and villas across Bengaluru",
    types: ["Front-load iQdrive fully automatic", "Washer-dryer configurations (fault checked individually)"],
    issues: [
      { title: "Drain pump stall & spin lockout", detail: "Checked through front service flap drain, impeller inspection, and pump voltage test." },
      { title: "Door interlock & rubber gasket leaks", detail: "Door seal wear and electronic lock engagement are diagnosed without forcing hinges." },
      { title: "High-speed drum vibration or bearing hum", detail: "Shock dampers and bearing play are inspected accurately before quoting." }
    ],
    faqNote: "Independent out-of-warranty inspection; part options are explained before approval."
  },
  "washing-machine:Voltas": {
    focus: "Voltas and Voltas Beko top-load, front-load, and semi-automatic washing machines",
    types: ["Front-load fully automatic", "Top-load fully automatic", "Semi-automatic models"],
    issues: [
      { title: "Not filling water at wash start", detail: "Inlet screen clearing, tap pressure check, and solenoid testing resolve most intake delays." },
      { title: "Excess vibration or squealing belt", detail: "Feet leveling, belt tension, and damper health are checked together." },
      { title: "Drainage valve stuck open or blocked", detail: "Lint removal and drain motor/bellow inspection restore normal cycles." }
    ],
    faqNote: "Share the Voltas / Voltas Beko model plate during booking to speed up part verification."
  },
  "washing-machine:Electrolux": {
    focus: "Front-load inverter and legacy top-load/automatic washers",
    types: ["Front-load fully automatic", "Top-load automatic (subject to part availability)"],
    issues: [
      { title: "Door stays locked after wash cycle", detail: "Drain clearance check and thermal door lock continuity testing pinpoint the latch issue." },
      { title: "Detergent tray / boot leakage", detail: "Hose clamps, dispenser blockage, and front rubber gasket seams are inspected." },
      { title: "Drum motor failing to spin under load", detail: "Carbon brushes, belt, or tachogenerator signals are tested cleanly." }
    ],
    faqNote: "For older Electrolux washers, spare-part availability is confirmed honestly before proceeding."
  },

  // ---------------- AC (11 published) ----------------
  "ac:Daikin": {
    focus: "Split inverter, non-inverter, and high-efficiency cooling units",
    types: ["Split inverter AC", "Split non-inverter AC", "Preventive foam-jet servicing"],
    issues: [
      { title: "Weak cooling despite outdoor fan spinning", detail: "Coils, airflow delta, thermistor readings, and sealed-system pressure are checked—never assuming gas fill blindly." },
      { title: "Blinking LED / indoor-outdoor link faults", detail: "Signal cable continuity, outdoor PCB moisture, and voltage drop are verified carefully." },
      { title: "Indoor drain tray overflow", detail: "Condensate drain clearing and unit level correction resolve most wall drips." }
    ],
    faqNote: "We diagnose Daikin AC units independently with leak checks performed prior to any refrigerant charging."
  },
  "ac:Voltas": {
    focus: "Adjustable inverter split, fixed-speed split, and window air conditioners",
    types: ["Split inverter AC", "Split non-inverter AC", "Window AC units"],
    issues: [
      { title: "Outdoor unit hums without spinning", detail: "Weak run capacitor, seized fan bearings, or thermal overload cutouts are checked first." },
      { title: "Dust-choked fins causing hot air", detail: "Protective jacket foam-jet cleaning restores cooling and eases compressor load." },
      { title: "Water dripping inside room", detail: "Drain pan algae buildup, tilted mounting plate, or iced coils are resolved directly." }
    ],
    faqNote: "Independent repair and servicing for out-of-warranty Voltas split and window ACs."
  },
  "ac:LG": {
    focus: "Dual Inverter split ACs, non-inverter splits, and window units",
    types: ["Dual Inverter split AC", "Fixed-speed split AC", "Window AC units"],
    issues: [
      { title: "Communication error / blinking indicator", detail: "Signal wiring, indoor sensor resistance, and outdoor inverter PCB health are tested systematically." },
      { title: "Low cooling & frost on copper line", detail: "Filter/coil airflow and pressure diagnostics isolate blockage vs true refrigerant leak." },
      { title: "Drainage leak or blower odour", detail: "Blower wheel foam-jet wash and drain pipe flushing refresh airflow." }
    ],
    faqNote: "Refrigerant is never topped up blindly on LG units—leaks are located and sealed before recharging."
  },
  "ac:Samsung": {
    focus: "Inverter split ACs (including WindFree indoor designs) and non-inverter wall units",
    types: ["Split inverter AC (including WindFree line)", "Split non-inverter AC", "Preventive coil servicing"],
    issues: [
      { title: "Fine-hole louver dust & uneven airflow", detail: "Gentle protective-jacket coil and filter servicing clears micro-louver buildup safely." },
      { title: "Outdoor condenser stalling on hot afternoons", detail: "Capacitor health, fan motor signals, and condenser fin airflow are verified." },
      { title: "Sensor & PCB voltage-surge lockouts", detail: "Thermistor values and PCB supply rails are checked before quoting replacements." }
    ],
    faqNote: "Covers Samsung split and WindFree product lines under one honest independent repair page."
  },
  "ac:Blue Star": {
    focus: "Residential split inverter, fixed-speed split, and window ACs",
    types: ["Split inverter AC", "Split non-inverter AC", "Window AC units"],
    issues: [
      { title: "Room takes long to reach set temperature", detail: "Evaporator dust load, outdoor condenser heat rejection, and airflow checks precede any gas discussion." },
      { title: "Drain pipe backflow & water stains", detail: "Flushed condensate piping and re-checked indoor wall tilt fix recurring leaks." },
      { title: "Fan capacitor & relay faults", detail: "Electrical testing isolates low-cost capacitor/relay failures from compressor problems." }
    ],
    faqNote: "Residential split and window units supported; commercial VRF enquiries are assessed separately."
  },
  "ac:Hitachi": {
    focus: "Expandable inverter split ACs, non-inverter splits, and window ACs",
    types: ["Split inverter AC", "Fixed-speed split AC", "Window AC units"],
    issues: [
      { title: "Auto-clean / filter alert blinking", detail: "Dust filters, evaporator fins, and coil thermistors are inspected carefully." },
      { title: "Reduced cooling with warm outdoor exhaust", detail: "Tested via airflow delta, capacitor rating, and leak check only when pressure reads low." },
      { title: "Indoor blower rattle or hum", detail: "Blower wheel dust imbalance and bearing play are cleaned and corrected." }
    ],
    faqNote: "Independent diagnosis for out-of-warranty Hitachi Cooling & Heating residential ACs."
  },
  "ac:Carrier": {
    focus: "Inverter split, fixed-speed split, and window air conditioners",
    types: ["Split inverter AC", "Split non-inverter AC", "Window AC units"],
    issues: [
      { title: "Outdoor compressor trips after short run", detail: "Capacitor value, outdoor condenser cleanliness, and line voltage are checked first." },
      { title: "Water dripping at louver corner", detail: "Drain pan clearing and pipe slope check stop interior wall seepage." },
      { title: "Poor cooling from dirty coils", detail: "Foam-jet deep coil cleaning restores performance without unnecessary gas refills." }
    ],
    faqNote: "Verified independent service across Bengaluru for residential Carrier AC models."
  },
  "ac:Panasonic": {
    focus: "Smart inverter split ACs (including Miraie-enabled models), fixed-speed splits, and window units",
    types: ["Split inverter AC (incl. Miraie models)", "Non-inverter split AC", "Window AC units"],
    issues: [
      { title: "Smart timer/error LED blinking", detail: "Thermistor sensors, communication cables, and PCB voltage rails are inspected methodically." },
      { title: "Weak cooling & high electricity draw", detail: "Coil foam wash and outdoor condenser rinsing restore heat exchange quickly." },
      { title: "Drain tray blockage", detail: "Condensate flushing clears stagnant water and reduces musty odour." }
    ],
    faqNote: "Covers standard and Miraie-enabled Panasonic residential ACs without duplicate doorway pages."
  },
  "ac:Whirlpool": {
    focus: "3D Cool / inverter split and non-inverter window air conditioners",
    types: ["Split inverter AC", "Split non-inverter AC", "Window AC units"],
    issues: [
      { title: "Inadequate cooling despite running blower", detail: "Air filters, fan speed, capacitor rating, and coil frosting are verified sequentially." },
      { title: "Outdoor fan failure or buzzing", detail: "Start/run capacitor and motor winding continuity checks pinpoint the exact part." },
      { title: "Condensate leakage on indoor wall", detail: "Drain pipe cleaning and mounting level adjustments prevent repeat drips." }
    ],
    faqNote: "Transparent quote approved before any Whirlpool AC repair or cleaning begins."
  },
  "ac:Godrej": {
    focus: "Inverter split ACs, non-inverter wall splits, and compact window units",
    types: ["Split inverter AC", "Split non-inverter AC", "Window AC units"],
    issues: [
      { title: "Reduced airflow & coil dust", detail: "Deep cleaning with protective drain jacket restores cooling output safely." },
      { title: "Breaker tripping on startup", detail: "MCB/isolator wiring, capacitor shorting, and compressor insulation are checked safely." },
      { title: "Leaking drain line", detail: "Clearing biofilm plugs stops interior drips during humid Bengaluru evenings." }
    ],
    faqNote: "Independent out-of-warranty repair for residential Godrej air conditioners."
  },
  "ac:Haier": {
    focus: "Split inverter and fixed-speed air conditioners including self-clean models",
    types: ["Split inverter AC", "Split non-inverter AC", "Preventive foam-jet service"],
    issues: [
      { title: "Self-clean cycle leaves odour or drips", detail: "Deep coil and drain-tray cleaning clears trapped dust that auto-clean cycles miss." },
      { title: "Warm air from indoor vents", detail: "Pressure, sensor, and capacitor checks identify real cause before discussing gas." },
      { title: "Outdoor unit noise", detail: "Mounting pads, fan blade balance, and loose cabinet panels are secured." }
    ],
    faqNote: "Fixed quote confirmed before work begins; 6-month written warranty on repairs."
  },

  // ---------------- MICROWAVE (10 published) ----------------
  "microwave:LG": {
    focus: "Solo, grill, and NeoChef / charcoal convection microwave ovens",
    types: ["Solo microwave ovens", "Grill microwave ovens", "Convection & Smart Inverter models"],
    issues: [
      { title: "Runs and rotates without heating", detail: "Safe capacitor discharge precedes testing of HV fuse, diode, transformer, and magnetron." },
      { title: "Touchpad keys stopping response", detail: "Steam ingress under membrane panels and ribbon connectors are diagnosed carefully." },
      { title: "Internal sparking near side vent", detail: "Damaged waveguide mica sheet replacement prevents cavity scorching." }
    ],
    faqNote: "Safety reminder: never open the outer cover of an LG microwave yourself—high-voltage parts stay charged when unplugged."
  },
  "microwave:Samsung": {
    focus: "Solo, grill, and ceramic-cavity convection microwave ovens",
    types: ["Solo microwave ovens", "Grill microwave ovens", "Convection microwave ovens"],
    issues: [
      { title: "No heating despite normal timer & light", detail: "HV protection components, diode, and magnetron circuit are tested by trained technicians." },
      { title: "Door latch / micro-switch lockout", detail: "Interlock switches are tested strictly to manufacturer safety logic—never bypassed." },
      { title: "Stuck glass tray coupler", detail: "Worn turntable coupler wheels or stalled synchronous motors are replaced cleanly." }
    ],
    faqNote: "High-voltage diagnostics done safely at home with fixed quote approval before part replacement."
  },
  "microwave:IFB": {
    focus: "20L–30L solo, grill, and popular rotisserie convection microwave ovens",
    types: ["Solo microwave ovens", "Grill microwave ovens", "Convection microwave ovens"],
    issues: [
      { title: "Unit lights up & spins, food stays cold", detail: "HV diode, fuse, capacitor, and thermal cutout checks isolate exact failed component." },
      { title: "Keypad unresponsive or auto-beeping", detail: "Worn tactile/membrane touch panels are tested alongside control board signals." },
      { title: "Crackling / sparking inside cavity", detail: "Waveguide mica plate damage and grease buildup are inspected immediately." }
    ],
    faqNote: "Stop running any sparking IFB microwave immediately and book professional inspection."
  },
  "microwave:Whirlpool": {
    focus: "Magicook solo, grill, and convection microwave ovens",
    types: ["Solo microwave ovens", "Grill microwave ovens", "Convection microwave ovens"],
    issues: [
      { title: "Zero heat during microwave mode", detail: "Tested via structured HV stage inspection with safety discharge procedures." },
      { title: "Turntable stops rotating mid-cycle", detail: "Roller ring alignment, coupler wear, and turntable motor continuity are checked." },
      { title: "No power / fuse blowing on door close", detail: "Door safety interlock micro-switches and mains cord are tested accurately." }
    ],
    faqNote: "Professional diagnosis keeps microwave door safety switches properly calibrated."
  },
  "microwave:Panasonic": {
    focus: "Solo, grill, and convection microwave ovens including inverter heating models",
    types: ["Solo microwave ovens", "Grill microwave ovens", "Convection & inverter models"],
    issues: [
      { title: "Stops after seconds with no heat", detail: "Inverter power board faults vs cavity thermal cutout triggers are isolated carefully." },
      { title: "Sparking behind side waveguide cover", detail: "Burnt mica cover inspection and replacement safeguard the magnetron." },
      { title: "Dim display or non-working rotary dial", detail: "Control board solder joints and encoder switch contacts are tested." }
    ],
    faqNote: "Always keep the outer casing sealed and let trained technicians handle internal microwave faults."
  },
  "microwave:Bosch": {
    focus: "Countertop and accessible built-in convection/solo microwave units",
    types: ["Solo & grill microwave ovens", "Convection models", "Built-in models (subject to safe access)"],
    issues: [
      { title: "Heating stops mid-cycle", detail: "Thermal safety cutouts, cooling fan rotation, and HV stage components are verified." },
      { title: "Door latch / sensor error", detail: "Precision door interlock switches and latch spring geometry are checked safely." },
      { title: "Touch fascia unresponsiveness", detail: "Control board rails and ribbon interfaces are tested cleanly." }
    ],
    faqNote: "Spare-part options and lead times for Bosch built-in units are confirmed upfront before approval."
  },
  "microwave:Godrej": {
    focus: "Household solo, grill, and convection microwave ovens",
    types: ["Solo microwave ovens", "Grill microwave ovens", "Convection microwave ovens"],
    issues: [
      { title: "Cold food despite rotating tray", detail: "HV fuse, diode, capacitor, and magnetron continuity checks isolate the root cause." },
      { title: "Stuck buttons or buzzer silence", detail: "Membrane switch pad and PCB relay outputs are checked cleanly." },
      { title: "Loud vibration while heating", detail: "Cooling fan obstruction and transformer mounting are inspected safely." }
    ],
    faqNote: "Flat ₹299 doorstep diagnosis across Bengaluru, adjusted toward labour if approved."
  },
  "microwave:Haier": {
    focus: "Compact solo, grill, and convection domestic microwave ovens",
    types: ["Solo microwave ovens", "Grill microwave ovens", "Convection microwave ovens"],
    issues: [
      { title: "Heating drops out unexpectedly", detail: "HV stage components and thermal protection sensors tested after capacitor discharge." },
      { title: "Turntable wobbles or stops", detail: "Drive coupler and lower turntable motor checked accurately." },
      { title: "Door doesn't latch smoothly", detail: "Hinge hook alignment and safety interlock switches tested properly." }
    ],
    faqNote: "Never bypass a faulty door switch—all repairs undergo functional safety checks before handover."
  },
  "microwave:Siemens": {
    focus: "Modern countertop and accessible built-in microwave ovens",
    types: ["Solo & convection models", "Built-in microwave units (safe removal assessed on site)"],
    issues: [
      { title: "Intermittent power or error lockout", detail: "Thermal cutouts, mains filtering, and control PCB signals are checked systematically." },
      { title: "No heat output in microwave mode", detail: "High-voltage circuit testing done strictly by trained staff." },
      { title: "Vent fan rattle / delayed shutoff", detail: "Cavity cooling fan airflow and temperature sensor operation are verified." }
    ],
    faqNote: "Part availability for Siemens appliances is confirmed transparently after diagnosis."
  },
  "microwave:Electrolux": {
    focus: "Household solo, grill, and convection microwave ovens",
    types: ["Solo microwave ovens", "Grill & convection ovens"],
    issues: [
      { title: "Runs quietly without warming food", detail: "HV diode/capacitor/magnetron testing pinpoints the exact stage failure." },
      { title: "Damaged waveguide mica sparking", detail: "Waveguide aperture inspection ensures cavity metal remains safe for continued use." },
      { title: "Control buttons failing to register", detail: "Ribbon seating and membrane panel continuity checked cleanly." }
    ],
    faqNote: "Independent repair enquiry—part stock is checked openly for older Electrolux microwave models."
  },

  // ---------------- TV (6 published) ----------------
  "tv:Samsung": {
    focus: "Crystal/4K LED, Smart TV (Tizen), and QLED electronic board & backlight diagnosis",
    types: ["Full HD & 4K LED TVs", "Smart TVs (Tizen OS)", "QLED & legacy LCD models (board/power checks)"],
    issues: [
      { title: "Sound plays clearly, screen stays black", detail: "LED backlight strip output and power-supply driver rails are verified before quoting." },
      { title: "Standby red light blinks / won't boot", detail: "Power board regulators and mainboard wake-up voltages are checked accurately." },
      { title: "HDMI 'No Signal' or app freezes", detail: "Port continuity, mainboard IC faults, and safe firmware checks are performed." }
    ],
    faqNote: "Cracked panel availability is never promised upfront—we inspect honestly and advise if repair vs replacement makes sense."
  },
  "tv:LG": {
    focus: "Full HD/4K LED, webOS Smart TVs, and supported LCD/OLED electronics",
    types: ["Full HD & 4K LED TVs", "webOS Smart TVs", "OLED/LCD electronics (case-by-case panel note)"],
    issues: [
      { title: "Bluish tint or dark patches on screen", detail: "Aged LED backlight strips often cause dim/tinted zones and are verified during inspection." },
      { title: "TV clicks on/off in standby loop", detail: "Power-supply capacitor aging and mainboard rail shorts are diagnosed directly." },
      { title: "Wi-Fi drop / HDMI handshake fault", detail: "Internal wireless module and HDMI port health are checked cleanly." }
    ],
    faqNote: "Flat ₹299 doorstep diagnosis includes clear advice on whether board/backlight repair beats buying a new screen."
  },
  "tv:Panasonic": {
    focus: "LED, Android/Google Smart TV, and Viera series television electronics",
    types: ["Full HD & 4K LED TVs", "Smart TVs & Viera product line", "LCD TVs (part stock checked)"],
    issues: [
      { title: "Blinking standby LED / no startup", detail: "Power-board rails and backlight protection circuits are inspected systematically." },
      { title: "No picture with working audio", detail: "T-Con signals and LED backlight driver voltage distinguish backlight vs panel issues." },
      { title: "Smart TV lag or logo hang", detail: "Software recovery and mainboard flash diagnostics evaluated honestly." }
    ],
    faqNote: "Covers standard and Viera-line Panasonic TVs under one clean, independent repair page."
  },
  "tv:Haier": {
    focus: "LED, Android/Google Smart TVs, and compact bedroom televisions",
    types: ["Full HD & 4K LED TVs", "Android / Google Smart TVs", "LE model series"],
    issues: [
      { title: "Stuck on Android/Haier boot logo", detail: "Firmware recovery is checked before quoting mainboard replacement." },
      { title: "Dark screen with audible sound", detail: "Backlight strips and driver output are measured carefully." },
      { title: "Remote IR or HDMI port fault", detail: "IR receiver board and input connector solder joints are inspected." }
    ],
    faqNote: "Independent repair enquiry for out-of-warranty Haier TVs across Bengaluru."
  },
  "tv:Onida": {
    focus: "LED, Smart TV, and Fire/Android-based household televisions",
    types: ["HD & Full HD LED TVs", "Smart TV models", "Older LCD TVs (part availability checked)"],
    issues: [
      { title: "Power board dead after voltage spike", detail: "Surge-affected power rails and standby circuits are checked with calibrated meters." },
      { title: "Dim display / backlight cutout", detail: "Backlight driver output and strip continuity are tested cleanly." },
      { title: "Vertical lines / distorted picture", detail: "LVDS flex cable & T-Con checks separate repairable faults from panel damage." }
    ],
    faqNote: "We never overpromise cracked panel replacement—only practical, economical TV fixes."
  },
  "tv:Hitachi": {
    focus: "LED and Smart TV electronics repaired with transparent board-level diagnosis",
    types: ["LED & Smart TVs", "LCD models (subject to part availability)"],
    issues: [
      { title: "No power / unresponsive standby light", detail: "Power supply capacitors, regulators, and mainboard startup lines are checked." },
      { title: "Audio present with dark picture", detail: "LED backlight rail testing isolates backlight failures accurately." },
      { title: "Input port & display ribbon checks", detail: "HDMI pins and T-Con cables are inspected carefully before quoting." }
    ],
    faqNote: "Spare-part availability for Hitachi TVs is always confirmed transparently after diagnosis."
  }
};

function makeBrandUrl(service, brandName) {
  const bSlug = slugify(brandName);
  return `/${bSlug}-${service.id}-repair-bangalore/`;
}

function buildBrandInventory() {
  const records = [];
  for (const service of SERVICES) {
    const list = RAW_BRAND_LISTS[service.id] || [];
    for (const brandName of list) {
      const key = `${service.id}:${brandName}`;
      const bSlug = slugify(brandName);
      const url = makeBrandUrl(service, brandName);
      const variantReason = VARIANT_FLAGS[key] || null;
      const profile = BRAND_PROFILES[key] || null;

      let status = "needs_business_verification";
      if (variantReason) status = "variant_review";
      else if (profile) status = "published";

      const targetKeyword = `${brandName} ${service.shortName.replace(" (LED / Smart)", " TV")} Repair Bangalore`;
      const cleanSvc = service.id === "tv" ? "TV" : service.id === "ac" ? "AC" : service.shortName;

      records.push({
        key,
        brandName,
        brandSlug: bSlug,
        serviceId: service.id,
        serviceName: service.name,
        serviceShort: cleanSvc,
        servicePath: service.path,
        path: url,
        status,
        variantNote: variantReason,
        supportStatus: profile ? "Verified multi-brand support (existing WWS_DATA.brands)" : "Unverified — pending business confirmation",
        targetKeyword: `${brandName} ${cleanSvc} Repair Bangalore`,
        title: `${brandName} ${cleanSvc} Repair in Bangalore | Worldwide Services`,
        description: `Looking for ${brandName} ${cleanSvc.toLowerCase()} repair in Bangalore? Check common faults, diagnosis details, and enquire with Worldwide Services (₹299 visit, 6-month warranty).`,
        h1: `${brandName} ${cleanSvc} Repair in Bangalore`,
        profile,
        lastMod: LAST_MOD
      });
    }
  }
  return records;
}

const BRAND_INVENTORY = buildBrandInventory();
const PUBLISHED_BRANDS = BRAND_INVENTORY.filter((b) => b.status === "published");

function getPublishedBrandsByService(serviceId) {
  return PUBLISHED_BRANDS.filter((b) => b.serviceId === serviceId);
}

module.exports = {
  RAW_BRAND_LISTS,
  BRAND_INVENTORY,
  PUBLISHED_BRANDS,
  getPublishedBrandsByService,
  makeBrandUrl
};
