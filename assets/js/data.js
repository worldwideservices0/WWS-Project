/* ==========================================================================
   Worldwide Services — Structured Business & SEO Data
   Single source of truth. Replace placeholder contact fields marked TODO
   with your exact live phone number, WhatsApp, email, domain, and address
   before publishing to Google Search Console & Google Business Profile.
   ========================================================================== */

window.WWS_DATA = {
  brand: {
    name: "Worldwide Services",
    shortName: "WWS",
    domain: "https://worldwideservices.in", // TODO: Update to your exact live domain
    city: "Bengaluru",
    region: "Karnataka",
    phoneDisplay: "+91 81500 27079",
    phoneRaw: "+918150027079",
    whatsappNumber: "918150027079",
    email: "care@worldwideservices.in", // TODO: Replace with your real email
    address: "Bengaluru, Karnataka, India", // TODO: Add exact street address & PIN for Local SEO
    hours: "Mon – Sun · Open 24 Hours (Emergency Visits Available)",
    inspectionFee: 299,
    warrantyMonths: 6,
    yearsExperience: 12,
    appliancesRepaired: 150000,
    localitiesCount: 137
  },

  brands: [
    "LG", "Samsung", "Bosch", "IFB", "Whirlpool", "Siemens",
    "Haier", "Godrej", "Panasonic", "Voltas", "Daikin", "Hitachi",
    "Blue Star", "Carrier", "Electrolux", "Onida"
  ],

  standards: [
    {
      factor: "Technicians",
      typical: "Rotating third-party freelancers",
      wws: "Background-checked, uniformed Worldwide Services team"
    },
    {
      factor: "Visit & Inspection Fee",
      typical: "Charged separately on top of labour",
      wws: "Flat ₹299 visit — adjusted toward labour if you proceed"
    },
    {
      factor: "Pricing Approval",
      typical: "Verbal estimate, surprise add-ons mid-job",
      wws: "Fixed quote approved first; decline freely for just ₹299"
    },
    {
      factor: "Spare Parts",
      typical: "Single unlabelled part with unclear origin",
      wws: "OEM genuine & compatible options shown with warranty terms"
    },
    {
      factor: "Warranty Coverage",
      typical: "30 days on service only (parts excluded)",
      wws: "6-month written warranty on both parts & workmanship"
    },
    {
      factor: "Payment Timing",
      typical: "Upfront deposit before testing",
      wws: "Pay after full test run via UPI, Card, or Cash"
    }
  ],

  processStages: [
    {
      index: "01",
      tag: "30-SECOND DISPATCH",
      title: "Book online or share a photo on WhatsApp",
      body: "Choose your appliance, locality, and preferred window. Send the blinking error code or a quick clip on WhatsApp so your technician arrives prepared with likely parts.",
      meta: "Same-day slots across 137+ localities · 24/7 emergency desk"
    },
    {
      index: "02",
      tag: "₹299 DOORSTEP DIAGNOSIS",
      title: "In-house uniformed specialist inspects at home",
      body: "Your home never gets random marketplace contractors. A trained Worldwide Services technician tests voltage, sensors, drainage, pressure, and compressor health beside you.",
      meta: "Flat ₹299 inspection anywhere in Bengaluru"
    },
    {
      index: "03",
      tag: "PRICE-FIRST APPROVAL",
      title: "Fixed quote before any wrench turns",
      body: "Every part quote comes from a published checklist. Genuine vs compatible options are laid out plainly with warranty differences—approve the exact total, or stop right there.",
      meta: "₹299 visit adjusts toward labour when you proceed"
    },
    {
      index: "04",
      tag: "6-MONTH SHIELD",
      title: "Repaired clean, tested live, backed for 6 months",
      body: "Your appliance completes a full verification cycle before we leave. Pay only after completion via UPI, card, or cash—and every repair plus fitted part carries a 6-month warranty.",
      meta: "Digital invoice · GPay / PhonePe / Paytm / Card / Cash"
    }
  ],

  blueprints: {
    washer: {
      label: "Washing Machine",
      subtitle: "Front-Load · Top-Load · Semi & Fully Automatic",
      viewBox: "0 0 420 320",
      nodes: [
        { id: 1, x: 145, y: 112, code: "IE / 4E / E17", part: "Inlet Solenoid Valve", issue: "Slow filling or zero water intake", range: "Depends on what needs to be repaired" },
        { id: 2, x: 210, y: 185, code: "UE / E32", part: "Drum Suspension & Bearings", issue: "Loud banging, vibration or unbalanced spin", range: "Depends on what needs to be repaired" },
        { id: 3, x: 288, y: 162, code: "dE / E16", part: "Door Interlock Switch", issue: "Door won't lock or cycle refuses to start", range: "Depends on what needs to be repaired" },
        { id: 4, x: 245, y: 266, code: "OE / 5E / E18", part: "Drain Pump & Filter Assembly", issue: "Water trapped inside drum after wash", range: "Depends on what needs to be repaired" }
      ]
    },
    fridge: {
      label: "Refrigerator",
      subtitle: "Single · Double · Triple · Side-by-Side",
      viewBox: "0 0 420 320",
      nodes: [
        { id: 1, x: 210, y: 82, code: "Er FF", part: "Evaporator Fan & Defrost Sensor", issue: "Freezer cold, fresh-food section warm", range: "Depends on what needs to be repaired" },
        { id: 2, x: 274, y: 146, code: "Seal / Dew", part: "Magnetic Door Gasket", issue: "Moisture buildup, frost, high electricity bill", range: "Depends on what needs to be repaired" },
        { id: 3, x: 152, y: 204, code: "PCB / Relay", part: "Inverter Control Board", issue: "Beeping display, intermittent restarts", range: "Depends on what needs to be repaired" },
        { id: 4, x: 226, y: 262, code: "Low Cool", part: "Compressor & Sealed Gas Loop", issue: "Warm interiors, leak check before gas charge", range: "Depends on what needs to be repaired" }
      ]
    },
    ac: {
      label: "Split & Window AC",
      subtitle: "Inverter Split · Non-Inverter · Window Units",
      viewBox: "0 0 420 320",
      nodes: [
        { id: 1, x: 145, y: 120, code: "CH05 / E1", part: "Indoor PCB & Comm Sensor", issue: "Error blinking, indoor-outdoor link lost", range: "Depends on what needs to be repaired" },
        { id: 2, x: 245, y: 118, code: "Low Air", part: "Evaporator Coil & Blower", issue: "Weak airflow, foul smell, jet-wash service", range: "Depends on what needs to be repaired" },
        { id: 3, x: 295, y: 174, code: "Leak Drop", part: "Drain Tray & Condensate Pipe", issue: "Water dripping down interior wall", range: "Depends on what needs to be repaired" },
        { id: 4, x: 210, y: 246, code: "H6 / Frost", part: "Capacitor, Leak Fix & Gas Charge", issue: "Warm air blowing; leak traced prior to refill", range: "Depends on what needs to be repaired" }
      ]
    },
    microwave: {
      label: "Microwave Oven",
      subtitle: "Solo · Grill · Convection Models",
      viewBox: "0 0 420 320",
      nodes: [
        { id: 1, x: 274, y: 126, code: "Keypad", part: "Membrane Touch Panel", issue: "Buttons unresponsive or auto-pressing", range: "Depends on what needs to be repaired" },
        { id: 2, x: 178, y: 178, code: "No Heat", part: "Magnetron & HV Diode", issue: "Runs and lights up, food stays cold", range: "Depends on what needs to be repaired" },
        { id: 3, x: 132, y: 226, code: "Spark", part: "Waveguide Mica Sheet", issue: "Sparking sound inside cavity during heat", range: "Depends on what needs to be repaired" },
        { id: 4, x: 228, y: 248, code: "No Spin", part: "Turntable Coupler & Motor", issue: "Glass tray stopped rotating mid-cycle", range: "Depends on what needs to be repaired" }
      ]
    }
  },

  errorCodes: [
    { brand: "LG", appliance: "Washing Machine", code: "OE", meaning: "Drainage timeout — water cannot pump out of the tub.", diy: "Check drain hose for kinks and clean the lower-front drain filter trap of coins or lint.", part: "Drain pump or blocked filter" },
    { brand: "LG", appliance: "Washing Machine", code: "UE", meaning: "Unbalanced load inside drum preventing high-speed spin.", diy: "Pause, untangle heavy blankets, distribute laundry evenly, and ensure feet are level.", part: "Shock absorber / suspension rod if recurring" },
    { brand: "LG", appliance: "Washing Machine", code: "dE", meaning: "Door open or lock latch switch not registering closed state.", diy: "Inspect rubber gasket for trapped cloth and push firmly until you hear the click.", part: "Door interlock switch" },
    { brand: "LG", appliance: "Washing Machine", code: "IE", meaning: "Water inlet error — tub is taking too long to fill.", diy: "Verify tap is fully open and clean the tiny mesh screen behind the inlet hose.", part: "Inlet solenoid valve" },
    { brand: "Samsung", appliance: "Washing Machine", code: "5E / 5C", meaning: "Drain system blocked or pump impeller jammed.", diy: "Drain emergency tube at base flap and clear lint filter carefully.", part: "Drain pump motor" },
    { brand: "Samsung", appliance: "Washing Machine", code: "4E / 4C", meaning: "Insufficient water supply entering the machine.", diy: "Open supply valve fully, straighten kinked hose, rinse inlet mesh filter.", part: "Dual inlet valve" },
    { brand: "Samsung", appliance: "Washing Machine", code: "dE / dC", meaning: "Door safety interlock failed to engage properly.", diy: "Power-cycle for 3 minutes, ensure laundry isn't pinching door seal.", part: "Door latch assembly" },
    { brand: "Samsung", appliance: "Washing Machine", code: "UE / UB", meaning: "Drum imbalance detected during spin acceleration.", diy: "Add a couple of towels to balance a single bulky rug or blanket.", part: "Suspension damping kit" },
    { brand: "Bosch", appliance: "Washing Machine", code: "E18", meaning: "Pump drainage failure (exceeded cycle time limit).", diy: "Open bottom service flap, empty residual water, remove debris around impeller.", part: "Drain pump" },
    { brand: "Bosch", appliance: "Washing Machine", code: "E16", meaning: "Door failed to lock securely before starting wash.", diy: "Reseat door firmly; reset dial to Off for 60 seconds and retry.", part: "Electronic door lock" },
    { brand: "Bosch", appliance: "Washing Machine", code: "E17", meaning: "Water intake timeout or very low tap pressure.", diy: "Confirm overhead tank pressure and clean AquaStop inlet filter screen.", part: "AquaStop / inlet valve" },
    { brand: "Bosch", appliance: "Washing Machine", code: "E32", meaning: "Severe drum imbalance interrupted final spin.", diy: "Redistribute garments and lower spin speed slightly.", part: "Shock absorbers / leveling" },
    { brand: "IFB", appliance: "Washing Machine", code: "tAP", meaning: "No water flowing into drum within expected window.", diy: "Check water supply line and scrub mineral scale from hose inlet mesh.", part: "Inlet solenoid valve" },
    { brand: "IFB", appliance: "Washing Machine", code: "unbL", meaning: "Unbalanced laundry load detected.", diy: "Open door after unlock, spread clothes flat around drum perimeter.", part: "Drum suspension springs" },
    { brand: "IFB", appliance: "Washing Machine", code: "dLEr / DOOR", meaning: "Door lock sensor did not close electrical circuit.", diy: "Close door smoothly with firm pressure; wipe latch tongue clean.", part: "Door switch / wiring" },
    { brand: "Whirlpool", appliance: "Washing Machine", code: "F9 E1", meaning: "Long drain — drain cycle unable to empty tub.", diy: "Check standpipe height and unclog lint filter / drain hose bend.", part: "Drain pump motor" },
    { brand: "Whirlpool", appliance: "Washing Machine", code: "F8 E1", meaning: "Long fill — low water pressure or blocked inlet.", diy: "Open supply tap completely and inspect inlet strainer for sand.", part: "Inlet valve" },
    { brand: "Whirlpool", appliance: "Washing Machine", code: "F5 E2", meaning: "Door lock sensing fault.", diy: "Unplug 2 minutes to clear relay latch, check seal obstruction.", part: "Door lock assembly" },
    { brand: "LG", appliance: "Air Conditioner", code: "CH05", meaning: "Communication error between indoor and outdoor units.", diy: "Turn off main AC isolator switch for 5 minutes, then restart.", part: "Signal cable or outdoor PCB" },
    { brand: "Voltas / Daikin", appliance: "Air Conditioner", code: "E1 / H6", meaning: "Sensor feedback or fan motor speed signal interrupted.", diy: "Clean indoor dust filters; if blinking returns, stop unit and inspect.", part: "Thermistor sensor / blower motor" },
    { brand: "LG / Samsung", appliance: "Refrigerator", code: "Er FF", meaning: "Freezer evaporator fan fault affecting cool air circulation.", diy: "Check door stayed shut overnight and avoid blocking internal vents.", part: "Evaporator fan motor / defrost sensor" }
  ],

  estimator: {
    washer: {
      label: "Washing Machine",
      subtypes: ["Front-Load", "Top-Load", "Semi-Automatic"],
      issues: [
        { id: "drain", label: "Not draining water (OE / 5E / E18)", min: 650, max: 1850, note: "Cleaning a blockage costs far less than replacing a burnt pump." },
        { id: "spin", label: "Not spinning / vibrating loudly", min: 950, max: 3200, note: "Belt, carbon brush, or suspension damper depends on model." },
        { id: "door", label: "Door won't lock or unlock", min: 700, max: 1650, note: "Common single-visit interlock switch replacement." },
        { id: "inlet", label: "Not taking in water (IE / 4E / tAP)", min: 600, max: 1450, note: "Often resolved by cleaning mesh screen or replacing solenoid valve." },
        { id: "pcb", label: "Dead display / PCB error", min: 1400, max: 3900, note: "Board-level repair checked first to save cost vs full board." },
        { id: "service", label: "Deep tub descaling & full checkup", min: 599, max: 1199, note: "Removes detergent sludge, odour, and hard-water drum scale." }
      ]
    },
    fridge: {
      label: "Refrigerator",
      subtypes: ["Single-Door", "Double-Door", "Side-by-Side"],
      issues: [
        { id: "cool", label: "Not cooling / freezer works, fridge warm", min: 750, max: 2100, note: "Frequently defrost sensor, timer, or evaporator fan." },
        { id: "gas", label: "Gas refill (leak check included first)", min: 1650, max: 3200, note: "We never just top up gas without pressure-testing & sealing leaks." },
        { id: "ice", label: "Excess frost or water leaking inside", min: 650, max: 1650, note: "Usually clogged defrost drain or worn door gasket seal." },
        { id: "comp", label: "Compressor clicking / overheating", min: 950, max: 5800, note: "Starts with relay/overload check before quoting compressor swap." },
        { id: "pcb", label: "Control board / inverter blinking", min: 1400, max: 3600, note: "Exact price quoted from published brand chart after diagnosis." }
      ]
    },
    ac: {
      label: "Air Conditioner",
      subtypes: ["Split Inverter", "Split Non-Inverter", "Window AC"],
      issues: [
        { id: "jet", label: "Foam-jet deep service & cooling check", min: 599, max: 1099, note: "Restores airflow and lowers power draw before Bengaluru summers." },
        { id: "leak", label: "Water dripping indoors", min: 450, max: 999, note: "Drain pan flush, alignment check, and insulated pipe inspection." },
        { id: "gas", label: "Low cooling + leak repair & gas charge", min: 1800, max: 3600, note: "Includes nitrogen leak test so cooling lasts past one season." },
        { id: "cap", label: "Outdoor fan / capacitor issue", min: 750, max: 1950, note: "Fast same-day restore when outdoor unit hums without spinning." },
        { id: "pcb", label: "PCB fault / blinking error code", min: 1200, max: 3400, note: "Component repair quoted transparently before ordering parts." }
      ]
    },
    microwave: {
      label: "Microwave Oven",
      subtypes: ["Convection", "Grill", "Solo"],
      issues: [
        { id: "heat", label: "Runs normally but doesn't heat food", min: 1050, max: 2800, note: "Covers fuse, HV diode, capacitor, or magnetron diagnosis." },
        { id: "spark", label: "Sparking / burning smell inside", min: 450, max: 1150, note: "Often a simple damaged mica waveguide plate." },
        { id: "touch", label: "Keypad buttons unresponsive", min: 850, max: 1950, note: "Membrane switch replacement or ribbon reseating." },
        { id: "plate", label: "Turntable tray stopped rotating", min: 550, max: 1250, note: "Coupler wheel or synchronous turntable motor." }
      ]
    },
    tv: {
      label: "TV (LED / Smart TV)",
      subtypes: ["LED / FHD", "4K Smart TV", "OLED / QLED"],
      issues: [
        { id: "backlight", label: "Sound works, screen dark / dim", min: 1200, max: 3200, note: "Common LED backlight strip replacement done carefully." },
        { id: "power", label: "No power / dead TV / blinking light", min: 950, max: 2600, note: "Power supply board checked at component level first." },
        { id: "display", label: "Lines / flicker / no picture", min: 1400, max: 4500, note: "T-Con board, ribbon, or panel bonding diagnosis." },
        { id: "motherboard", label: "Smart TV stuck on logo / HDMI fault", min: 1300, max: 3400, note: "Mainboard repair or software/firmware recovery." }
      ]
    }
  },

  lifespans: {
    washer: { label: "Washing Machine", years: 10, typicalNew: 32000 },
    fridge: { label: "Refrigerator", years: 12, typicalNew: 38000 },
    ac: { label: "Air Conditioner", years: 10, typicalNew: 36000 },
    microwave: { label: "Microwave Oven", years: 8, typicalNew: 14000 },
    tv: { label: "TV (LED / Smart TV)", years: 7, typicalNew: 34000 }
  },

  localities: {
    South: [
      "Koramangala", "HSR Layout", "Electronic City", "Electronic City Phase 1", "Electronic City Phase 2",
      "BTM Layout", "JP Nagar", "Jayanagar", "Banashankari", "Bommanahalli",
      "Madiwala", "Ejipura", "Adugodi", "Silk Board", "Kudlu Gate",
      "Kudlu", "Singasandra", "Hongasandra", "Garvebhavipalya", "Begur",
      "Begur Road", "Akshayanagar", "Arekere", "Hulimavu", "Bannerghatta Road",
      "Gottigere", "Bilekahalli", "Bommasandra", "Chandapura", "Anekal",
      "Harlur", "Kasavanahalli", "Parappana Agrahara", "Hosa Road", "Konanakunte",
      "Uttarahalli", "Padmanabhanagar", "Kumaraswamy Layout", "ISRO Layout", "Kanakapura Road",
      "Kothnur", "Anjanapura", "Tavarekere", "Suddagunte Palya", "Jigani"
    ],
    East: [
      "Whitefield", "Marathahalli", "Bellandur", "Sarjapur Road", "Varthur",
      "KR Puram", "Mahadevapura", "CV Raman Nagar", "Brookefield", "Kadugodi",
      "Hoodi", "ITPL", "Kundalahalli", "Munnekollal", "AECS Layout",
      "Panathur", "Kaggadasapura", "Old Airport Road", "HAL", "Murugeshpalya",
      "Yemalur", "Doddanekundi", "Thubarahalli", "Spice Garden", "Chinnappanahalli",
      "Nagondanahalli", "Channasandra", "Hope Farm", "Gunjur", "Carmelaram",
      "Kaikondrahalli", "Iblur", "Agara", "Dommasandra", "Ramamurthy Nagar",
      "Vignan Nagar", "GM Palya", "Pai Layout", "Benniganahalli", "Budigere Cross"
    ],
    North: [
      "HBR Layout", "Hebbal", "Yelahanka", "Yelahanka New Town", "Manyata Tech Park",
      "Kalyan Nagar", "HRBR Layout", "Banaswadi", "Hennur", "Thanisandra",
      "RT Nagar", "Sahakar Nagar", "Nagawara", "Kammanahalli", "Horamavu",
      "Kothanur", "Jakkur", "Sanjaynagar", "Vidyaranyapura", "Kasturi Nagar",
      "Lingarajapuram", "Cooke Town", "Cox Town", "Kacharakanahalli", "Gedalahalli",
      "Kogilu", "Bagalur", "Devanahalli", "Chikkajala", "Ganganagar",
      "Sultanpalya", "Matadahalli", "MS Palya", "Doddaballapur Road", "Amruthahalli"
    ],
    West: [
      "Malleshwaram", "Rajajinagar", "Vijayanagar", "Basaveshwar Nagar", "Nagarbhavi",
      "Kengeri", "Yeshwanthpur", "Peenya", "RR Nagar", "Rajarajeshwari Nagar",
      "Jalahalli", "Magadi Road", "Chandra Layout", "Mahalakshmi Layout", "Nandini Layout",
      "Mathikere", "Seshadripuram", "Sadashivanagar", "Chamarajpet", "Attiguppe",
      "Kengeri Satellite Town", "Nayandahalli", "Mysore Road", "Kamakshipalya", "Sunkadakatte",
      "Laggere", "Kurubarahalli", "RPC Layout", "Govindaraja Nagar", "Banashankari 3rd Stage"
    ],
    Central: [
      "Indiranagar", "MG Road", "Ulsoor", "Domlur", "Richmond Town",
      "Shivajinagar", "Shantinagar", "Lavelle Road", "Basavanagudi", "Wilson Garden",
      "Frazer Town", "Benson Town", "Vasanth Nagar", "Cunningham Road", "Ashok Nagar",
      "Brigade Road", "Austin Town", "Neelasandra", "Victoria Layout", "Langford Town",
      "Jeevanbheema Nagar", "Kodihalli", "Tippu Sultan Palace Road", "Majestic", "Cottonpet"
    ]
  },

  hubCoords: [
    { name: "Koramangala", zone: "South", lat: 12.9352, lng: 77.6245 },
    { name: "HSR Layout", zone: "South", lat: 12.9121, lng: 77.6446 },
    { name: "Electronic City", zone: "South", lat: 12.8456, lng: 77.6603 },
    { name: "Whitefield", zone: "East", lat: 12.9698, lng: 77.7500 },
    { name: "HBR Layout", zone: "North", lat: 13.0358, lng: 77.6323 },
    { name: "BTM Layout", zone: "South", lat: 12.9166, lng: 77.6101 },
    { name: "Jayanagar", zone: "South", lat: 12.9308, lng: 77.5838 },
    { name: "JP Nagar", zone: "South", lat: 12.9063, lng: 77.5857 },
    { name: "Bannerghatta Road", zone: "South", lat: 12.8875, lng: 77.5969 },
    { name: "Banashankari", zone: "South", lat: 12.9255, lng: 77.5468 },
    { name: "Marathahalli", zone: "East", lat: 12.9591, lng: 77.6974 },
    { name: "Bellandur", zone: "East", lat: 12.9259, lng: 77.6762 },
    { name: "Sarjapur Road", zone: "East", lat: 12.9102, lng: 77.6844 },
    { name: "KR Puram", zone: "East", lat: 13.0170, lng: 77.6956 },
    { name: "Mahadevapura", zone: "East", lat: 12.9916, lng: 77.6959 },
    { name: "Indiranagar", zone: "Central", lat: 12.9784, lng: 77.6408 },
    { name: "MG Road", zone: "Central", lat: 12.9756, lng: 77.6066 },
    { name: "Basavanagudi", zone: "Central", lat: 12.9406, lng: 77.5738 },
    { name: "Hebbal", zone: "North", lat: 13.0358, lng: 77.5970 },
    { name: "Yelahanka", zone: "North", lat: 13.1007, lng: 77.5963 },
    { name: "Kalyan Nagar", zone: "North", lat: 13.0221, lng: 77.6403 },
    { name: "RT Nagar", zone: "North", lat: 13.0206, lng: 77.5979 },
    { name: "Malleshwaram", zone: "West", lat: 13.0031, lng: 77.5643 },
    { name: "Rajajinagar", zone: "West", lat: 12.9982, lng: 77.5530 },
    { name: "Vijayanagar", zone: "West", lat: 12.9719, lng: 77.5301 },
    { name: "RR Nagar", zone: "West", lat: 12.9212, lng: 77.5179 },
    { name: "Yeshwanthpur", zone: "West", lat: 13.0285, lng: 77.5409 },
    { name: "Kengeri", zone: "West", lat: 12.9077, lng: 77.4820 }
  ],

  /* Honest service pillars — replace with real exported Google Business Profile reviews once connected */
  promises: [
    {
      tag: "SAME-DAY DIAGNOSTICS",
      title: "Arrives prepared, tests properly",
      body: "Digital multimeter checks, leak pressure testing, and error-code lookup before recommending any part replacement."
    },
    {
      tag: "CLEAN WORKMANSHIP",
      title: "Protective drop cloths on every job",
      body: "Foam-jet AC wash jackets, tidy tool pouches, and clean post-repair verification cycles—never mess left in your utility room."
    },
    {
      tag: "ZERO-PRESSURE QUOTES",
      title: "Fixed total before work starts",
      body: "Genuine OEM and compatible part options are explained plainly side by side. If a repair isn't economical, we tell you directly."
    }
  ],

  faqs: [
    {
      q: "What does the ₹299 inspection visit include?",
      a: "A trained Worldwide Services technician visits your home anywhere in Bengaluru, performs a full electrical and mechanical diagnosis, and shares a fixed written quote before work begins. If you approve the repair, the ₹299 visit fee is counted toward labour—so you never pay both visit and separate labour."
    },
    {
      q: "Do I have to proceed after diagnosis?",
      a: "No. Our price-first rule means you can decline freely. If you decide not to repair, you only pay the ₹299 inspection visit and nothing more."
    },
    {
      q: "What does the 6-month warranty cover?",
      a: "Every completed repair comes with a 6-month warranty covering both the workmanship performed and the replacement parts we supply. If the same fault returns inside that window, our team returns and addresses it."
    },
    {
      q: "Do you use genuine spare parts?",
      a: "Yes. Wherever a compatible alternative exists alongside an OEM/genuine part, your technician shows both options upfront and explains the exact price and warranty difference so you decide."
    },
    {
      q: "When and how do I pay?",
      a: "You pay only after the repair is completed and tested in front of you. We accept UPI (Google Pay, PhonePe, Paytm), debit/credit cards, and cash."
    },
    {
      q: "Which appliance brands do you repair?",
      a: "We service all major multi-brand home appliances out of warranty including LG, Samsung, Bosch, IFB, Whirlpool, Siemens, Haier, Godrej, Panasonic, Voltas, Daikin, Hitachi, Blue Star, Carrier, Electrolux, and Onida."
    },
    {
      q: "Can you supply a new appliance if repair doesn't make sense?",
      a: "Yes. If our Repair-or-Replace check shows buying new is smarter, we source brand-new washing machines, refrigerators, ACs, microwaves, and TVs with full manufacturer warranty and GST invoice, delivered and installed directly in Bengaluru."
    },
    {
      q: "Are emergency visits available outside office hours?",
      a: "Yes. Our desk operates Monday through Sunday, 24 hours, including emergency doorstep support across 137+ Bengaluru localities."
    }
  ]
};
