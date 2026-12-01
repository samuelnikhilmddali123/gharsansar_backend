/**
 * Official Milton Drinkware Sept 2026 PDF product specifications, official model names,
 * multi-size variants, and image-verified color variant groupings.
 * Source: backend/public/products/Milton Water Bottle/DrinkWare Sept 2026 - LOW VER(1).PDF
 */

export interface MiltonSizeVariant {
  label: string;
  capacityMl: number;
  capacityText: string;
  mrp?: number;
}

export interface MiltonColorInfo {
  group: string;
  colorLabel: string;
  swatchHex: string;
}

export interface MiltonPdfSpec {
  model: string;
  series: string;
  construction: string;
  insulation?: string;
  steelGrade: string;
  certification?: string;
  lidType?: string;
  highlights?: string;
  capacityText: string;
  sizes?: MiltonSizeVariant[];
}

export interface VisualMiltonEntry {
  modelKey: keyof typeof MODELS;
  officialTitle: string;
  colorGroup?: string;
  colorLabel: string;
  swatchHex?: string;
}

const makeSizes = (items: Array<[number, number?]>): MiltonSizeVariant[] =>
  items.map(([ml, mrp]) => ({
    label: ml >= 1000 && ml % 1000 === 0 ? `${ml / 1000} L (${ml} ml)` : `${ml} ml`,
    capacityMl: ml,
    capacityText: `${ml} ml`,
    mrp,
  }));

export const MODELS = {
  // --- Thermosteel Classic Series (IS 17526, SS 304 Inside & Outside, Copper-Coated, 24H Hot & Cold) ---
  ancy: {
    model: "Ancy",
    series: "Thermosteel Classic Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Screw Lid with Detachable Carry Strap",
    highlights: "Dual-Tone Powder Finish · Easy to Clean · Leak-Proof",
    capacityText: "500 ml – 1000 ml",
    sizes: makeSizes([[500, 955], [750, 1170], [1000, 1345]]),
  },
  aura: {
    model: "Aura",
    series: "Thermosteel Classic Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Wide Screw Lid with Carry Strap",
    highlights: "Easy to Clean & Drink · Leak-Proof",
    capacityText: "500 ml – 1000 ml",
    sizes: makeSizes([[500, 900], [750, 1105], [1000, 1270]]),
  },
  auraProudlyIndian: {
    model: "Aura 750 Proudly Indian",
    series: "Thermosteel Proudly Indian Edition",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Screw Lid with Carry Strap",
    highlights: "Vande Mataram Graphic Edition · Leak-Proof",
    capacityText: "750 ml",
    sizes: makeSizes([[500, 900], [750, 1215], [1000, 1270]]),
  },
  auraCanvas: {
    model: "Aura Canvas",
    series: "Thermosteel Classic Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Brushed Stainless Steel Screw Cap",
    highlights: "Dual-Shade Gradient Finish · Leak-Proof",
    capacityText: "750 ml – 1000 ml",
    sizes: makeSizes([[750, 1170], [1000, 1345]]),
  },
  smarty: {
    model: "Smarty",
    series: "Thermosteel Classic Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Screw Lid with Vertical Silicone Carry Loop",
    highlights: "Color-Matched Collar Ring · Leak-Proof",
    capacityText: "600 ml – 900 ml",
    sizes: makeSizes([[600, 980], [900, 1130]]),
  },
  ecoFlip: {
    model: "Eco Flip",
    series: "Thermosteel Classic Flask",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Insulated Cup Cap & Inner Push-Button Pour Stopper",
    highlights: "Leak-Proof Flask · Stainless Steel Base Ring",
    capacityText: "350 ml – 1000 ml",
    sizes: makeSizes([[350, 720], [500, 810], [750, 1090], [1000, 1210]]),
  },
  flipLid: {
    model: "Flip Lid Thermosteel Flask",
    series: "Thermosteel Classic Flask",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Insulated Cup Cap with Flip-Pour Stopper",
    highlights: "All-Stainless Flask · Fits Backpack Side Pocket",
    capacityText: "350 ml – 1000 ml",
    sizes: makeSizes([[350, 785], [500, 885], [750, 1185], [1000, 1315]]),
  },
  glassyFlask: {
    model: "Glassy Flask",
    series: "Thermosteel Classic Flask",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Threaded Mug-Style Cap with Carry Handle",
    highlights: "Leak-Proof Vacuum Flask · Convenient Pouring",
    capacityText: "350 ml – 1000 ml",
    sizes: makeSizes([[350, 850], [500, 915], [750, 1220], [1000, 1375]]),
  },
  duoDlx: {
    model: "Duo DLX",
    series: "Thermosteel Classic Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Fluted Threaded Stainless Steel Cap",
    highlights: "Sculpted Petal Base Contour · Leak-Proof",
    capacityText: "350 ml – 1000 ml",
    sizes: makeSizes([[350, 820], [500, 925], [750, 1185], [1000, 1315]]),
  },
  duoDlxJacket: {
    model: "Duo DLX (With Jacket)",
    series: "Thermosteel Classic Series (1+ Liters)",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Fluted Stainless Steel Cap + Protective Travel Jacket with Strap",
    highlights: "Includes Milton Thermosteel Carrying Pouch · Petal Base",
    capacityText: "1500 ml – 1800 ml",
    sizes: makeSizes([[1500, 2125], [1800, 2235]]),
  },
  duoDlxHandle: {
    model: "Duo DLX (With Handle)",
    series: "Thermosteel Classic Series (1+ Liters)",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Fluted Stainless Steel Cap + Top Grab Handle",
    highlights: "Heavy-Duty Carry Handle · Large Capacity",
    capacityText: "2000 ml – 2200 ml",
    sizes: makeSizes([[2000, 2345], [2200, 2455]]),
  },
  optima: {
    model: "Optima",
    series: "Thermosteel Beverage Flask",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Twist-Off Stainless Steel Storage Cap (Sugar Cube / Tea Bag Compartment)",
    highlights: "Wide Mouth · Compact Office & Travel Flask",
    capacityText: "350 ml – 500 ml",
    sizes: makeSizes([[350, 765], [420, 795], [500, 845]]),
  },
  crown: {
    model: "Crown",
    series: "Thermosteel Classic Flask",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Double-Ribbed Wide Stainless Steel Screw Cap",
    highlights: "Easy-Grip Knurled Steel Lid · Leak-Proof",
    capacityText: "400 ml – 900 ml",
    sizes: makeSizes([[400, 750], [600, 835], [900, 1125]]),
  },
  felice: {
    model: "Felice",
    series: "Thermosteel Classic Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Screw Lid with Side Button & Hinged Silicone Carry Loop",
    highlights: "Silicone Loop for Easy Carrying · Leak-Proof",
    capacityText: "700 ml – 1000 ml",
    sizes: makeSizes([[700, 980], [900, 1130], [1000, 1285]]),
  },
  elfin: {
    model: "Elfin",
    series: "Thermosteel Classic Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Wide Brushed Stainless Steel Screw Cap",
    highlights: "Clean Straight Cylinder · Easy to Clean & Refrigerator Friendly",
    capacityText: "300 ml – 750 ml",
    sizes: makeSizes([[300, 720], [500, 845], [750, 1135]]),
  },
  fame: {
    model: "Fame",
    series: "Thermosteel Classic Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Smooth Brushed Stainless Steel Screw Cap",
    highlights: "Sleek Tapered Neck · Leak-Proof",
    capacityText: "600 ml – 1000 ml",
    sizes: makeSizes([[600, 1015], [800, 1235], [1000, 1395]]),
  },
  prudent: {
    model: "Prudent",
    series: "Thermosteel Classic Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Fluted Screw Lid /Flip Cap with Carry Strap",
    highlights: "Ergonomic Contoured Profile · Leak-Proof",
    capacityText: "350 ml – 1000 ml",
    sizes: makeSizes([[350, 830], [500, 920], [800, 1185], [1000, 1420]]),
  },
  elate: {
    model: "Elate",
    series: "Thermosteel Contoured Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Fluted Stainless Steel Screw Cap",
    highlights: "Pinched Hourglass Ergonomic Body · Leak-Proof",
    capacityText: "750 ml – 1000 ml",
    sizes: makeSizes([[750, 1015], [1000, 1235]]),
  },
  grip: {
    model: "Gripper Thermosteel",
    series: "Thermosteel Classic Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Brushed Stainless Steel Screw Cap",
    highlights: "Contoured Side Finger-Grip Indents · Non-Slip Hold",
    capacityText: "500 ml – 1000 ml",
    sizes: makeSizes([[500, 900], [750, 1105], [1000, 1270]]),
  },

  // --- Thermosteel Sports Series ---
  superTwin: {
    model: "Super Twin",
    series: "Thermosteel Sports Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Twin Lid (2 Ways to Drink: Sipper Spout + Wide Gulp Mouth)",
    highlights: "Textured Silicone Grip Sleeve · Integrated Carry Loop",
    capacityText: "600 ml – 900 ml",
    sizes: makeSizes([[600, 1195], [900, 1385]]),
  },
  dualFlow: {
    model: "Dual Flow",
    series: "Thermosteel Sports Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Twin Lid (Sip & Gulp Dual-Opening Spout)",
    highlights: "One-Touch Push-Button Latch Lid · Carry Loop",
    capacityText: "600 ml – 900 ml",
    sizes: makeSizes([[600, 1170], [900, 1365]]),
  },
  dualFlowProudlyIndian: {
    model: "Dual Flow 600 Proudly Indian",
    series: "Thermosteel Sports Proudly Indian Edition",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Twin Lid (Sip & Gulp Dual-Opening Spout)",
    highlights: "Tricolor India Graphic Edition · Push-Button Lock",
    capacityText: "600 ml",
    sizes: makeSizes([[600, 1285], [900, 1365]]),
  },
  rush: {
    model: "Rush",
    series: "Thermosteel Sports Series (1+ Liters)",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Lockable Push-Button Spout Lid with Sipper Straw",
    highlights: "Easy-to-Pour Wide Spout · Detachable Adjustable Shoulder Strap",
    capacityText: "1200 ml – 1800 ml",
    sizes: makeSizes([[1200, 1800], [1500, 2290], [1800, 2400]]),
  },
  hike: {
    model: "Hike",
    series: "Thermosteel Sports Series (Easy Spout Lid)",
    construction: "Double-Wall Vacuum Insulated Stainless Steel",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Easy Spout Lid with Hinged Folding Carry Handle",
    highlights: "Protective Anti-Slip Silicone Base Boot · Wide Mouth",
    capacityText: "600 ml – 1200 ml",
    sizes: makeSizes([[600, 1200], [750, 1310], [1000, 1420], [1200, 1690]]),
  },
  sparkle: {
    model: "Sparkle",
    series: "Thermosteel Sports Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Wide-Mouth Twist Spout Lid with Integrated Carry Loop",
    highlights: "Ribbed Grip Rings · Leak-Proof · Easy to Pour",
    capacityText: "600 ml – 900 ml",
    sizes: makeSizes([[600, 1090], [900, 1280]]),
  },
  atlantis: {
    model: "Atlantis",
    series: "Thermosteel Sports Series",
    construction: "Double-Wall Vacuum Insulated Stainless Steel",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Smoked Tinted Dome Push-Button Spout Lid",
    highlights: "One-Hand Flip Lock · Hygiene Dust-Cover Dome",
    capacityText: "600 ml – 900 ml",
    sizes: makeSizes([[600, 1090], [900, 1280]]),
  },
  artesia: {
    model: "Artesia",
    series: "Thermosteel Sports Series",
    construction: "Double-Wall Vacuum Insulated Stainless Steel",
    insulation: "24 Hours Hot & Cold",
    steelGrade: "SS 304 Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Clear Hinged-Dome Push-Button Spout Lid",
    highlights: "Metallic Pin Hinge Lock · Stainless Steel Base Collar",
    capacityText: "600 ml – 900 ml",
    sizes: makeSizes([[600, 1090], [900, 1280]]),
  },

  // --- On-The-Go Tumbler Series (1+ Liters) ---
  malmo: {
    model: "Malmo",
    series: "On-The-Go Series (1+ Liters)",
    construction: "Double-Wall Vacuum Insulated Stainless Steel",
    insulation: "Up to 18 Hours Cold · 12 Hours Hot",
    steelGrade: "SS 304 Food-Grade Stainless Steel",
    lidType: "2-in-1 Drink Lid with Reusable Stainless Steel Straw & Silicone Seal",
    highlights: "Sturdy Ergonomic Handle · Tapered Car Cup-Holder Base",
    capacityText: "1200 ml",
    sizes: makeSizes([[1200, 1910]]),
  },
  myTumbler: {
    model: "My Tumbler",
    series: "On-The-Go Series (1+ Liters)",
    construction: "Double-Wall Vacuum Insulated Stainless Steel",
    insulation: "Up to 18 Hours Cold · 12 Hours Hot",
    steelGrade: "SS 304 Food-Grade Stainless Steel",
    lidType: "Splash-Proof Crescent Slider Lid with Reusable Stainless Steel Straw",
    highlights: "Advanced Silicone Seal · Sturdy Handle · Car Cup-Holder Friendly",
    capacityText: "1200 ml",
    sizes: makeSizes([[1200, 1750]]),
  },
  myTumblerStudio: {
    model: "My Tumbler Studio",
    series: "On-The-Go Studio Series (1+ Liters)",
    construction: "Double-Wall Vacuum Insulated Stainless Steel",
    insulation: "Up to 18 Hours Cold · 12 Hours Hot",
    steelGrade: "SS 304 Food-Grade Stainless Steel",
    lidType: "Splash-Proof Lid with Stainless Steel Straw & Silicone Seal",
    highlights: "Designer Graphic Print · Sturdy Carry Handle",
    capacityText: "1200 ml",
    sizes: makeSizes([[1200, 1795]]),
  },
  myTumblerCanvas: {
    model: "My Tumbler Canvas",
    series: "On-The-Go Canvas Series (1+ Liters)",
    construction: "Double-Wall Vacuum Insulated Stainless Steel",
    insulation: "Up to 18 Hours Cold · 12 Hours Hot",
    steelGrade: "SS 304 Food-Grade Stainless Steel",
    lidType: "Splash-Proof Lid with Stainless Steel Straw & Silicone Seal",
    highlights: "Dual-Tone Ombre Gradient · Sturdy Carry Handle",
    capacityText: "1200 ml",
    sizes: makeSizes([[1200, 1750]]),
  },

  // --- Pocket / Mini & Kids Series ---
  tiny: {
    model: "Tiny",
    series: "Thermosteel Pocket-Friendly Series",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "18 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Screw Cap with Built-In Arched Carry Ring",
    highlights: "Pocket-Friendly Compact Size · Fits Purse & Lunch Bag",
    capacityText: "180 ml – 350 ml",
    sizes: makeSizes([[180, 700], [260, 750], [350, 805]]),
  },
  tinyProudlyIndian: {
    model: "Tiny 350 Proudly Indian",
    series: "Thermosteel Pocket Proudly Indian Edition",
    construction: "Double-Wall Vacuum Insulated with Copper-Coated Inner Layer",
    insulation: "18 Hours Hot & Cold",
    steelGrade: "SS 304 (Inside & Outside)",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Screw Cap with Built-In Arched Carry Ring",
    highlights: "Tricolor Brushstroke Edition · Pocket-Friendly",
    capacityText: "350 ml",
    sizes: makeSizes([[180, 700], [260, 750], [350, 885]]),
  },
  starlit: {
    model: "Starlit",
    series: "Thermosteel Mini Series",
    construction: "Double-Wall Vacuum Insulated Stainless Steel",
    insulation: "18 Hours Hot & Cold",
    steelGrade: "SS 304 Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Sleek Screw Cap with Metallic Rose-Gold Accent Ring",
    highlights: "Pocket-Friendly · Sleek Handbag & Desk Silhouette",
    capacityText: "270 ml – 320 ml",
    sizes: makeSizes([[270, 865], [320, 920]]),
  },
  miniMate: {
    model: "Mini Mate",
    series: "Thermosteel Mini Series",
    construction: "Double-Wall Vacuum Insulated Stainless Steel",
    insulation: "18 Hours Hot & Cold",
    steelGrade: "SS 304 Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Color-Matched Flush Stepped Screw Lid",
    highlights: "Pastel Matte Finish · Pocket-Friendly Compact Carry",
    capacityText: "200 ml – 300 ml",
    sizes: makeSizes([[200, 745], [300, 810]]),
  },
  charmyBarbie: {
    model: "Charmy (Barbie Edition)",
    series: "Thermosteel Kids Series",
    construction: "Double-Wall Vacuum Insulated Stainless Steel",
    insulation: "18 Hours Hot & Cold",
    steelGrade: "SS 304 Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17526 (ISI Mark)",
    lidType: "Push-Button Pop-Up Straw Lid",
    highlights: "Official Barbie Graphic · Detachable Adjustable Shoulder Strap",
    capacityText: "350 ml – 450 ml",
    sizes: makeSizes([[350, 1055], [450, 1080]]),
  },

  // --- Unisteel Single-Walled Series (IS 17803) ---
  aqua: {
    model: "Aqua",
    series: "Unisteel Single-Walled Series",
    construction: "Single-Walled High-Grade Stainless Steel",
    insulation: "Non-Insulated (Refrigerator Safe · Fast Chilling)",
    steelGrade: "Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17803 (ISI Mark)",
    lidType: "Leak-Proof Rounded Stainless Steel Screw Cap",
    highlights: "Lightweight · Rust-Free · Refrigerator & Gym Compatible",
    capacityText: "500 ml – 1000 ml",
    sizes: makeSizes([[500, 360], [750, 405], [1000, 455]]),
  },
  aquaProudlyIndian: {
    model: "Aqua 750 Proudly Indian",
    series: "Unisteel Proudly Indian Edition",
    construction: "Single-Walled High-Grade Stainless Steel",
    insulation: "Non-Insulated (Refrigerator Safe)",
    steelGrade: "Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17803 (ISI Mark)",
    lidType: "Leak-Proof Stainless Steel Cap",
    highlights: "Proudly Indian Fingerprint Edition · Lightweight & Rust-Free",
    capacityText: "750 ml",
    sizes: makeSizes([[500, 360], [750, 465], [1000, 455]]),
  },
  aero: {
    model: "Aero",
    series: "Unisteel Single-Walled Classic Series",
    construction: "Single-Walled High-Grade Stainless Steel",
    insulation: "Non-Insulated (Refrigerator Safe)",
    steelGrade: "Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17803 (ISI Mark)",
    lidType: "Stainless Steel Cap with Rope Carry Loop",
    highlights: "Lightweight · Rust-Free · Fits Fridge Door Pockets",
    capacityText: "750 ml – 1000 ml",
    sizes: makeSizes([[750, 425], [1000, 450]]),
  },
  handyUnisteel: {
    model: "Handy",
    series: "Unisteel Classic Series",
    construction: "Single-Walled High-Grade Stainless Steel",
    insulation: "Non-Insulated (Refrigerator Safe)",
    steelGrade: "Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17803 (ISI Mark)",
    lidType: "Color-Matched Screw Cap with Rope Carry Loop",
    highlights: "Gloss Coat Finish · Lightweight · Fridge Friendly",
    capacityText: "650 ml – 1000 ml",
    sizes: makeSizes([[650, 390], [850, 435], [1000, 470]]),
  },
  drift3Pc: {
    model: "Drift 3 Pc Bottle Set",
    series: "Unisteel Gift & Multi-Pack Series",
    construction: "Single-Walled High-Grade Stainless Steel (Set of 3 Bottles)",
    insulation: "Non-Insulated (Refrigerator Safe)",
    steelGrade: "Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17803 (ISI Mark)",
    lidType: "Leak-Proof Screw Lid with Grey Carry Loop",
    highlights: "3-Bottle Family Combo · Lightweight & Rust-Free",
    capacityText: "750 ml / 1000 ml each (Set of 3)",
    sizes: makeSizes([[750, 1080], [1000, 1165]]),
  },
  marine: {
    model: "Marine (2 Lids Inside Box)",
    series: "Unisteel Sports Series",
    construction: "Single-Walled High-Grade Stainless Steel",
    insulation: "Non-Insulated (Refrigerator Safe)",
    steelGrade: "Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17803 (ISI Mark)",
    lidType: "Includes 2 Lids Inside Box (Spout Lid + Plain Loop Lid)",
    highlights: "Astronaut Graphic Print · Wrist Carry Strap · Wide Mouth",
    capacityText: "900 ml",
    sizes: makeSizes([[900, 490]]),
  },
  maverick: {
    model: "Maverick",
    series: "Unisteel Sports Series",
    construction: "Single-Walled High-Grade Stainless Steel",
    insulation: "Non-Insulated (Refrigerator Safe)",
    steelGrade: "Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17803 (ISI Mark)",
    lidType: "Hinged Loop Sipper Lid with Detachable Wrist Strap",
    highlights: "Lightweight · Rust-Free · Leak-Proof Seal",
    capacityText: "600 ml – 1000 ml",
    sizes: makeSizes([[600, 410], [750, 430], [1000, 480]]),
  },
  reva: {
    model: "Reva",
    series: "Unisteel Sports Series (Twin Lid)",
    construction: "Single-Walled High-Grade Stainless Steel",
    insulation: "Non-Insulated (Refrigerator Safe)",
    steelGrade: "Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17803 (ISI Mark)",
    lidType: "Smoked Dome Flip-Lock Lid with Carry Loop",
    highlights: "Lightweight · One-Hand Push-Button Opening · Leak-Proof",
    capacityText: "600 ml – 900 ml",
    sizes: makeSizes([[600, 410], [900, 460]]),
  },
  vogue: {
    model: "Vogue",
    series: "Unisteel Sports Series",
    construction: "Single-Walled High-Grade Stainless Steel",
    insulation: "Non-Insulated (Refrigerator Safe)",
    steelGrade: "Food-Grade Stainless Steel",
    certification: "BIS Certified · IS 17803 (ISI Mark)",
    lidType: "Translucent Hinged Spout Lid",
    highlights: "Lightweight · Rust-Free · Everyday Sports Hydration",
    capacityText: "500 ml – 750 ml",
    sizes: makeSizes([[500, 360], [750, 385]]),
  },
  lunchExpressOdyssey: {
    model: "Odyssey 3 (Lunch Express)",
    series: "Thermoware Insulated Tiffin",
    construction: "PU Insulated Plastic Jacket with 3 Stainless Steel Containers",
    insulation: "Keeps Food Hot for Hours",
    steelGrade: "Food-Grade SS Inner Containers · BPA-Free Outer Body",
    lidType: "Twist-Lock Carry Lid with Shoulder Strap",
    highlights: "3 SS Containers · Leak-Proof · Easy Office & Travel Carry",
    capacityText: "3 Stainless Steel Containers",
  },
} satisfies Record<string, MiltonPdfSpec>;

const SWATCH_COLORS: Array<[RegExp, string]> = [
  [/pastel aqua|aqua blue|aqua\b(?! green)/i, "#67E8F9"],
  [/sky blue|light blue|ice blue/i, "#7DD3FC"],
  [/navy|dark blue/i, "#1E3A5F"],
  [/royal blue|blue/i, "#2563EB"],
  [/black|charcoal/i, "#1F2937"],
  [/white|ivory|cream/i, "#F5F5F0"],
  [/aqua green|turquoise|teal/i, "#0D9488"],
  [/mint/i, "#86EFAC"],
  [/lime/i, "#84CC16"],
  [/emerald/i, "#059669"],
  [/olive|sage|dark green/i, "#6B7F5E"],
  [/green/i, "#16A34A"],
  [/ruby red|coral red|\bred\b/i, "#DC2626"],
  [/magenta|ruby pink/i, "#DB2777"],
  [/peach|coral pink/i, "#FB923C"],
  [/rose pink|blush pink|pastel pink|\bpink\b/i, "#F472B6"],
  [/lavender/i, "#C084FC"],
  [/purple/i, "#7C3AED"],
  [/orange|copper/i, "#EA580C"],
  [/yellow/i, "#FACC15"],
  [/gold/i, "#D97706"],
  [/beige/i, "#D6C5A9"],
  [/silver|stainless steel/i, "#CBD5E1"],
  [/grey|gray/i, "#6B7280"],
];

export function resolveColorSwatchHex(label: string): string {
  for (const [regex, hex] of SWATCH_COLORS) {
    if (regex.test(label)) return hex;
  }
  return "#9CA3AF";
}

const normalizeKey = (s: string): string =>
  decodeURIComponent(s || "")
    .split(/[\\/]/)
    .pop()!
    .toLowerCase()
    .replace(/\.webp$/i, "")
    .replace(/[–—]/g, "-")
    .replace(/[“”"]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\.+$/, "")
    .trim();

/**
 * 100% Image-verified mapping for all 160 Milton bottle images against the Sept 2026 PDF.
 * Bottles share a `colorGroup` ONLY when their actual photos share the identical mold & cap.
 */
const RAW_IMAGE_CATALOG: Record<string, VisualMiltonEntry> = {
  // --- Proudly Indian Editions (PDF p.3) ---
  "Aqua 750 Proudly Indian": { modelKey: "aquaProudlyIndian", officialTitle: "Milton Aqua 750 Proudly Indian Water Bottle", colorLabel: "Navy Blue" },
  "Aura 750 Proudly Indian": { modelKey: "auraProudlyIndian", officialTitle: "Milton Aura 750 Proudly Indian Thermosteel Bottle", colorLabel: "Navy Blue" },
  "Dual flow 600 Proudly Indian": { modelKey: "dualFlowProudlyIndian", officialTitle: "Milton Dual Flow 600 Proudly Indian Thermosteel Bottle", colorLabel: "Black" },
  "Tiny 350 Proudly Indian": { modelKey: "tinyProudlyIndian", officialTitle: "Milton Tiny 350 Proudly Indian Thermosteel Bottle", colorLabel: "Black" },

  // --- Ancy Dual-Tone (PDF p.6-7) [Mold: Dual-tone straight cylinder + painted cap w/ brushed center + black collar strap] ---
  "Dual-Tone Pink & Red Stainless Steel Water Bottle with Carrying Strap": { modelKey: "ancy", officialTitle: "Milton Ancy Thermosteel Bottle - Pink & Red", colorGroup: "ancy-dual-tone", colorLabel: "Pink & Red", swatchHex: "#EF4444" },
  "Dual-Tone White & Purple Stainless Steel Water Bottle with Carrying Strap": { modelKey: "ancy", officialTitle: "Milton Ancy Thermosteel Bottle - White & Purple", colorGroup: "ancy-dual-tone", colorLabel: "White & Purple", swatchHex: "#7C3AED" },
  "Mint Green & Teal Stainless Steel Water Bottle with Carrying Strap": { modelKey: "ancy", officialTitle: "Milton Ancy Thermosteel Bottle - Mint Green & Teal", colorGroup: "ancy-dual-tone", colorLabel: "Mint Green & Teal", swatchHex: "#0D9488" },

  // --- Aura (PDF p.7) [Mold: Solid straight cylinder + painted cap w/ brushed center + black collar strap] ---
  "Matte Black Stainless Steel Water Bottle": { modelKey: "aura", officialTitle: "Milton Aura Thermosteel Bottle - Matte Black", colorGroup: "aura-painted-cap-strap", colorLabel: "Matte Black" },
  "Matte Navy Blue Stainless Steel Water Bottle with Carrying Strap": { modelKey: "aura", officialTitle: "Milton Aura Thermosteel Bottle - Matte Navy Blue", colorGroup: "aura-painted-cap-strap", colorLabel: "Matte Navy Blue" },
  "Peach Pink Stainless Steel Water Bottle": { modelKey: "aura", officialTitle: "Milton Aura Thermosteel Bottle - Peach Pink", colorGroup: "aura-painted-cap-strap", colorLabel: "Peach Pink" },
  "Stainless Steel Silver Water Bottle with Black Cap and Carrying Strap": { modelKey: "aura", officialTitle: "Milton Aura Thermosteel Bottle - Stainless Steel Silver", colorGroup: "aura-painted-cap-strap", colorLabel: "Silver" },

  // --- Aura Brushed-Cap w/ Black Loop Collar [Mold: Straight cylinder + tall brushed steel cap + black loop collar] ---
  "Milton Thermosteel Bottle - Blush Pink with Stainless Steel Cap & Carry Loop": { modelKey: "aura", officialTitle: "Milton Aura Thermosteel Bottle - Blush Pink (Carry Loop)", colorGroup: "aura-steel-cap-loop", colorLabel: "Blush Pink" },
  "Milton Thermosteel Bottle - Charcoal Grey with Stainless Steel Cap & Carry Loop": { modelKey: "aura", officialTitle: "Milton Aura Thermosteel Bottle - Charcoal Grey (Carry Loop)", colorGroup: "aura-steel-cap-loop", colorLabel: "Charcoal Grey" },
  "Milton Thermosteel Bottle - Pastel Mint Green with Stainless Steel Cap": { modelKey: "aura", officialTitle: "Milton Aura Thermosteel Bottle - Pastel Mint Green (Carry Loop)", colorGroup: "aura-steel-cap-loop", colorLabel: "Pastel Mint Green" },
  "Milton Thermosteel Bottle - Stainless Steel Silver with Screw Cap": { modelKey: "aura", officialTitle: "Milton Aura Thermosteel Bottle - Silver (Carry Loop)", colorGroup: "aura-steel-cap-loop", colorLabel: "Silver" },

  // --- Elfin Straight Cylinder Tall Brushed Steel Cap (PDF p.9) [Mold: Clean straight cylinder + tall brushed steel cap] ---
  "Milton Aura Thermosteel Bottle - Lavender Purple": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Lavender Purple", colorGroup: "elfin-cylinder", colorLabel: "Lavender Purple" },
  "Milton Aura Thermosteel Bottle - Lime Green": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Bright Lime Green", colorGroup: "elfin-cylinder", colorLabel: "Lime Green" },
  "Milton Aura Thermosteel Bottle - Matte Black": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Matte Black", colorGroup: "elfin-cylinder", colorLabel: "Matte Black" },
  "Milton Aura Thermosteel Bottle - Mint Green": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Mint Green", colorGroup: "elfin-cylinder", colorLabel: "Mint Green" },
  "Milton Aura Thermosteel Bottle - Pastel Aqua Blue": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Pastel Aqua Blue", colorGroup: "elfin-cylinder", colorLabel: "Pastel Aqua Blue" },
  "Milton Aura Thermosteel Bottle - Pastel Aqua Mint": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Pastel Aqua Mint", colorGroup: "elfin-cylinder", colorLabel: "Pastel Aqua Mint" },
  "Milton Aura Thermosteel Bottle - Ruby Red": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Ruby Red", colorGroup: "elfin-cylinder", colorLabel: "Ruby Red" },
  "Milton Emerald Green Thermosteel Bottle": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Emerald Green", colorGroup: "elfin-cylinder", colorLabel: "Emerald Green" },
  "Milton Lime Green Thermosteel Bottle": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Lime Green", colorGroup: "elfin-cylinder", colorLabel: "Lime Green (Satin)" },
  "Milton Magenta Thermosteel Bottle": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Magenta", colorGroup: "elfin-cylinder", colorLabel: "Magenta" },
  "Milton Pastel Pink Thermosteel Bottle": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Pastel Pink", colorGroup: "elfin-cylinder", colorLabel: "Pastel Pink" },
  "Milton Purple Thermosteel Bottle": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Purple", colorGroup: "elfin-cylinder", colorLabel: "Purple" },
  "Milton Rose Pink Thermosteel Bottle": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Rose Pink", colorGroup: "elfin-cylinder", colorLabel: "Rose Pink" },
  "Milton Stainless Steel Thermosteel Bottle": { modelKey: "elfin", officialTitle: "Milton Elfin Thermosteel Bottle - Stainless Steel", colorGroup: "elfin-cylinder", colorLabel: "Stainless Steel" },

  // --- Aura Canvas Gradient (PDF p.7 bottom) [Mold: Tapered shoulder ombre gradient + tall brushed steel cap] ---
  "Milton Frost White to Deep Teal Gradient Thermosteel Bottle": { modelKey: "auraCanvas", officialTitle: "Milton Aura Canvas Thermosteel Bottle - Frost White to Teal", colorGroup: "aura-canvas-gradient", colorLabel: "Frost White to Teal", swatchHex: "#0D9488" },
  "Milton Lavender Mint Gradient Thermosteel Bottle": { modelKey: "auraCanvas", officialTitle: "Milton Aura Canvas Thermosteel Bottle - Lavender Mint", colorGroup: "aura-canvas-gradient", colorLabel: "Lavender Mint", swatchHex: "#C084FC" },
  "Milton Mint to Teal Gradient Thermosteel Bottle": { modelKey: "auraCanvas", officialTitle: "Milton Aura Canvas Thermosteel Bottle - Mint to Teal", colorGroup: "aura-canvas-gradient", colorLabel: "Mint to Teal", swatchHex: "#2DD4BF" },

  // --- Smarty (PDF p.7 middle right) [Mold: Collar ring + vertical top silicone carry loop] ---
  "Milton Aqua Bottle - Navy Blue": { modelKey: "smarty", officialTitle: "Milton Smarty Thermosteel Bottle - Navy Blue", colorGroup: "smarty-loop", colorLabel: "Navy Blue" },
  "Milton Aqua Bottle - Peach Pink": { modelKey: "smarty", officialTitle: "Milton Smarty Thermosteel Bottle - Peach Pink", colorGroup: "smarty-loop", colorLabel: "Peach Pink" },
  "Milton Steel Halo Water Bottle - Black": { modelKey: "smarty", officialTitle: "Milton Smarty Thermosteel Bottle - Black", colorGroup: "smarty-loop", colorLabel: "Black" },
  "Milton Steel Halo Water Bottle - Green": { modelKey: "smarty", officialTitle: "Milton Smarty Thermosteel Bottle - Dark Green", colorGroup: "smarty-loop", colorLabel: "Dark Green" },

  // --- Felice (PDF p.9 top) [Mold: Side push button + hinged silicone loop] ---
  "Milton Hydra Water Bottle - Mint Green": { modelKey: "felice", officialTitle: "Milton Felice Thermosteel Bottle - Mint Green", colorGroup: "felice-loop", colorLabel: "Mint Green" },
  "Milton Hydra Water Bottle - Pink": { modelKey: "felice", officialTitle: "Milton Felice Thermosteel Bottle - Pink", colorGroup: "felice-loop", colorLabel: "Pink" },
  "Milton Thermosteel Bottle - Black with Carry Loop": { modelKey: "felice", officialTitle: "Milton Felice Thermosteel Bottle - Matte Black", colorGroup: "felice-loop", colorLabel: "Matte Black" },
  "Milton Thermosteel Bottle - Lime Green with Carry Loop": { modelKey: "felice", officialTitle: "Milton Felice Thermosteel Bottle - Lime Green", colorGroup: "felice-loop", colorLabel: "Lime Green" },

  // --- Super Twin (PDF p.11 top) [Mold: Woven silicone center sleeve + dual Sip & Gulp cap] ---
  "Milton Hydrate Water Bottle - Black & Orange": { modelKey: "superTwin", officialTitle: "Milton Super Twin Thermosteel Bottle - Black & Orange", colorGroup: "super-twin", colorLabel: "Black & Orange", swatchHex: "#EA580C" },
  "Milton Hydrate Water Bottle - Navy Blue & Green": { modelKey: "superTwin", officialTitle: "Milton Super Twin Thermosteel Bottle - Navy Blue & Green", colorGroup: "super-twin", colorLabel: "Navy Blue & Green", swatchHex: "#1E3A5F" },
  "Milton Hydrate Water Bottle - White & Red": { modelKey: "superTwin", officialTitle: "Milton Super Twin Thermosteel Bottle - White & Red", colorGroup: "super-twin", colorLabel: "White & Red", swatchHex: "#DC2626" },

  // --- Dual Flow (PDF p.11 middle) [Mold: Smooth body + push-button twin-lid cap with latch] ---
  "Milton Hydrate Water Bottle - Black": { modelKey: "dualFlow", officialTitle: "Milton Dual Flow Thermosteel Bottle - Black", colorGroup: "dual-flow", colorLabel: "Black" },
  "Milton Hydrate Water Bottle - Blue & Black": { modelKey: "dualFlow", officialTitle: "Milton Dual Flow Thermosteel Bottle - Blue", colorGroup: "dual-flow", colorLabel: "Blue" },
  "Milton Hydrate Water Bottle - Lime Green & Black": { modelKey: "dualFlow", officialTitle: "Milton Dual Flow Thermosteel Bottle - Lime Green", colorGroup: "dual-flow", colorLabel: "Lime Green" },
  "Milton Hydrate Water Bottle - Sky Blue & Black": { modelKey: "dualFlow", officialTitle: "Milton Dual Flow Thermosteel Bottle - Sky Blue", colorGroup: "dual-flow", colorLabel: "Sky Blue" },

  // --- Rush (PDF p.11 bottom) [Mold: Side clips w/ fabric shoulder strap + 1+L body] ---
  "Milton Thermosteel Water Bottle - Beige with Shoulder Strap": { modelKey: "rush", officialTitle: "Milton Rush Thermosteel Bottle - Beige", colorGroup: "rush-strap", colorLabel: "Beige" },
  "Milton Thermosteel Water Bottle - Black with Shoulder Strap": { modelKey: "rush", officialTitle: "Milton Rush Thermosteel Bottle - Black", colorGroup: "rush-strap", colorLabel: "Black" },
  "Milton Thermosteel Water Bottle - Ice Blue with Shoulder Strap": { modelKey: "rush", officialTitle: "Milton Rush Thermosteel Bottle - Ice Blue", colorGroup: "rush-strap", colorLabel: "Ice Blue" },
  "Milton Thermosteel Water Bottle - Navy Blue with Shoulder Strap": { modelKey: "rush", officialTitle: "Milton Rush Thermosteel Bottle - Navy Blue", colorGroup: "rush-strap", colorLabel: "Navy Blue" },

  // --- Hike (PDF p.12 top right) [Mold: Diagonal ribbed silicone boot + easy spout lid + hinged loop] ---
  "Milton Water Bottle - Blue with Lime Green Handle & Base": { modelKey: "hike", officialTitle: "Milton Hike Thermosteel Bottle - Blue & Lime Green", colorGroup: "hike-spout", colorLabel: "Blue & Lime Green", swatchHex: "#2563EB" },
  "Milton Water Bottle - Coral Pink with Beige Handle": { modelKey: "hike", officialTitle: "Milton Hike Thermosteel Bottle - Coral Pink & Beige", colorGroup: "hike-spout", colorLabel: "Coral Pink & Beige", swatchHex: "#FB923C" },
  "Milton Water Bottle - Ivory White with Orange Handle": { modelKey: "hike", officialTitle: "Milton Hike Thermosteel Bottle - Ivory White & Orange", colorGroup: "hike-spout", colorLabel: "Ivory White & Orange", swatchHex: "#EA580C" },
  "Milton Water Bottle - Lavender Pink with Purple Handle": { modelKey: "hike", officialTitle: "Milton Hike Thermosteel Bottle - Lavender Pink & Purple", colorGroup: "hike-spout", colorLabel: "Lavender Pink & Purple", swatchHex: "#C084FC" },

  // --- Sparkle (PDF p.12 middle left) [Mold: Double-ribbed lower grooves + wide black spout cap] ---
  "Milton Thermosteel Bottle - Charcoal Black with Black Lid": { modelKey: "sparkle", officialTitle: "Milton Sparkle Thermosteel Bottle - Charcoal Black", colorGroup: "sparkle-spout", colorLabel: "Charcoal Black" },
  "Milton Thermosteel Bottle - Ivory White": { modelKey: "sparkle", officialTitle: "Milton Sparkle Thermosteel Bottle - Ivory White", colorGroup: "sparkle-spout", colorLabel: "Ivory White" },
  "Milton Thermosteel Bottle - Royal Purple with Black Lid": { modelKey: "sparkle", officialTitle: "Milton Sparkle Thermosteel Bottle - Royal Purple", colorGroup: "sparkle-spout", colorLabel: "Royal Purple" },
  "Milton Thermosteel Bottle - Sage Green with Black Lid": { modelKey: "sparkle", officialTitle: "Milton Sparkle Thermosteel Bottle - Sage Green", colorGroup: "sparkle-spout", colorLabel: "Sage Green" },

  // --- Atlantis (PDF p.12 bottom left) [Mold: Smoked tinted dome push-button lid without vent slots] ---
  "Milton Thermosteel Flask - Black with Black Cap": { modelKey: "atlantis", officialTitle: "Milton Atlantis Thermosteel Flask - Black", colorGroup: "atlantis-dome", colorLabel: "Black" },
  "Milton Thermosteel Flask - Charcoal Black with Black Cap": { modelKey: "atlantis", officialTitle: "Milton Atlantis Thermosteel Flask - Charcoal Black", colorGroup: "atlantis-dome", colorLabel: "Charcoal Black" },
  "Milton Thermosteel Flask - Olive Green with Black Cap": { modelKey: "atlantis", officialTitle: "Milton Atlantis Thermosteel Flask - Olive Green", colorGroup: "atlantis-dome", colorLabel: "Olive Green" },
  "Milton Thermosteel Flask - Red with Black Cap": { modelKey: "atlantis", officialTitle: "Milton Atlantis Thermosteel Flask - Red", colorGroup: "atlantis-dome", colorLabel: "Red" },

  // --- Artesia (PDF p.12 bottom right) [Mold: Clear hinged-dome push lid with slotted air vents] ---
  "Milton Thermosteel Flask - Abstract Multicolor Print": { modelKey: "artesia", officialTitle: "Milton Artesia Thermosteel Flask - Abstract Multicolor", colorGroup: "artesia-clear-dome", colorLabel: "Abstract Multicolor", swatchHex: "#EC4899" },
  "Milton Thermosteel Flask - Black with Transparent Cap": { modelKey: "artesia", officialTitle: "Milton Artesia Thermosteel Flask - Matte Black", colorGroup: "artesia-clear-dome", colorLabel: "Matte Black" },
  "Milton Thermosteel Flask - Colorful Geometric Print": { modelKey: "artesia", officialTitle: "Milton Artesia Thermosteel Flask - Geometric Print", colorGroup: "artesia-clear-dome", colorLabel: "Geometric Print", swatchHex: "#2563EB" },
  "Milton Thermosteel Flask - Lavender Pink with Black Cap": { modelKey: "artesia", officialTitle: "Milton Artesia Thermosteel Flask - Lavender Pink", colorGroup: "artesia-clear-dome", colorLabel: "Lavender Pink" },
  "Milton Thermosteel Flask - Lime Green with Black Cap": { modelKey: "artesia", officialTitle: "Milton Artesia Thermosteel Flask - Lime Green", colorGroup: "artesia-clear-dome", colorLabel: "Lime Green" },
  "Milton Thermosteel Flask - Mountain Print Design": { modelKey: "artesia", officialTitle: "Milton Artesia Thermosteel Flask - Mountain Print", colorGroup: "artesia-clear-dome", colorLabel: "Mountain Print", swatchHex: "#1D4ED8" },
  "Milton Thermosteel Flask - Ruby Red with Black Cap": { modelKey: "artesia", officialTitle: "Milton Artesia Thermosteel Flask - Ruby Red", colorGroup: "artesia-clear-dome", colorLabel: "Ruby Red" },
  "Milton Thermosteel Flask - Silver with Black Cap": { modelKey: "artesia", officialTitle: "Milton Artesia Thermosteel Flask - Silver", colorGroup: "artesia-clear-dome", colorLabel: "Silver" },

  // --- Eco Flip & Flip Lid & Glassy Flask & Crown/Optima (PDF p.8 & p.12) ---
  "Milton Eco-Flip Thermosteel Flask - Green": { modelKey: "ecoFlip", officialTitle: "Milton Eco Flip Thermosteel Flask - Green", colorGroup: "eco-flip", colorLabel: "Green" },
  "Milton Eco-Flip Thermosteel Thermos Flask - Black": { modelKey: "ecoFlip", officialTitle: "Milton Eco Flip Thermosteel Flask - Black", colorGroup: "eco-flip", colorLabel: "Black" },
  "Milton Eco-Flip Thermosteel Thermos Flask - Blue": { modelKey: "ecoFlip", officialTitle: "Milton Eco Flip Thermosteel Flask - Blue", colorGroup: "eco-flip", colorLabel: "Blue" },
  "Milton Thermosteel Flask - Stainless Steel": { modelKey: "flipLid", officialTitle: "Milton Flip Lid Thermosteel Flask - Stainless Steel", colorLabel: "Stainless Steel" },

  "Milton Glassy Thermosteel Flask - Pink": { modelKey: "glassyFlask", officialTitle: "Milton Glassy Thermosteel Flask - White & Pink", colorGroup: "glassy-flask", colorLabel: "White & Pink", swatchHex: "#EC4899" },
  "Milton Thermosteel Flask - Stainless Steel with Beige Handle": { modelKey: "glassyFlask", officialTitle: "Milton Glassy Thermosteel Flask - Stainless Steel & Beige", colorGroup: "glassy-flask", colorLabel: "Stainless Steel & Beige", swatchHex: "#D6C5A9" },

  "Milton Thermosteel Flask - Matte Black with Stainless Steel Cap": { modelKey: "crown", officialTitle: "Milton Crown Thermosteel Flask - Matte Black", colorGroup: "crown-double-ring-flask", colorLabel: "Matte Black" },
  "Milton Thermosteel Flask - Navy Blue with Stainless Steel Cap": { modelKey: "crown", officialTitle: "Milton Crown Thermosteel Flask - Navy Blue", colorGroup: "crown-double-ring-flask", colorLabel: "Navy Blue" },
  "Milton Thermosteel Flask - Ruby Red with Stainless Steel Cap": { modelKey: "crown", officialTitle: "Milton Crown Thermosteel Flask - Ruby Red", colorGroup: "crown-double-ring-flask", colorLabel: "Ruby Red" },
  "Milton Thermosteel Flask - Teal Green with Stainless Steel Cap": { modelKey: "crown", officialTitle: "Milton Crown Thermosteel Flask - Teal Green", colorGroup: "crown-double-ring-flask", colorLabel: "Teal Green" },

  // --- Classic Storage-Cap / Super Fluted-Rim Series ---
  "Milton Classic Thermosteel Bottle - Silver": { modelKey: "optima", officialTitle: "Milton Optima Thermosteel Flask - Silver", colorLabel: "Silver" },
  "Milton Thermosteel Bottle - Aqua Blue": { modelKey: "duoDlx", officialTitle: "Milton Super Thermosteel Bottle - Aqua Blue", colorGroup: "super-steel-rim", colorLabel: "Aqua Blue" },
  "Milton Thermosteel Bottle - Peach Pink": { modelKey: "duoDlx", officialTitle: "Milton Super Thermosteel Bottle - Peach Pink", colorGroup: "super-steel-rim", colorLabel: "Peach Pink" },
  "Milton Thermosteel Bottle - Ruby Pink": { modelKey: "duoDlx", officialTitle: "Milton Super Thermosteel Bottle - Ruby Pink", colorGroup: "super-steel-rim", colorLabel: "Ruby Pink" },

  // --- Duo DLX Petal Base (PDF p.8 bottom) ---
  "Milton Crown Thermosteel Bottle - Silver": { modelKey: "duoDlx", officialTitle: "Milton Duo DLX Thermosteel Bottle - Silver", colorGroup: "duo-dlx-petal", colorLabel: "Silver" },
  "Milton Thermosteel Bottle - Stainless Steel Silver with Chrome Cap": { modelKey: "duoDlx", officialTitle: "Milton Duo DLX Thermosteel Bottle - Chrome Silver", colorGroup: "duo-dlx-petal", colorLabel: "Chrome Silver" },
  "Milton Thermosteel Bottle - Lavender Purple with Stainless Steel Base & Cap": { modelKey: "duoDlx", officialTitle: "Milton Duo DLX Thermosteel Bottle - Lavender Purple", colorGroup: "duo-dlx-petal", colorLabel: "Lavender Purple" },
  "Milton Thermosteel Bottle - Matte Black with Stainless Steel Base & Cap": { modelKey: "duoDlx", officialTitle: "Milton Duo DLX Thermosteel Bottle - Matte Black", colorGroup: "duo-dlx-petal", colorLabel: "Matte Black" },
  "Milton Thermosteel Bottle - Ruby Red with Stainless Steel Base & Cap": { modelKey: "duoDlx", officialTitle: "Milton Duo DLX Thermosteel Bottle - Ruby Red", colorGroup: "duo-dlx-petal", colorLabel: "Ruby Red" },
  "Milton Thermosteel Bottle - Sage Green with Stainless Steel Base & Cap": { modelKey: "duoDlx", officialTitle: "Milton Duo DLX Thermosteel Bottle - Sage Green", colorGroup: "duo-dlx-petal", colorLabel: "Sage Green" },
  "Milton Crown Thermosteel Bottle - Silver with Blue Handle": { modelKey: "duoDlxHandle", officialTitle: "Milton Duo DLX With Handle Thermosteel Bottle - Silver", colorLabel: "Silver" },
  "Milton Crown Thermosteel Bottle - Silver with Carry Pouch": { modelKey: "duoDlxJacket", officialTitle: "Milton Duo DLX With Jacket Thermosteel Bottle - Silver", colorLabel: "Silver" },

  // --- Starlit (PDF p.21) [Mold: Slim pocket cylinder + rose-gold ring accent] ---
  "Milton Thermosteel Flask - Black with Rose Gold Accent": { modelKey: "starlit", officialTitle: "Milton Starlit Thermosteel Flask - Black", colorGroup: "starlit-rosegold", colorLabel: "Black" },
  "Milton Thermosteel Flask - Blush Pink with Rose Gold Cap": { modelKey: "starlit", officialTitle: "Milton Starlit Thermosteel Flask - Blush Pink", colorGroup: "starlit-rosegold", colorLabel: "Blush Pink" },
  "Milton Thermosteel Flask - Cream White with Gold Cap": { modelKey: "starlit", officialTitle: "Milton Starlit Thermosteel Flask - Cream White", colorGroup: "starlit-rosegold", colorLabel: "Cream White" },

  // --- Mini Mate (PDF p.21 bottom) [Mold: Compact cylinder + double-stepped matching screw cap] ---
  "Milton Thermosteel Flask - Pastel Aqua Blue": { modelKey: "miniMate", officialTitle: "Milton Mini Mate Thermosteel Flask - Pastel Aqua Blue", colorGroup: "mini-mate-pastel", colorLabel: "Pastel Aqua Blue" },
  "Milton Thermosteel Flask - Pastel Mint Green": { modelKey: "miniMate", officialTitle: "Milton Mini Mate Thermosteel Flask - Pastel Mint Green", colorGroup: "mini-mate-pastel", colorLabel: "Pastel Mint Green" },
  "Milton Thermosteel Flask - Pastel Yellow": { modelKey: "miniMate", officialTitle: "Milton Mini Mate Thermosteel Flask - Pastel Yellow", colorGroup: "mini-mate-pastel", colorLabel: "Pastel Yellow" },

  // --- Gripper Thermosteel [Mold: Side finger-grip indents + smooth steel cap] ---
  "Milton Black Thermosteel Bottle": { modelKey: "grip", officialTitle: "Milton Gripper Thermosteel Bottle - Black", colorGroup: "thermosteel-grip", colorLabel: "Black" },
  "Milton Coral Pink Grip Thermosteel Bottle": { modelKey: "grip", officialTitle: "Milton Gripper Thermosteel Bottle - Coral Pink", colorGroup: "thermosteel-grip", colorLabel: "Coral Pink" },
  "Milton Lavender Grip Thermosteel Bottle": { modelKey: "grip", officialTitle: "Milton Gripper Thermosteel Bottle - Lavender", colorGroup: "thermosteel-grip", colorLabel: "Lavender" },
  "Milton Turquoise Thermosteel Bottle": { modelKey: "grip", officialTitle: "Milton Gripper Thermosteel Bottle - Turquoise", colorGroup: "thermosteel-grip", colorLabel: "Turquoise" },

  // --- Contoured Hourglass Fluted-Cap (Elate) [Mold: Pinched waist hourglass body + fluted cap] ---
  "Milton Aqua Green Thermosteel Bottle": { modelKey: "elate", officialTitle: "Milton Elate Thermosteel Bottle - Aqua Green", colorGroup: "elate-hourglass", colorLabel: "Aqua Green" },
  "Milton Green Thermosteel Bottle": { modelKey: "elate", officialTitle: "Milton Elate Thermosteel Bottle - Green", colorGroup: "elate-hourglass", colorLabel: "Green" },
  "Milton Red Thermosteel Bottle": { modelKey: "elate", officialTitle: "Milton Elate Thermosteel Bottle - Red", colorGroup: "elate-hourglass", colorLabel: "Red" },
  "Milton Thermosteel Bottle - Stainless Steel Silver with Metallic Finish": { modelKey: "elate", officialTitle: "Milton Elate Thermosteel Bottle - Stainless Steel Silver", colorGroup: "elate-hourglass", colorLabel: "Silver" },

  // --- Fame Tapered Neck w/ Tall Smooth Brushed SS Cap [Mold: Narrow neck + smooth flat SS cap, no rope] ---
  "Milton Thermosteel Bottle - Matte Black with Stainless Steel Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Matte Black", colorGroup: "fame-taper-smooth", colorLabel: "Matte Black" },
  "Milton Thermosteel Bottle - Matte Charcoal Grey with Stainless Steel Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Charcoal Grey", colorGroup: "fame-taper-smooth", colorLabel: "Charcoal Grey" },
  "Milton Thermosteel Bottle - Metallic Copper Orange with Stainless Steel Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Copper Orange", colorGroup: "fame-taper-smooth", colorLabel: "Copper Orange" },
  "Milton Thermosteel Bottle - Metallic Copper Red with Stainless Steel Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Copper Red", colorGroup: "fame-taper-smooth", colorLabel: "Copper Red" },
  "Milton Thermosteel Bottle - Metallic Lime Green with Stainless Steel Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Metallic Lime Green", colorGroup: "fame-taper-smooth", colorLabel: "Metallic Lime Green" },
  "Milton Thermosteel Bottle - Metallic Royal Blue with Stainless Steel Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Metallic Royal Blue", colorGroup: "fame-taper-smooth", colorLabel: "Metallic Royal Blue" },
  "Milton Thermosteel Bottle - Pastel Lavender with Stainless Steel Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Pastel Lavender", colorGroup: "fame-taper-smooth", colorLabel: "Pastel Lavender" },
  "Milton Thermosteel Bottle - Pastel Peach Pink with Stainless Steel Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Pastel Peach Pink", colorGroup: "fame-taper-smooth", colorLabel: "Pastel Peach Pink" },
  "Milton Thermosteel Bottle - Teal Green with Stainless Steel Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Teal Green", colorGroup: "fame-taper-smooth", colorLabel: "Teal Green" },

  // --- Aero Rope-Strap Series [Mold: Tapered shoulder + grey rope strap attached at top/ring] ---
  "Milton Light Blue Thermosteel Bottle": { modelKey: "aero", officialTitle: "Milton Aero Thermosteel Bottle - Light Blue", colorGroup: "aero-rope-strap", colorLabel: "Light Blue" },
  "Milton Matte Black Thermosteel Bottle with Strap": { modelKey: "aero", officialTitle: "Milton Aero Thermosteel Bottle - Matte Black", colorGroup: "aero-rope-strap", colorLabel: "Matte Black" },
  "Milton Navy Blue Thermosteel Bottle with Strap": { modelKey: "aero", officialTitle: "Milton Aero Thermosteel Bottle - Navy Blue", colorGroup: "aero-rope-strap", colorLabel: "Navy Blue" },
  "Milton Rose Pink Stainless Steel Water Bottle": { modelKey: "aero", officialTitle: "Milton Aero Water Bottle - Rose Pink", colorGroup: "aero-rope-strap", colorLabel: "Rose Pink" },
  "Milton Thermosteel Bottle - Matte Black with Stainless Steel Cap & Rope Loop": { modelKey: "aero", officialTitle: "Milton Aero Thermosteel Bottle - Matte Black (Top Rope)", colorGroup: "aero-rope-strap", colorLabel: "Matte Black (Top Rope)" },
  "Milton Thermosteel Bottle - Metallic Gold with Stainless Steel Cap & Rope Loop": { modelKey: "aero", officialTitle: "Milton Aero Thermosteel Bottle - Metallic Gold", colorGroup: "aero-rope-strap", colorLabel: "Metallic Gold" },
  "Milton Thermosteel Bottle - Pastel Aqua Blue with Stainless Steel Cap & Rope Loop": { modelKey: "aero", officialTitle: "Milton Aero Thermosteel Bottle - Pastel Aqua Blue", colorGroup: "aero-rope-strap", colorLabel: "Pastel Aqua Blue" },
  "Milton Thermosteel Bottle - Pastel Pink with Stainless Steel Cap & Rope Loop": { modelKey: "aero", officialTitle: "Milton Aero Thermosteel Bottle - Pastel Pink", colorGroup: "aero-rope-strap", colorLabel: "Pastel Pink" },
  "Milton Thermosteel Bottle - Stainless Steel Silver with Rope Carry Loop": { modelKey: "aero", officialTitle: "Milton Aero Thermosteel Bottle - Stainless Steel Silver", colorGroup: "aero-rope-strap", colorLabel: "Stainless Steel" },

  // --- Steel Swag / Hooded Latch Cap (Prudent) [Mold: Tapered silhouette + curved top hooded flip latch & loop] ---
  "Milton Steel Swag Insulated Water Bottle - Black": { modelKey: "prudent", officialTitle: "Milton Prudent Steel Swag Bottle - Black", colorGroup: "steel-swag", colorLabel: "Black" },
  "Milton Steel Swag Insulated Water Bottle - Dark Blue": { modelKey: "prudent", officialTitle: "Milton Prudent Steel Swag Bottle - Dark Blue", colorGroup: "steel-swag", colorLabel: "Dark Blue" },
  "Milton Steel Swag Insulated Water Bottle - Pink": { modelKey: "prudent", officialTitle: "Milton Prudent Steel Swag Bottle - Pink", colorGroup: "steel-swag", colorLabel: "Pink" },

  // --- Smooth Black Screw Cap Tapered Cylinder [Mold: Gentle taper + matte black rounded screw lid] ---
  "Milton Thermosteel Bottle - Matte Black with Black Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Gloss Black", colorGroup: "fame-black-cap", colorLabel: "Gloss Black" },
  "Milton Thermosteel Bottle - Stainless Steel Silver with Black Cap": { modelKey: "fame", officialTitle: "Milton Fame Thermosteel Bottle - Silver (Black Cap)", colorGroup: "fame-black-cap", colorLabel: "Silver" },

  // --- On-The-Go Tumbler Mugs (1200 ml, PDF p.17-19) ---
  "Milton Insulated Travel Mug - Black with Straw & Handle": { modelKey: "malmo", officialTitle: "Milton Malmo Insulated Tumbler - Black", colorGroup: "malmo-solid", colorLabel: "Black" },
  "Milton Insulated Travel Mug - Lime Green with Straw & Handle": { modelKey: "malmo", officialTitle: "Milton Malmo Insulated Tumbler - Lime Green", colorGroup: "malmo-solid", colorLabel: "Lime Green" },
  "Milton Insulated Travel Mug - Pink with Straw & Handle": { modelKey: "malmo", officialTitle: "Milton Malmo Insulated Tumbler - Pink", colorGroup: "malmo-solid", colorLabel: "Pink" },
  "Milton Insulated Travel Mug - White with Straw & Handle": { modelKey: "malmo", officialTitle: "Milton Malmo Insulated Tumbler - White", colorGroup: "malmo-solid", colorLabel: "White" },

  "Milton Travel Tumbler - Black with Straw & Handle": { modelKey: "myTumbler", officialTitle: "Milton My Tumbler Insulated Mug - Black", colorGroup: "my-tumbler-solid", colorLabel: "Black" },
  "Milton Travel Tumbler - Coral Red with Straw & Handle": { modelKey: "myTumbler", officialTitle: "Milton My Tumbler Insulated Mug - Coral Red", colorGroup: "my-tumbler-solid", colorLabel: "Coral Red" },
  "Milton Travel Tumbler - Pink with Straw & Handle": { modelKey: "myTumbler", officialTitle: "Milton My Tumbler Insulated Mug - Pink", colorGroup: "my-tumbler-solid", colorLabel: "Pink" },
  "Milton Travel Tumbler - Sage Green with Straw & Handle": { modelKey: "myTumbler", officialTitle: "Milton My Tumbler Insulated Mug - Sage Green", colorGroup: "my-tumbler-solid", colorLabel: "Sage Green" },
  "Milton Travel Tumbler - White with Straw & Handle": { modelKey: "myTumbler", officialTitle: "Milton My Tumbler Insulated Mug - White", colorGroup: "my-tumbler-solid", colorLabel: "White" },

  "Milton Insulated Travel Mug - Black Floral Print with Straw & Handle": { modelKey: "myTumblerStudio", officialTitle: "Milton My Tumbler Studio Mug - Black Floral", colorGroup: "my-tumbler-studio", colorLabel: "Black Floral", swatchHex: "#1F2937" },
  "Milton Insulated Travel Mug - Black with Totka on Duty Print & Straw": { modelKey: "myTumblerStudio", officialTitle: "Milton My Tumbler Studio Mug - Totka on Duty", colorGroup: "my-tumbler-studio", colorLabel: "Totka on Duty", swatchHex: "#1F2937" },
  "Milton Insulated Travel Mug - Pink with Bird Print & Straw": { modelKey: "myTumblerStudio", officialTitle: "Milton My Tumbler Studio Mug - Pink Break Free", colorGroup: "my-tumbler-studio", colorLabel: "Pink Bird Print", swatchHex: "#F472B6" },
  "Milton Insulated Travel Mug - White with Blue Wave Print & Straw": { modelKey: "myTumblerStudio", officialTitle: "Milton My Tumbler Studio Mug - Go With The Flow", colorGroup: "my-tumbler-studio", colorLabel: "Blue Wave Print", swatchHex: "#2563EB" },

  "Milton Insulated Travel Mug - Lime Green & Aqua Gradient with Straw": { modelKey: "myTumblerCanvas", officialTitle: "Milton My Tumbler Canvas Mug - Lime & Aqua Gradient", colorGroup: "my-tumbler-canvas", colorLabel: "Lime & Aqua Gradient", swatchHex: "#67E8F9" },
  "Milton Insulated Travel Mug - Pink & Lavender Gradient with Straw": { modelKey: "myTumblerCanvas", officialTitle: "Milton My Tumbler Canvas Mug - Pink & Lavender Gradient", colorGroup: "my-tumbler-canvas", colorLabel: "Pink & Lavender Gradient", swatchHex: "#F472B6" },
  "Milton Insulated Travel Mug - Red & Black Gradient with Straw": { modelKey: "myTumblerCanvas", officialTitle: "Milton My Tumbler Canvas Mug - Red & Black Gradient", colorGroup: "my-tumbler-canvas", colorLabel: "Red & Black Gradient", swatchHex: "#DC2626" },

  // --- Tiny Pocket & Folding-Handle Moments/Adventure & Charmy Kids ---
  "Milton Water Bottle - Black Moments Print with Carry Handle": { modelKey: "tiny", officialTitle: "Milton Tiny Thermosteel Bottle - Black Memories", colorLabel: "Black Memories" },
  "Milton Water Bottle - Ivory White Moments Print with Carry Handle": { modelKey: "hike", officialTitle: "Milton Hike Compact Thermosteel Bottle - Ivory White Memories", colorGroup: "moments-folding-handle", colorLabel: "Ivory White Memories", swatchHex: "#F5F5F0" },
  "Milton Water Bottle - Light Blue Adventure Print with Carry Handle": { modelKey: "hike", officialTitle: "Milton Hike Compact Thermosteel Bottle - Light Blue On-The-Go", colorGroup: "moments-folding-handle", colorLabel: "Light Blue On-The-Go", swatchHex: "#7DD3FC" },
  "Milton Water Bottle - Teal Moments Print with Carry Handle": { modelKey: "hike", officialTitle: "Milton Hike Compact Thermosteel Bottle - Teal Memories", colorGroup: "moments-folding-handle", colorLabel: "Teal Memories", swatchHex: "#0D9488" },
  "Milton Water Bottle - Barbie Print with Shoulder Strap": { modelKey: "charmyBarbie", officialTitle: "Milton Charmy Kids Bottle - Barbie Edition", colorLabel: "Barbie Pink & Purple" },

  // --- Unisteel Single-Walled Series (PDF p.22-32) ---
  "Milton Water Bottle - Bright Orange with Screw Cap & Carry Loop": { modelKey: "handyUnisteel", officialTitle: "Milton Handy Unisteel Water Bottle - Bright Orange", colorGroup: "handy-unisteel", colorLabel: "Bright Orange" },
  "Milton Water Bottle - Pastel Lavender with Screw Cap & Carry Loop": { modelKey: "handyUnisteel", officialTitle: "Milton Handy Unisteel Water Bottle - Pastel Lavender", colorGroup: "handy-unisteel", colorLabel: "Pastel Lavender" },
  "Milton Water Bottle - Ruby Red with Screw Cap & Carry Loop": { modelKey: "handyUnisteel", officialTitle: "Milton Handy Unisteel Water Bottle - Ruby Red", colorGroup: "handy-unisteel", colorLabel: "Ruby Red" },

  "Milton Water Bottle - Lavender Purple with Flip-Top Handle & Wrist Strap": { modelKey: "maverick", officialTitle: "Milton Maverick Unisteel Water Bottle - Lavender Purple", colorLabel: "Lavender Purple" },
  "Milton Water Bottle - Matte Black with Flip-Lock Lid & Carry Loop": { modelKey: "reva", officialTitle: "Milton Reva Unisteel Water Bottle - Matte Black", colorLabel: "Matte Black" },
  "Milton Water Bottle - Lime Green with Translucent Green Cap": { modelKey: "vogue", officialTitle: "Milton Vogue Unisteel Water Bottle - Lime Green", colorLabel: "Lime Green" },
  "Milton Water Bottle - Space Explorer Astronaut Print with Blue Handle": { modelKey: "marine", officialTitle: "Milton Marine Unisteel Water Bottle - Astronaut Print (2 Lids)", colorLabel: "Navy & Blue" },
  "Milton Stainless Steel Water Bottle": { modelKey: "aqua", officialTitle: "Milton Aqua Unisteel Water Bottle - Stainless Steel", colorLabel: "Stainless Steel" },
  "Milton Stainless Steel Bottle Set 3 Pcs": { modelKey: "drift3Pc", officialTitle: "Milton Drift Unisteel Water Bottle Set (3 Pcs)", colorLabel: "Stainless Steel" },
};

const NORMALIZED_CATALOG = new Map<string, VisualMiltonEntry>();
for (const [key, entry] of Object.entries(RAW_IMAGE_CATALOG)) {
  NORMALIZED_CATALOG.set(normalizeKey(key), entry);
}

export function getMiltonImageEntry(image?: string): VisualMiltonEntry | undefined {
  if (!image) return undefined;
  return NORMALIZED_CATALOG.get(normalizeKey(image));
}

export function getMiltonOfficialTitle(image?: string, fallbackTitle?: string): string {
  const entry = getMiltonImageEntry(image);
  if (entry) return entry.officialTitle;
  return fallbackTitle || "Untitled Product";
}

export function getMiltonColorInfo(title: string, image?: string): MiltonColorInfo | undefined {
  const entry = getMiltonImageEntry(image);
  if (entry?.colorGroup) {
    return {
      group: entry.colorGroup,
      colorLabel: entry.colorLabel,
      swatchHex: entry.swatchHex || resolveColorSwatchHex(entry.colorLabel),
    };
  }
  void title;
  return undefined;
}

export function getMiltonPdfSpec(title: string, image?: string): MiltonPdfSpec | undefined {
  const entry = getMiltonImageEntry(image);
  if (entry) return MODELS[entry.modelKey];

  const combined = `${title || ""} ${image || ""}`;
  if (/milton/i.test(combined) && /lunch express/i.test(combined)) {
    return MODELS.lunchExpressOdyssey;
  }
  return undefined;
}
