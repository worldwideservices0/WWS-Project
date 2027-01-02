/* ==========================================================================
   Worldwide Services — Five Core Appliance Repair Services CMS Database
   Complete, original, accurate Indian-English content with safety-conscious
   guidance and zero unsupported claims.
   ========================================================================== */
"use strict";

const SERVICES = [
  {
    id: "refrigerator",
    slug: "refrigerator-repair-bangalore",
    path: "/refrigerator-repair-bangalore/",
    name: "Refrigerator Repair",
    shortName: "Refrigerator",
    bookingLabel: "Refrigerator",
    keyword: "Refrigerator Repair Bangalore",
    secondaryKeywords: ["Fridge Repair Bengaluru", "Refrigerator Service Bangalore", "Refrigerator Technician Bangalore"],
    anchorText: "Refrigerator Repair Bangalore",
    image: "/assets/images/refrigerator.jpg",
    imageAlt: "Technician inspecting a double-door refrigerator cooling assembly at home in Bengaluru",
    imageWidth: 960,
    imageHeight: 720,
    summary: "Doorstep diagnosis and repair for single-door, double-door, side-by-side, direct-cool, frost-free, and inverter refrigerators across Bengaluru.",
    title: "Refrigerator Repair in Bangalore | Worldwide Services",
    description: "Looking for refrigerator repair in Bangalore? Explore doorstep diagnosis for cooling, frost, defrost, and compressor faults with a flat ₹299 visit and 6-month warranty.",
    h1: "Refrigerator Repair in Bangalore",
    lead: "Complete doorstep fridge diagnostics and repair across Bengaluru—checking cooling circuits, sensors, defrost drains, gaskets, and inverter relays before quoting.",
    overview: "Modern refrigerators in Bengaluru apartments deal with frequent voltage dips, humid monsoon air, and continuous kitchen heat. Rather than guessing or blindly topping up refrigerant, our technicians test electrical continuity, fan airflow, thermistor readings, and sealed-system pressure right at your home before sharing a fixed repair quote.",
    supportedTypes: [
      "Single-door direct-cool refrigerators",
      "Double-door frost-free refrigerators",
      "Triple-door & bottom-freezer models",
      "Side-by-side refrigerators",
      "French-door refrigerators (where supported by parts availability)",
      "Inverter compressor & smart-control refrigerators"
    ],
    problems: [
      {
        issue: "Refrigerator not cooling properly",
        symptoms: "Fresh-food section feels warm, milk spoils early, compressor runs non-stop or clicks off repeatedly.",
        causes: "Blocked condenser coils, faulty evaporator fan motor, failing defrost sensor, start-relay burnout, or low refrigerant due to a sealed-system leak.",
        solution: "Full electrical and airflow inspection first; faulty fans, sensors, relays, or clogged drains are fixed directly. Refrigerant is charged only after locating and sealing any leak."
      },
      {
        issue: "Freezer cold but lower fridge warm",
        symptoms: "Ice cream stays hard upstairs while vegetables and water bottles remain lukewarm below.",
        causes: "Iced-over evaporator coils caused by a defrost heater, bimetal thermostat, or defrost timer failure, or a stuck air damper flap.",
        solution: "Test defrost circuit resistance, clear ice buildup safely, inspect the damper and fan switch, and replace only the defective component."
      },
      {
        issue: "Excessive frost or ice buildup",
        symptoms: "Thick frost sheets inside the freezer wall or ice sealing the vents.",
        causes: "Deformed magnetic door gasket pulling in humid Bengaluru air, defective defrost sensor, or door hinge misalignment.",
        solution: "Check seal compression with a paper-strip test, restore hinge alignment, verify defrost cycling, or fit a matching replacement gasket."
      },
      {
        issue: "Water leaking inside or beneath the fridge",
        symptoms: "Puddles under vegetable crispers or water dripping onto kitchen flooring.",
        causes: "Clogged defrost drain hole beneath the evaporator, cracked drip pan above the compressor, or loose dispenser water-line tubing on side-by-side models.",
        solution: "Flush and clear the internal drain path, inspect the rear drain tray, and tighten or replace leaking tubing."
      },
      {
        issue: "Unusual buzzing, rattling, or clicking",
        symptoms: "Sharp clicking every few minutes, loud humming, or rattling behind the rear cover.",
        causes: "Start-relay/overload protector fault, worn condenser/evaporator fan blade hitting ice, loose drain pan, or unlevelled cabinet feet.",
        solution: "Pinpoint noise source, test relay/compressor windings with a multimeter, clear fan obstruction, and re-level cabinet."
      },
      {
        issue: "Compressor & thermostat faults",
        symptoms: "Unit stays completely silent with interior light on, or freezes everything solid.",
        causes: "Stuck mechanical thermostat, drifted NTC temperature sensor, inverter PCB failure, or damaged compressor windings.",
        solution: "Isolate thermostat vs PCB vs compressor fault before recommending replacement so you never pay for unnecessary heavy repairs."
      }
    ],
    safetyNote: "If you smell burning insulation, hear repeated electrical crackling, or notice water pooling near the wall socket, switch off the refrigerator at the mains and keep the door closed to preserve cooling until inspection.",
    careNote: "Refrigerant gas recharging is never treated as a shortcut. If cooling loss comes from a leak, the leak is located, repaired, and pressure-tested before recharging.",
    faqs: [
      {
        q: "How much does a refrigerator inspection visit cost in Bengaluru?",
        a: "Worldwide Services charges a flat ₹299 doorstep visit and diagnosis across Bengaluru. If you approve the quoted repair, the ₹299 visit fee is adjusted toward labour. Repair price depends on the actual fault and part needed."
      },
      {
        q: "Why is my freezer freezing while the lower fridge stays warm?",
        a: "That symptom typically points to blocked air circulation between compartments—most often from evaporator frost caused by a defrost sensor, heater, timer, or evaporator fan fault."
      },
      {
        q: "Do you always need to refill gas when a fridge stops cooling?",
        a: "No. Many cooling complaints stem from electrical relays, sensors, fans, or choked condenser coils. Gas charging is only recommended after confirming low refrigerant pressure and tracing any leak."
      },
      {
        q: "Are repairs covered by warranty?",
        a: "Completed repairs and replacement spare parts supplied by Worldwide Services carry a 6-month written warranty covering the repaired issue."
      },
      {
        q: "Which refrigerator configurations do you service?",
        a: "We inspect single-door direct-cool, double-door frost-free, triple-door, side-by-side, inverter, and French-door refrigerators depending on fault type and spare-part availability."
      }
    ]
  },
  {
    id: "washing-machine",
    slug: "washing-machine-repair-bangalore",
    path: "/washing-machine-repair-bangalore/",
    name: "Washing Machine Repair",
    shortName: "Washing Machine",
    bookingLabel: "Washing Machine",
    keyword: "Washing Machine Repair Bangalore",
    secondaryKeywords: ["Washing Machine Service Bengaluru", "Front Load Washing Machine Repair", "Top Load Washing Machine Repair"],
    anchorText: "Washing Machine Repair Bangalore",
    image: "/assets/images/washing-machine.jpg",
    imageAlt: "Technician testing a front-load washing machine drum and control circuit in Bengaluru",
    imageWidth: 960,
    imageHeight: 720,
    summary: "Doorstep diagnosis and repair for front-load, top-load, fully automatic, and semi-automatic washing machines across Bengaluru.",
    title: "Washing Machine Repair in Bangalore | Worldwide Services",
    description: "Reliable washing machine repair in Bangalore for front-load, top-load, fully automatic, and semi-automatic washers. Flat ₹299 doorstep diagnosis and 6-month warranty.",
    h1: "Washing Machine Repair in Bangalore",
    lead: "Practical doorstep diagnostics for drainage blockages, spin failures, vibration, door-lock faults, inlet issues, and control-panel errors across Bengaluru.",
    overview: "Hard-water scale across many Bengaluru localities, lint buildup, overloaded blankets, and power fluctuations take a heavy toll on inlet valves, drain pumps, door latches, and drum suspension. We diagnose the mechanical and electrical cause beside you before confirming a fixed quote.",
    supportedTypes: [
      "Front-load fully automatic washing machines",
      "Top-load fully automatic washing machines",
      "Semi-automatic twin-tub washing machines",
      "Inverter direct-drive & belt-drive models",
      "Washer-dryer combos (subject to fault & part check)"
    ],
    problems: [
      {
        issue: "Washing machine not starting or dead display",
        symptoms: "Control lights stay off, beep once without running, or buttons fail to trigger wash start.",
        causes: "Loose power socket, tripped EMI noise filter, blown PCB power section, defective start button, or door-lock interlock not closing.",
        solution: "Verify incoming mains voltage, check door switch feedback, inspect noise filter, and evaluate board-level PCB repair where practical."
      },
      {
        issue: "Water not draining from the drum",
        symptoms: "Clothes remain submerged after the cycle stops; drainage fault code appears on supported models.",
        causes: "Coins, pins, or lint obstructing the pump trap, kinked drain hose, jammed impeller, or burnt drain pump motor.",
        solution: "Empty residual water safely, clear the filter chamber and outlet hose, test pump voltage, and replace the pump assembly only if failed."
      },
      {
        issue: "Not spinning or wet clothes at end of cycle",
        symptoms: "Wash finishes but drum never reaches high spin speed or pauses mid-spin.",
        causes: "Unbalanced load, worn drive belt, exhausted motor carbon brushes, failing drain pump preventing spin interlock, or faulty hall/RPM sensor.",
        solution: "Check drain clearance first, test belt tension and motor continuity, inspect hall sensor signals, and rebalance or replace worn parts."
      },
      {
        issue: "Excessive vibration, banging, or walking",
        symptoms: "Machine thumps loudly against the wall or shifts across the utility floor during spin.",
        causes: "Uneven floor feet, worn front-load shock absorbers, stretched top-load suspension rods, or deteriorating drum bearings.",
        solution: "Level cabinet feet properly, test damper resistance, and quote suspension or bearing restoration accurately after inspection."
      },
      {
        issue: "Water not filling or slow inlet",
        symptoms: "Long wait before tumbling starts, weak trickle in the detergent tray, or inlet timeout.",
        causes: "Closed/low-pressure tap, mineral-clogged inlet mesh screen, failing solenoid inlet valve, or faulty water-level pressure sensor.",
        solution: "Flush inlet filter mesh, verify supply line pressure, test solenoid coil resistance, and check air-dome pressure hose."
      },
      {
        issue: "Water leakage & door-lock problems",
        symptoms: "Drips from the bottom front flap, torn rubber door boot, or door refusing to lock/unlock.",
        causes: "Pinched or punctured door gasket, loose tub-to-pump hose clamp, cracked soap drawer hose, or worn thermal door interlock.",
        solution: "Trace the exact wet seam during fill and drain, tighten clamps or replace damaged hoses/gaskets, and fit a matching door latch."
      }
    ],
    safetyNote: "Unplug the machine before checking the lower coin-trap filter or straightening a kinked hose. Never force open a locked front-load door while hot water sits inside the drum.",
    careNote: "Model error codes vary across brands and firmware revisions—we only interpret codes after confirming the exact brand and display readout during inspection.",
    faqs: [
      {
        q: "What causes a washing machine to stop draining?",
        a: "Most drainage problems stem from lint, coins, or small fabric items blocking the lower filter chamber or drain hose. If clearing the blockage doesn't resolve it, the drain pump motor or wiring is tested."
      },
      {
        q: "Do you repair both front-load and top-load washers?",
        a: "Yes. We inspect and repair front-load, top-load, fully automatic, and semi-automatic washing machines across Bengaluru."
      },
      {
        q: "Why does my front-load machine shake loudly during spin?",
        a: "An unlevel floor or single heavy blanket often causes temporary imbalance. Recurring loud banging usually points to worn shock absorbers, damaged springs, or failing drum bearings."
      },
      {
        q: "How does your ₹299 inspection work?",
        a: "A technician visits your home for ₹299, diagnoses the fault, and shares a fixed written quote. If you proceed with the repair, the ₹299 counts toward labour; otherwise you only pay the visit fee."
      },
      {
        q: "Do spare parts come with a warranty?",
        a: "Yes, completed repairs and replacement parts supplied by Worldwide Services include a 6-month written warranty."
      }
    ]
  },
  {
    id: "ac",
    slug: "ac-repair-bangalore",
    path: "/ac-repair-bangalore/",
    name: "Air Conditioner Repair",
    shortName: "AC",
    bookingLabel: "Air Conditioner (AC)",
    keyword: "AC Repair Bangalore",
    secondaryKeywords: ["AC Service Bengaluru", "Air Conditioner Repair Bangalore", "Split AC Repair Bangalore", "Window AC Repair Bangalore"],
    anchorText: "AC Repair Bangalore",
    image: "/assets/images/ac-service.jpg",
    imageAlt: "Technician cleaning a split air conditioner indoor coil with a protective drain jacket in Bengaluru",
    imageWidth: 960,
    imageHeight: 720,
    summary: "Doorstep diagnosis, no-mess foam-jet servicing, leak checks, and repair for split inverter, non-inverter, and window ACs in Bengaluru.",
    title: "AC Repair & Service in Bangalore | Worldwide Services",
    description: "Dependable AC repair and service in Bangalore for split, window, inverter, and non-inverter units. Leak checks before refrigerant work, flat ₹299 visit, 6-month warranty.",
    h1: "AC Repair & Service in Bangalore",
    lead: "Complete split and window AC diagnostics, coil servicing, drain clearing, electrical repairs, and leak-checked refrigerant work across Bengaluru.",
    overview: "Dust-packed indoor coils, clogged condensate pipes, failed outdoor capacitors, and communication PCB errors reduce cooling efficiency and spike monthly electricity bills. Our technicians inspect both indoor and outdoor units thoroughly—never defaulting to unnecessary gas refilling when cleaning or an electrical part fixes the fault.",
    supportedTypes: [
      "Split inverter air conditioners",
      "Split non-inverter air conditioners",
      "Window air conditioners",
      "Indoor/outdoor unit servicing & coil deep cleaning",
      "Basic installation & uninstallation support (on enquiry)"
    ],
    problems: [
      {
        issue: "AC blowing warm air / poor cooling",
        symptoms: "Blower pushes room-temperature air even on low temperature settings after 15 minutes.",
        causes: "Choked air filters or evaporator coil, dusty outdoor condenser, weak outdoor capacitor, failing compressor, thermistor drift, or refrigerant leakage.",
        solution: "Measure airflow temperature delta, clean filters and coils where dusty, test capacitor microfarad rating, and run pressure/leak diagnostics before considering refrigerant work."
      },
      {
        issue: "Water leaking down the indoor wall",
        symptoms: "Drops or steady trickle from the front louver or along the copper-pipe wall sleeve.",
        causes: "Algae-blocked condensate drain pipe, cracked drain tray, tilted indoor mounting plate, or frozen coil thawing after airflow drops.",
        solution: "Flush the drain line, inspect tray integrity and mounting level, and clear airflow obstructions that trigger coil icing."
      },
      {
        issue: "AC not starting or tripping breaker",
        symptoms: "No beep from remote, indoor display blank, or MCB trips when compressor kicks in.",
        causes: "Dead remote/IR receiver, burnt indoor power PCB, shorted outdoor fan/compressor winding, or loose isolator wiring.",
        solution: "Check mains supply and isolator, test IR receiver and PCB rails, check insulation resistance on outdoor motors, and quote repair clearly."
      },
      {
        issue: "Indoor or outdoor fan motor faults",
        symptoms: "Blower runs irregularly, squeals loudly, or outdoor fan sits idle while compressor hums.",
        causes: "Failed run capacitor, seized fan bearings, broken blower blade balance, or BLDC fan-motor PCB fault.",
        solution: "Replace weak capacitors, test motor windings/hall feedback, clean and align blower wheels, and lubricate or replace faulty motors."
      },
      {
        issue: "Sensor & PCB communication faults",
        symptoms: "Blinking LED pattern or unit shuts off after a few minutes of running.",
        causes: "Out-of-range room/coil thermistor sensor, moisture corrosion on outdoor PCB, voltage surge damage, or broken indoor-outdoor signal cable.",
        solution: "Test thermistor resistance curves, inspect communication wiring continuity, and evaluate component-level PCB repair where viable."
      },
      {
        issue: "Preventive AC maintenance & deep cleaning",
        symptoms: "Musty odour, weak airflow, higher power bill before warm Bengaluru afternoons.",
        causes: "Fine dust, pet hair, and microbial film clinging inside evaporator fins and blower wheel.",
        solution: "Protective jacket foam-jet wash of indoor fins and blower wheel plus outdoor condenser rinse to restore clean airflow."
      }
    ],
    safetyNote: "Do not climb onto balconies or ledges to inspect outdoor AC condensers yourself. If the AC trips the MCB repeatedly, leave the isolator switched off until a technician tests the circuit.",
    careNote: "Refrigerant gas filling is NOT a universal cure for weak cooling. A sealed AC does not consume gas during normal operation—refrigerant charging is only performed after confirming low pressure and repairing any leak.",
    faqs: [
      {
        q: "Does every weak-cooling AC need gas filling?",
        a: "No. Dusty filters, choked coils, weak capacitors, and sensor faults are far more common causes. Gas recharging is only needed after diagnosing an actual refrigerant leak and repairing it."
      },
      {
        q: "Do you handle both split inverter and window ACs?",
        a: "Yes. We inspect and repair split inverter, split non-inverter, and window air conditioners across Bengaluru."
      },
      {
        q: "Why is water dripping from my indoor split AC?",
        a: "In most cases the condensate drain pipe or tray is clogged with dust and biofilm, or the indoor unit has tilted slightly out of level."
      },
      {
        q: "What does the ₹299 AC visit cover?",
        a: "It covers doorstep inspection of your AC unit, fault diagnosis, and a fixed quote before work starts. The ₹299 adjusts toward labour if you approve the repair."
      },
      {
        q: "Is there a warranty on AC repairs?",
        a: "Completed repairs and fitted spare parts supplied by Worldwide Services carry a 6-month written warranty for the repaired fault."
      }
    ]
  },
  {
    id: "microwave",
    slug: "microwave-repair-bangalore",
    path: "/microwave-repair-bangalore/",
    name: "Microwave Oven Repair",
    shortName: "Microwave",
    bookingLabel: "Microwave Oven",
    keyword: "Microwave Oven Repair Bangalore",
    secondaryKeywords: ["Microwave Service Bengaluru", "Convection Microwave Repair", "Solo Microwave Repair"],
    anchorText: "Microwave Oven Repair Bangalore",
    image: "/assets/images/microwave.jpg",
    imageAlt: "Technician testing a countertop convection microwave oven carefully on a kitchen worktop in Bengaluru",
    imageWidth: 960,
    imageHeight: 720,
    summary: "Safety-first doorstep diagnosis and repair for solo, grill, and convection microwave ovens across Bengaluru.",
    title: "Microwave Oven Repair in Bangalore | Worldwide Services",
    description: "Safe doorstep microwave oven repair in Bangalore for solo, grill, and convection models—no-heating, sparking, door-switch, and keypad faults. ₹299 visit, 6-month warranty.",
    h1: "Microwave Oven Repair in Bangalore",
    lead: "Trained, safety-first doorstep repair for solo, grill, and convection microwave ovens—handling high-voltage circuits, door interlocks, and touch panels properly.",
    overview: "Microwave ovens contain high-voltage capacitors that remain dangerously charged even after unplugging, which is why every electrical fault should be left to a trained technician. We carry out structured doorstep testing to fix heating dropouts, internal sparking, unresponsive keypads, door-switch faults, and stalled turntables cleanly.",
    supportedTypes: [
      "Solo microwave ovens",
      "Grill microwave ovens",
      "Convection microwave ovens",
      "Countertop & standard built-in models (subject to safe removal/access)"
    ],
    problems: [
      {
        issue: "Microwave runs and lights up, but does not heat",
        symptoms: "Countdown runs and tray rotates normally, yet food or water comes out completely cold.",
        causes: "Blown high-voltage fuse, faulty HV diode or capacitor, failed transformer, thermal cutout, or worn magnetron.",
        solution: "Safely discharge the HV capacitor and test each stage with calibrated instruments so only the failed component is quoted."
      },
      {
        issue: "Sparking or arcing inside the cavity",
        symptoms: "Bright flashes, crackling noise, or scorching near the inner side wall during heating.",
        causes: "Grease-soaked or burnt waveguide mica cover, chipped interior enamel exposing metal, or metal cookware/foil inside.",
        solution: "Inspect waveguide aperture, replace damaged mica plate where cavity metal is intact, and verify safe operation before handover."
      },
      {
        issue: "Touch keypad or dial unresponsive",
        symptoms: "Specific numbers stop responding, buttons press themselves, or rotary knob skips time.",
        causes: "Worn membrane keypad ribbon, steam moisture ingress behind the fascia, or faulty control PCB.",
        solution: "Reseat and test ribbon traces, replace worn membrane pads, or evaluate control-board repair."
      },
      {
        issue: "Microwave not starting or blowing house fuse",
        symptoms: "Completely dead display or instant tripping when closing the door and pressing Start.",
        causes: "Misaligned or failed door micro-switch interlocks, blown ceramic line fuse, or internal short circuit.",
        solution: "Test all door interlock switches sequentially, check hinge alignment, verify mains cord and cavity safety, and restore protection fuses."
      },
      {
        issue: "Turntable tray not rotating",
        symptoms: "Food heats unevenly on one side while the glass plate sits still.",
        causes: "Cracked plastic coupler, dirt-jammed roller ring, or failed synchronous turntable motor beneath the cavity floor.",
        solution: "Inspect glass plate seating, replace worn coupler/rollers, or test and replace the drive motor."
      },
      {
        issue: "Unusual loud humming or burning smell",
        symptoms: "Deep growling vibration, cooling fan stalled, or electrical odour.",
        causes: "Failing HV diode/transformer load, obstructed cooling fan blades, or spilled food charring on the convection element.",
        solution: "Stop use immediately; technician checks HV load path, cooling fan spin, and thermal safety cutouts."
      }
    ],
    safetyNote: "CRITICAL SAFETY: Never remove the outer metal casing of a microwave oven yourself. The internal high-voltage capacitor can hold a lethal electrical charge long after being unplugged from the wall. If you see sparking or smoke, switch off at the socket immediately and wait for professional inspection.",
    careNote: "We never bypass door safety interlock switches—proper door-switch alignment protects against microwave leakage and must pass testing after every repair.",
    faqs: [
      {
        q: "Can I check inside my microwave myself if it stops heating?",
        a: "No. Never open the outer cover of a microwave oven. High-voltage capacitors retain dangerous charges even when unplugged. You can safely check the wall socket, clean food splatter off the tray, and inspect the door latch visually before booking a technician."
      },
      {
        q: "Is a sparking microwave safe to keep using?",
        a: "No—stop using it immediately. Sparking often comes from a damaged mica cover or exposed cavity metal, which can damage the magnetron if run repeatedly."
      },
      {
        q: "Do you repair convection and grill microwaves too?",
        a: "Yes. We inspect and repair solo, grill, and convection microwave ovens across Bengaluru."
      },
      {
        q: "How much does microwave inspection cost?",
        a: "Diagnosis costs a flat ₹299 anywhere in Bengaluru, adjusted toward labour if you approve the quoted repair. Exact repair pricing depends on the faulty component."
      },
      {
        q: "What warranty do you provide?",
        a: "Completed repairs and fitted spare parts supplied by Worldwide Services carry a 6-month written warranty."
      }
    ]
  },
  {
    id: "tv",
    slug: "tv-repair-bangalore",
    path: "/tv-repair-bangalore/",
    name: "LED / Smart TV Repair",
    shortName: "TV (LED / Smart)",
    bookingLabel: "TV (LED / Smart TV)",
    keyword: "LED TV Repair Bangalore",
    secondaryKeywords: ["Smart TV Repair Bangalore", "Television Repair Bengaluru", "TV Service Bangalore"],
    anchorText: "LED & Smart TV Repair Bangalore",
    image: "/assets/images/tv-repair.jpg",
    imageAlt: "Technician inspecting a flat-screen LED Smart TV motherboard and backlight circuit on a protective cloth",
    imageWidth: 960,
    imageHeight: 720,
    summary: "Doorstep diagnosis and repair for LED, Smart TV, Android TV, Google TV, and supported LCD/QLED/OLED electronics across Bengaluru.",
    title: "LED & Smart TV Repair in Bangalore | Worldwide Services",
    description: "Reliable LED and Smart TV repair in Bangalore for no-power, sound-without-picture, backlight, power-board, mainboard, and HDMI faults. ₹299 visit, 6-month warranty.",
    h1: "LED & Smart TV Repair in Bangalore",
    lead: "Honest diagnostics for power failures, backlight loss, sound-with-dark-screen issues, mainboard faults, HDMI problems, and Smart TV software glitches across Bengaluru.",
    overview: "Modern slim televisions pack sensitive power supplies, LED backlight strips, T-Con timing boards, and mainboards behind fragile glass panels. We start with careful voltage and board-level inspection at home, clearly telling you when a repair makes financial sense versus when a panel fault is uneconomical to fix.",
    supportedTypes: [
      "Full HD & 4K LED TVs",
      "Smart TVs (Android TV, Google TV & manufacturer OS models)",
      "LCD TVs (where parts remain available)",
      "QLED & OLED TVs (board & power diagnosis; panel availability confirmed case by case)"
    ],
    problems: [
      {
        issue: "Sound plays normally, but screen is dark or dim",
        symptoms: "You hear channels or apps clearly while the screen appears black or very faint under a flashlight.",
        causes: "Burnt LED backlight strip(s) inside the panel stack, weak backlight inverter/driver circuit, or failed power-board LED output.",
        solution: "Confirm backlight rail output with a tester and check whether a faint image exists; replace matched backlight strips carefully only after customer quote approval."
      },
      {
        issue: "TV not turning on / blinking standby light",
        symptoms: "Red standby light stays dead or blinks in a sequence with no picture or sound.",
        causes: "Power-supply board capacitor/MOSFET failure from power surges, damaged mainboard regulator, or shorted backlight rail.",
        solution: "Inspect standby 5V/12V rails and mainboard boot signals to distinguish power-board repair from mainboard replacement."
      },
      {
        issue: "No picture, lines, or flickering display",
        symptoms: "Vertical/horizontal bars, doubled image, grey wash, or half-screen distortion.",
        causes: "Loose LVDS/flex cable, defective T-Con board, moisture corrosion on tab bonds, or physical liquid/impact panel damage.",
        solution: "Isolate T-Con/cable faults from actual panel failure. We advise honestly when a screen panel itself is damaged and replacement isn't economical—never overpromising panel fixes."
      },
      {
        issue: "Mainboard & HDMI / connectivity faults",
        symptoms: "HDMI ports show 'No Signal', Wi-Fi drops repeatedly, or audio/video cuts out.",
        causes: "Static-damaged HDMI IC, loose port solder joints, or failing mainboard Wi-Fi/processor module.",
        solution: "Test cables/external sources first, inspect HDMI ports for pin damage, and quote board repair or replacement transparently."
      },
      {
        issue: "Smart TV stuck on logo or boot loop",
        symptoms: "Restarts endlessly at the brand logo or freezes on the Android/Google TV startup screen.",
        causes: "Corrupted eMMC flash/firmware update, interrupted power during update, or failing mainboard memory.",
        solution: "Attempt safe software recovery/reset where supported, or diagnose mainboard hardware if storage memory has failed."
      }
    ],
    safetyNote: "Keep liquids away from the lower screen bezel (moisture dripping into bottom ribbon tabs causes permanent display lines). Never open a TV rear panel yourself—power boards store high voltage even after unplugging.",
    careNote: "We never guarantee cracked or shattered LCD/LED/OLED panel replacement unless matching panel availability and cost are confirmed after inspection—often replacing the TV is smarter if a screen panel is broken.",
    faqs: [
      {
        q: "Can a TV with sound but a black screen usually be repaired?",
        a: "Often yes—that symptom commonly points to failed LED backlight strips or a backlight driver issue rather than a broken glass panel. Inspection confirms the exact fault and quote."
      },
      {
        q: "Do you replace cracked or broken TV screens?",
        a: "Cracked panel availability varies heavily by size and model, and often costs close to a new TV. We inspect and advise honestly rather than promising panel replacement upfront."
      },
      {
        q: "Do you repair Android TV and Google TV boot-loop issues?",
        a: "Yes—we diagnose whether the restart loop is caused by firmware corruption, a power-board droop, or a failing mainboard."
      },
      {
        q: "How does the ₹299 inspection work for TVs?",
        a: "A technician visits your Bengaluru home for ₹299, diagnoses the fault, and provides a fixed quote before work begins. The ₹299 adjusts toward labour if you approve the repair."
      },
      {
        q: "What warranty applies to TV repairs?",
        a: "Completed repairs and fitted replacement parts supplied by Worldwide Services carry a 6-month written warranty for the repaired fault."
      }
    ]
  }
];

function getServiceById(id) {
  return SERVICES.find((s) => s.id === id) || null;
}

module.exports = { SERVICES, getServiceById };
