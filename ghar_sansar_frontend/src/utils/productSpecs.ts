import type { Product } from "../context/ProductContext";
import { getHarshadeepPdfSpec } from "./harshadeepPdfSpecs";
import {
  getMiltonColorInfo,
  getMiltonPdfSpec,
  resolveColorSwatchHex,
  type MiltonPdfSpec,
} from "./miltonPdfSpecs";

export interface ProductSpecItem {
  label: string;
  value: string;
}

export interface ProductSizeOption {
  label: string;
  measurement: string;
  capacityLtr?: string;
  mrp?: number;
  siblingProductId?: string;
  siblingPrice?: number;
  isCurrent?: boolean;
}

export interface ProductColorOption {
  label: string;
  swatchHex: string;
  productId: string;
  price: number;
  image?: string;
  isCurrent?: boolean;
}

export interface ProductSpecificationsResult {
  highlights: ProductSpecItem[];
  rows: ProductSpecItem[];
}

const cleanText = (value?: string): string =>
  (value || "").replace(/_/g, " ").replace(/\s+/g, " ").trim();

const formatUnit = (raw: string): string =>
  raw
    .replace(/\s+/g, " ")
    .replace(/\b(lts|ltr)\b/gi, "L")
    .replace(/\bmL\b/g, "ml")
    .replace(/\bml\b/gi, "ml")
    .replace(/\bcm\b/gi, "cm")
    .replace(/\bmm\b/gi, "mm")
    .replace(/\bgm\b/gi, "g")
    .replace(/\bkg\b/gi, "kg")
    .replace(/\bx\b/gi, "×")
    .trim();

function extractMeasurements(title: string, description: string, category: string) {
  const combined = `${title} ${description}`;

  // Multi-axis dimensions (e.g., 45 cm x 500 cm, 10.5x9.5 cm, 82 x 60 cm, 45cm X 2m)
  const dimMatch = combined.match(
    /\b\d+(?:\.\d+)?\s*(?:cm|mm|m|inch|inches|in|ft|feet)?\s*(?:x|×|\*)\s*\d+(?:\.\d+)?(?:\s*(?:x|×|\*)\s*\d+(?:\.\d+)?)?\s*(?:cm|mm|m|inch|inches|in|ft|feet)\b/i
  );

  // Coverage area (e.g., 24 square feet)
  const areaMatch = combined.match(/\b(\d+(?:\.\d+)?)\s*(?:square\s*feet|sq\.?\s*ft\.?)\b/i);

  // Garland frame fit (e.g., For 10x12 Frame)
  const frameMatch = combined.match(/\bfor\s+(\d+(?:\.\d+)?\s*(?:x|×)\s*\d+(?:\.\d+)?)\s*frame\b/i);

  // Grower pot fit (e.g., For 6 Inch Grower Pot)
  const potFitMatch = combined.match(/\bfor\s+(\d+(?:\.\d+)?\s*inch)\s*grower\s*pot\b/i);

  // Cavity count (e.g., 6 Cavity or Cavity 33)
  const cavityMatch = combined.match(/\b(\d+)\s*cavity\b/i) || combined.match(/\bcavity\s*(\d+)\b/i);

  // Capacity / volume (e.g., 5.4 Lts, 1000 Ml, 600ml, 1L)
  const volumeMatch = combined.match(/\b(\d+(?:\.\d+)?\s*(?:ml|ltr|lts|l))\b/i);

  // Implicit Milton/bottle numeric capacity (e.g., "Milton Aqua 750", "Asian Easy Go Insulated Flask 400")
  const implicitBottleMatch =
    !volumeMatch && /bottle|flask|sipper|thermosteel|jar|mug/i.test(`${category} ${title}`)
      ? title.match(/\b(200|250|300|350|400|450|500|600|700|750|800|900|1000|1200|1500|1800|2000)\b/)
      : null;

  // Weight (e.g., 30 g, 50g, 500g, 1 kg)
  const weightMatch = combined.match(/\b(\d+(?:\.\d+)?\s*(?:kg|gm|g))\b/i);

  // Single linear dimension (diameter / length / blade / pellet size)
  const singleSizeMatch = combined.match(
    /\b(\d+(?:\.\d+)?\s*(?:cm|mm|inch|inches))\b/i
  );

  // Tier count (e.g., 2 Tier)
  const tierMatch = combined.match(/\b(\d+)\s*tier\b/i);

  // Piece / Set count (e.g., 8 Pcs, Set of 3, Pack of 6)
  const setMatch =
    combined.match(/\bset\s*of\s*(\d+)\b/i) ||
    combined.match(/\bpack\s*of\s*(\d+)\b/i) ||
    combined.match(/\b(\d+)\s*(?:pcs|pieces)\b/i);

  // Wattage / Flow rate for pumps, heaters, fountains
  const wattMatch = combined.match(/\b(\d+(?:\.\d+)?)\s*(?:w|watt|watts)\b/i);
  const flowMatch = combined.match(/\b(\d+(?:\.\d+)?)\s*(?:lph|l\/h|l\/hr)\b/i);

  return {
    dimensions: dimMatch ? formatUnit(dimMatch[0]) : undefined,
    coverage: areaMatch ? `${areaMatch[1]} sq. ft. per roll` : undefined,
    frameSize: frameMatch ? `${formatUnit(frameMatch[1])} inch Frame` : undefined,
    potFit: potFitMatch ? `${potFitMatch[1]} Grower Pot` : undefined,
    cavities: cavityMatch ? `${cavityMatch[1]} Cavities` : undefined,
    capacity: volumeMatch
      ? formatUnit(volumeMatch[1])
      : implicitBottleMatch
        ? `${implicitBottleMatch[1]} ml`
        : undefined,
    weight: weightMatch ? formatUnit(weightMatch[1]) : undefined,
    size: singleSizeMatch ? formatUnit(singleSizeMatch[1]) : undefined,
    tiers: tierMatch ? `${tierMatch[1]} Tier` : undefined,
    pieces: setMatch ? `${setMatch[1]} Pieces` : undefined,
    wattage: wattMatch ? `${wattMatch[1]} W` : undefined,
    flowRate: flowMatch ? `${flowMatch[1]} L/hr` : undefined,
  };
}

function extractColorOrFinish(title: string, description: string): string | undefined {
  const combined = `${title} ${description}`;
  const colorMatches = combined.match(
    /\b(Antique[- ]Gold|Metallic Copper Orange|Metallic Copper Red|Metallic Gold|Metallic Lime Green|Metallic Royal Blue|Metallic Grey|Pastel Aqua Blue|Pastel Aqua Mint|Pastel Mint Green|Pastel Peach Pink|Pastel Lavender|Pastel Yellow|Pastel Pink|Charcoal Black|Charcoal Grey|Lavender Purple|Lavender Pink|Rose Gold|Rose Pink|Blush Pink|Peach Pink|Coral Pink|Ruby Pink|Coral Red|Ruby Red|Navy Blue|Royal Blue|Sky Blue|Light Blue|Ice Blue|Dark Blue|Matte Black|Mint Green|Lime Green|Emerald Green|Olive Green|Sage Green|Teal Green|Aqua Green|Ivory White|Cream White|Royal Purple|Turquoise|Magenta|Lavender|Purple|Green|Red|Golden|Aqua|Teal|White|Black|Blue|Pink|Brown|Cream|Beige|Orange|Yellow|Grey|Silver|Gold)\b/gi
  );
  if (!colorMatches || colorMatches.length === 0) return undefined;
  const unique = Array.from(new Set(colorMatches.map((c) => c.replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase()))));
  return unique.slice(0, 2).join(" / ");
}

function detectBrand(title: string, category: string): string {
  const combined = `${title} ${category}`;
  if (/\bsonus?\b/i.test(combined)) return "Sonu";
  if (/\bmilton\b/i.test(combined)) return "Milton";
  if (/\bcello\b|chello/i.test(combined)) return "Cello";
  if (/\bharsha?deep\b/i.test(combined)) return "Harshdeep";
  if (/\basian\b/i.test(combined)) return "Asian";
  if (/\bfalcon\b/i.test(combined)) return "Falcon";
  if (/\bkass\b/i.test(combined)) return "Kass";
  if (/\bresun\b/i.test(combined)) return "RESUN";
  if (/\bbnf\b/i.test(combined)) return "BNF";
  if (/\bfishyflex\b/i.test(combined)) return "FishyFlex";
  if (/\boptimum\b/i.test(combined)) return "Optimum";
  if (/\bpetslife\b/i.test(combined)) return "Petslife";
  if (/\bchronikle\b/i.test(combined)) return "Chronikle";
  return "Ghar Sansar Curated";
}

function inferMaterial(
  title: string,
  description: string,
  category: string,
  subCategory: string,
  miltonPdf?: MiltonPdfSpec
): string {
  if (miltonPdf?.steelGrade) return miltonPdf.steelGrade;
  const text = `${category} ${subCategory} ${title} ${description}`.toLowerCase();

  if (text.includes("borosilicate")) return "Borosilicate Glass";
  if (text.includes("crystal-clear") || text.includes("crystal clear")) return "Crystal-Clear Food-Grade BPA-Free Container";
  if (text.includes("opalware")) return "Thermal-Resistant Opalware";
  if (text.includes("porcelain")) return "High-Fired Porcelain";
  if (text.includes("ceramic")) return "Glazed Ceramic";
  if (text.includes("304 stainless steel") || text.includes("stainless steel")) return "Food-Grade Stainless Steel";
  if (text.includes("carbon steel")) return "Hardened Carbon Steel";
  if (text.includes("german silver")) return "German Silver Plated Metal";
  if (text.includes("polyresin") || text.includes("resin")) return "Hand-Finished Polyresin";
  if (text.includes("pvc")) return "Waterproof Self-Adhesive PVC";
  if (text.includes("eva")) return "Food-Safe Anti-Slip EVA";
  if (text.includes("coco coir")) return "Natural Coco Coir Fiber";
  if (text.includes("rubber")) return "Durable Waterproof Natural Latex Rubber";
  if (text.includes("lunch box") || text.includes("tiffin")) return "Food-Grade BPA-Free & Stainless Steel Inner";
  if (text.includes("wooden") || text.includes("wood") || text.includes("kondapalli") || text.includes("etikoppaka")) {
    return "Handcrafted Natural Wood";
  }
  if (text.includes("uv-stabilized") || text.includes("harshdeep") || text.includes("hdpe")) {
    return "UV-Stabilized High-Grade Polymer";
  }
  if (text.includes("metal") || text.includes("iron")) return "Handcrafted Metal";
  if (category.toLowerCase().includes("cello")) return "Food-Grade Cello Opalware / Ceramic";
  if (category.toLowerCase().includes("garland")) return "Handcrafted Faux Florals & Silk-Finish Fibers";
  if (category.toLowerCase().includes("artificial plant")) return "Lifelike UV-Resistant Faux Foliage";
  return "Premium Quality Material";
}

function inferCategoryDetails(
  title: string,
  description: string,
  category: string,
  subCategory: string,
  miltonPdf?: MiltonPdfSpec
): ProductSpecItem[] {
  const text = `${category} ${subCategory} ${title} ${description}`.toLowerCase();
  const catLower = category.toLowerCase();
  const extras: ProductSpecItem[] = [];

  if (miltonPdf) {
    extras.push({ label: "Construction", value: miltonPdf.construction });
    if (miltonPdf.insulation) extras.push({ label: "Insulation", value: miltonPdf.insulation });
    if (miltonPdf.certification) extras.push({ label: "Certification", value: miltonPdf.certification });
    if (miltonPdf.lidType) extras.push({ label: "Lid & Closure", value: miltonPdf.lidType });
    if (miltonPdf.highlights) extras.push({ label: "Key Features", value: miltonPdf.highlights });
    extras.push({ label: "BPA Status", value: "100% BPA-Free & Food-Safe" });
    return extras;
  }

  if (catLower.includes("cello")) {
    if (text.includes("airtight") || text.includes("clip-lock") || text.includes("silicone-sealed")) {
      extras.push({ label: "Seal Type", value: "Airtight Clip-Lock Lid" });
    }
    const careFlags = [
      text.includes("refrigerator") ? "Refrigerator Safe" : "",
      text.includes("microwave") ? "Microwave Safe" : "",
      text.includes("dishwasher") ? "Dishwasher Safe" : "",
      text.includes("oven-safe") ? "Oven Safe" : "",
      text.includes("leakproof") ? "Leakproof" : "",
    ].filter(Boolean);
    extras.push({
      label: "Care & Safety",
      value: careFlags.length > 0 ? careFlags.join(" · ") : "Food-Safe & Easy to Clean",
    });
    extras.push({
      label: "Ideal For",
      value: subCategory || "Kitchen & Tableware",
    });
  } else if (catLower.includes("sonu")) {
    extras.push({
      label: "Cooktop Support",
      value: text.includes("induction") ? "Gas & Induction Compatible" : "Gas & Everyday Cooktops",
    });
    if (text.includes("tempered glass")) {
      extras.push({ label: "Lid Type", value: "Tempered Glass Lid" });
    } else if (text.includes("outer lid")) {
      extras.push({ label: "Lid Design", value: "Safety Outer Lid" });
    }
    extras.push({ label: "Finish", value: "Mirror-Polish Interior & Exterior" });
  } else if (catLower.includes("bottle") || catLower.includes("lunch")) {
    if (text.includes("double-wall") || text.includes("vacuum") || text.includes("insulated") || text.includes("thermosteel")) {
      extras.push({ label: "Insulation", value: "Double-Wall Vacuum Insulated (Hot & Cold)" });
    }
    if (text.includes("leak-proof") || text.includes("leakproof")) {
      extras.push({ label: "Lid Seal", value: "100% Leak-Proof Cap" });
    }
    extras.push({ label: "BPA Status", value: "100% BPA-Free & Food-Safe" });
  } else if (catLower.includes("wallpaper") || catLower.includes("mat")) {
    const props = [
      text.includes("waterproof") ? "Waterproof" : "",
      text.includes("oil-proof") ? "Oil-Proof" : "",
      text.includes("anti-slip") ? "Anti-Slip" : "",
      text.includes("self-adhesive") || text.includes("peel-and-stick") ? "Self-Adhesive Peel & Stick" : "",
    ].filter(Boolean);
    if (props.length > 0) {
      extras.push({ label: "Properties", value: props.join(" · ") });
    }
    extras.push({
      label: "Application",
      value: catLower.includes("wallpaper")
        ? "Walls, Cabinets, Countertops & Furniture"
        : "Kitchen Shelves, Drawers, Fridge & Cupboards",
    });
  } else if (catLower.includes("garland")) {
    extras.push({ label: "Craftsmanship", value: "Handcrafted Decorative Finish" });
    extras.push({ label: "Occasion", value: "Pooja, Photo Frames, Weddings & Festive Decor" });
  } else if (catLower.includes("fountain")) {
    if (text.includes("led")) {
      extras.push({ label: "Lighting", value: "Integrated Ambient LED Light" });
    }
    extras.push({ label: "Power & Flow", value: "Electric Submersible Pump · Continuous Flow" });
    extras.push({ label: "Placement", value: "Tabletop · Living Room, Desk & Meditation Corner" });
  } else if (catLower.includes("clock")) {
    extras.push({ label: "Movement", value: "Silent Non-Ticking Quartz Sweep" });
    extras.push({ label: "Mounting", value: "Wall Mounted" });
  } else if (catLower.includes("harshdeep") || catLower.includes("ceramic") || catLower.includes("artificial")) {
    extras.push({
      label: "Placement",
      value: catLower.includes("artificial")
        ? "Indoor Living Room, Desk & Balcony Decor"
        : "Indoor & Outdoor Gardening",
    });
    if (catLower.includes("artificial")) {
      extras.push({ label: "Maintenance", value: "Zero Watering · Dust-Wipe Easy Care" });
    }
  } else if (catLower.includes("aquarium")) {
    extras.push({ label: "Habitat", value: "Freshwater & Marine Aquariums" });
  } else if (catLower.includes("kondapalli") || catLower.includes("rajasthan") || catLower.includes("handicraft") || catLower.includes("god idol")) {
    extras.push({ label: "Craft Style", value: "Artisan Handcrafted & Hand-Painted" });
    extras.push({ label: "Ideal For", value: "Home Temple, Living Room Decor & Festive Gifting" });
  }

  return extras;
}

/**
 * Derive a base title key by removing explicit size/measurement tokens for sibling matching.
 */
function getBaseProductKey(product: Product): string {
  const title = cleanText(product.title || product.name);
  const stripped = title
    .replace(/\([^)]*\d+[^)]*\)/g, "")
    .replace(/\b-\s*\d+(?:\.\d+)?\s*(?:inch|inches|cm|mm|ml|ltr|lts|l|g|gm|kg)\b.*$/i, "")
    .replace(/\b\d+(?:\.\d+)?\s*(?:x|×|\*)\s*\d+(?:\.\d+)?(?:\s*(?:x|×|\*)\s*\d+(?:\.\d+)?)?\s*(?:cm|mm|m|inch|inches|ft)?\b/gi, "")
    .replace(/\b\d+(?:\.\d+)?\s*(?:ml|ltr|lts|l|cm|mm|inch|inches|g|gm|kg)\b/gi, "")
    .replace(/\b(?:10|11|13|14|16|18|20|25|30|32|35|40|45|60|80|90)\b(?=\s*$)/g, "")
    .replace(/\b(?:small|medium|med|big|large|xl|xs|mini)\b/gi, "")
    .replace(/[-–,\s]+$/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  return `${cleanText(product.category).toLowerCase()}::${stripped}`;
}

function getTitleMeasurementLabel(product: Product): string | null {
  const title = cleanText(product.title || product.name);
  const desc = cleanText(product.description);
  const meas = extractMeasurements(title, desc, cleanText(product.category));
  const parts: string[] = [];
  if (meas.dimensions) parts.push(meas.dimensions);
  else if (meas.size) parts.push(meas.size);
  if (meas.capacity) parts.push(meas.capacity);
  if (meas.weight && !meas.capacity) parts.push(meas.weight);

  if (parts.length > 0) return parts.join(" · ");

  const sizeWord = title.match(/\b(XS|Small|Medium|Med|Large|Big|XL|XXL)\b/i);
  return sizeWord ? sizeWord[1] : null;
}

function parseNumericSize(text: string): number {
  const m = text.match(/(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

const normalizeDim = (s: string) =>
  s.toLowerCase().replace(/\s+/g, "").replace(/[x×*]/g, "x");

/**
 * Get all available size options for a product:
 * 1) Multi-size sibling products in the catalog (e.g., Sonu 14cm/16cm/18cm, Garlands 8"/12"/15"/24", etc.)
 * 2) Official Harshdeep PDF size variants (e.g., Verona 11..33, Bello Bowl 30/35/40, Tokyo 30/40/50, etc.)
 * 3) Official Milton Drinkware PDF size variants (e.g., Aura 500/750/1000 ml, Super Twin 600/900 ml, etc.)
 */
export function getProductSizeOptions(product: Product, allProducts: Product[] = []): ProductSizeOption[] {
  const title = cleanText(product.title || product.name);
  const category = cleanText(product.category || "General");
  const isHarshdeep =
    /harsh/i.test(category) || /harsh/i.test(title) || /harsh/i.test(product.image || "");
  const isMilton =
    /\bmilton\b/i.test(category) || /\bmilton\b/i.test(title) || /\bmilton\b/i.test(product.image || "");

  // 1. Catalog sibling products with distinct measurements
  const targetKey = getBaseProductKey(product);
  const currentId = String(product.id || (product as any)._id || "");
  const siblingCandidates = allProducts.filter((p) => getBaseProductKey(p) === targetKey);

  const siblingByLabel = new Map<string, ProductSizeOption>();
  siblingCandidates.forEach((sib) => {
    const label = getTitleMeasurementLabel(sib);
    if (!label) return;
    const sibId = String(sib.id || (sib as any)._id || "");
    const isSelf = sibId === currentId;
    const key = label.toLowerCase();
    if (!siblingByLabel.has(key) || isSelf) {
      siblingByLabel.set(key, {
        label,
        measurement: label,
        siblingProductId: sibId,
        siblingPrice: Number(sib.finalPrice ?? sib.price ?? 0),
        isCurrent: isSelf,
      });
    }
  });

  const catalogSiblings = Array.from(siblingByLabel.values()).sort(
    (a, b) => parseNumericSize(a.label) - parseNumericSize(b.label)
  );

  // 2. For Milton products, expose official PDF capacity variants when model supports multiple sizes
  if (isMilton) {
    const miltonPdf = getMiltonPdfSpec(title, product.image);
    if (!miltonPdf?.sizes || miltonPdf.sizes.length < 2) {
      return catalogSiblings.length >= 2 ? catalogSiblings : [];
    }

    const currentMeas = extractMeasurements(title, cleanText(product.description), category);
    const currentMlMatch = currentMeas.capacity?.match(/(\d+(?:\.\d+)?)\s*(ml|l)\b/i);
    const currentMl = currentMlMatch
      ? parseFloat(currentMlMatch[1]) * (currentMlMatch[2].toLowerCase() === "l" ? 1000 : 1)
      : undefined;

    const miltonOptions: ProductSizeOption[] = miltonPdf.sizes.map((sz, idx) => {
      const matchingSibling = catalogSiblings.find((sib) => parseNumericSize(sib.label) === sz.capacityMl);
      return {
        label: sz.label,
        measurement: "",
        capacityLtr: sz.capacityText,
        mrp: sz.mrp,
        siblingProductId: matchingSibling && !matchingSibling.isCurrent ? matchingSibling.siblingProductId : undefined,
        siblingPrice: matchingSibling?.siblingPrice,
        isCurrent: currentMl !== undefined ? sz.capacityMl === currentMl : idx === 0,
      };
    });

    if (currentMeas.capacity && !miltonOptions.some((o) => o.isCurrent)) {
      miltonOptions.unshift({
        label: currentMeas.capacity,
        measurement: "",
        capacityLtr: currentMeas.capacity,
        isCurrent: true,
      });
    }

    return miltonOptions;
  }

  // For non-Harshdeep, non-Milton products, return catalog siblings if 2+ distinct sizes exist
  if (!isHarshdeep) {
    return catalogSiblings.length >= 2 ? catalogSiblings : [];
  }

  // 3. For Harshdeep products, merge official PDF size variants with any catalog siblings
  const pdfSpec = getHarshadeepPdfSpec(title, product.image);
  if (!pdfSpec?.sizes || pdfSpec.sizes.length < 2) {
    return catalogSiblings.length >= 2 ? catalogSiblings : [];
  }

  const currentMeas = extractMeasurements(title, cleanText(product.description), category);
  const currentDimNorm = currentMeas.dimensions ? normalizeDim(currentMeas.dimensions) : "";

  const pdfOptions: ProductSizeOption[] = pdfSpec.sizes.map((sz, idx) => {
    const szDimNorm = normalizeDim(sz.dimensions);
    const matchingSibling = catalogSiblings.find((sib) =>
      normalizeDim(sib.measurement).includes(szDimNorm) || szDimNorm.includes(normalizeDim(sib.measurement))
    );
    const matchesCurrentDim =
      Boolean(currentDimNorm) &&
      (szDimNorm === currentDimNorm || szDimNorm.includes(currentDimNorm) || currentDimNorm.includes(szDimNorm));
    const matchesCurrentNumber =
      !currentDimNorm &&
      new RegExp(`\\b${sz.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(title);

    return {
      label: sz.label,
      measurement: sz.dimensions,
      capacityLtr: sz.capacityLtr,
      mrp: sz.mrp,
      siblingProductId: matchingSibling && !matchingSibling.isCurrent ? matchingSibling.siblingProductId : undefined,
      siblingPrice: matchingSibling?.siblingPrice,
      isCurrent: matchesCurrentDim || matchesCurrentNumber || (idx === 0 && !currentDimNorm && !pdfSpec.sizes!.some((s) => new RegExp(`\\b${s.label}\\b`, "i").test(title))),
    };
  });

  // Preserve exact image/title measurement if none of the PDF sizes matched it literally
  if (currentMeas.dimensions && !pdfOptions.some((o) => o.isCurrent)) {
    pdfOptions.unshift({
      label: "Standard",
      measurement: currentMeas.dimensions,
      capacityLtr: currentMeas.capacity || pdfSpec.capacityLtr,
      isCurrent: true,
    });
  }

  return pdfOptions;
}

/**
 * Find sibling products in the catalog that represent the exact same bottle/product
 * design offered in different colors or finishes.
 */
export function getProductColorOptions(product: Product, allProducts: Product[] = []): ProductColorOption[] {
  if (!allProducts || allProducts.length < 2) return [];

  const title = cleanText(product.title || product.name);
  const category = cleanText(product.category || "General").toLowerCase();
  const currentId = String(product.id || (product as any)._id || "");

  const isMilton =
    /\bmilton\b/i.test(category) || /\bmilton\b/i.test(title) || /\bmilton\b/i.test(product.image || "");

  const optionById = new Map<string, ProductColorOption>();

  if (isMilton) {
    const miltonColor = getMiltonColorInfo(title, product.image);
    if (!miltonColor) return [];

    for (const candidate of allProducts) {
      const cTitle = cleanText(candidate.title || candidate.name);
      const info = getMiltonColorInfo(cTitle, candidate.image);
      if (!info || info.group !== miltonColor.group) continue;

      const cId = String(candidate.id || (candidate as any)._id || "");
      optionById.set(cId, {
        label: info.colorLabel,
        swatchHex: info.swatchHex,
        productId: cId,
        price: Number(candidate.finalPrice ?? candidate.price ?? 0),
        image: candidate.image,
        isCurrent: cId === currentId,
      });
    }
  } else {
    const dashMatch = title.match(/^(.+?)\s*[-–]\s*([A-Za-z][A-Za-z\s&/]+)$/);
    if (!dashMatch) return [];

    const prefixNorm = dashMatch[1].trim().toLowerCase();
    for (const candidate of allProducts) {
      if (cleanText(candidate.category || "General").toLowerCase() !== category) continue;
      const cTitle = cleanText(candidate.title || candidate.name);
      const cMatch = cTitle.match(/^(.+?)\s*[-–]\s*([A-Za-z][A-Za-z\s&/]+)$/);
      if (!cMatch || cMatch[1].trim().toLowerCase() !== prefixNorm) continue;

      const label = cMatch[2].trim();
      const cId = String(candidate.id || (candidate as any)._id || "");
      optionById.set(cId, {
        label,
        swatchHex: resolveColorSwatchHex(label),
        productId: cId,
        price: Number(candidate.finalPrice ?? candidate.price ?? 0),
        image: candidate.image,
        isCurrent: cId === currentId,
      });
    }
  }

  const options = Array.from(optionById.values()).sort((a, b) => a.label.localeCompare(b.label));
  return options.length >= 2 ? options : [];
}

/**
 * Derive real product specifications and measurements dynamically for any product
 * (and optional selected size variant).
 */
export function getProductSpecifications(
  product: Product,
  selectedVariant?: ProductSizeOption | null
): ProductSpecificationsResult {
  const title = cleanText(product.title || product.name);
  const description = cleanText(product.description);
  const category = cleanText(product.category || "General");
  const subCategory = cleanText(product.subCategory);

  const isHarshdeep =
    /harsh/i.test(category) || /harsh/i.test(title) || /harsh/i.test(product.image || "");
  const isMilton =
    /\bmilton\b/i.test(category) || /\bmilton\b/i.test(title) || /\bmilton\b/i.test(product.image || "");

  const pdfSpec = isHarshdeep ? getHarshadeepPdfSpec(title, product.image) : undefined;
  const miltonPdf = isMilton ? getMiltonPdfSpec(title, product.image) : undefined;

  const brand = detectBrand(title, category);
  const material = inferMaterial(title, description, category, subCategory, miltonPdf);
  const color = extractColorOrFinish(title, description);
  const meas = extractMeasurements(title, description, category);
  const categoryExtras = inferCategoryDetails(title, description, category, subCategory, miltonPdf);

  const rows: ProductSpecItem[] = [
    { label: "Brand", value: brand },
    { label: "Category", value: subCategory ? `${category} · ${subCategory}` : category },
    { label: "Material", value: material },
  ];

  const baseSeries = pdfSpec?.series || (miltonPdf ? `${miltonPdf.model} · ${miltonPdf.series}` : undefined);
  if (baseSeries) {
    rows.push({
      label: "Model / Series",
      value: selectedVariant?.label && !selectedVariant.siblingProductId
        ? `${baseSeries} (${selectedVariant.label})`
        : baseSeries,
    });
  }

  // Use selected variant measurements when user switched sizes; otherwise preserve image/title measurements first
  const resolvedDimensions =
    (selectedVariant && !selectedVariant.isCurrent && selectedVariant.measurement ? selectedVariant.measurement : undefined) ||
    meas.dimensions ||
    (selectedVariant?.measurement || undefined) ||
    pdfSpec?.dimensionsText;
  const resolvedCapacity =
    (selectedVariant && !selectedVariant.isCurrent ? selectedVariant.capacityLtr : undefined) ||
    meas.capacity ||
    selectedVariant?.capacityLtr ||
    pdfSpec?.capacityLtr ||
    miltonPdf?.capacityText;
  const resolvedMrp =
    selectedVariant?.mrp ?? (miltonPdf?.sizes?.length === 1 ? miltonPdf.sizes[0].mrp : undefined);

  if (resolvedDimensions) rows.push({ label: "Dimensions", value: resolvedDimensions });
  if (meas.coverage) rows.push({ label: "Coverage Area", value: meas.coverage });
  if (resolvedCapacity) rows.push({ label: "Capacity", value: resolvedCapacity });
  if (resolvedMrp) {
    rows.push({ label: "Catalog MRP", value: `₹${resolvedMrp.toLocaleString("en-IN")}` });
  }
  if (meas.weight) rows.push({ label: "Net Weight", value: meas.weight });
  if (meas.size && !resolvedDimensions) {
    const sizeLabel = category.toLowerCase().includes("garland")
      ? "Garland Length"
      : category.toLowerCase().includes("sonu")
        ? "Diameter"
        : "Size";
    rows.push({ label: sizeLabel, value: meas.size });
  }
  if (meas.frameSize) rows.push({ label: "Recommended Frame", value: meas.frameSize });
  if (meas.potFit) rows.push({ label: "Compatible Pot", value: meas.potFit });
  if (meas.cavities) rows.push({ label: "Tray Layout", value: meas.cavities });
  if (meas.tiers) rows.push({ label: "Tiers", value: meas.tiers });
  if (meas.pieces) rows.push({ label: "Pack Contents", value: meas.pieces });
  if (meas.wattage) rows.push({ label: "Power Rating", value: meas.wattage });
  if (meas.flowRate) rows.push({ label: "Flow Rate", value: meas.flowRate });
  if (color) rows.push({ label: "Color / Finish", value: color });
  else if (pdfSpec?.colors) rows.push({ label: "Available Colors", value: pdfSpec.colors });

  rows.push(...categoryExtras);

  // Deduplicate by label while preserving order
  const seen = new Set<string>();
  const dedupedRows = rows.filter((item) => {
    if (seen.has(item.label)) return false;
    seen.add(item.label);
    return true;
  });

  // Top 4 key highlights for compact summary cards
  const priorityLabels = [
    "Dimensions",
    "Capacity",
    "Insulation",
    "Certification",
    "Lid & Closure",
    "Net Weight",
    "Garland Length",
    "Diameter",
    "Size",
    "Coverage Area",
    "Recommended Frame",
    "Material",
    "Seal Type",
    "Cooktop Support",
    "Brand",
    "Color / Finish",
  ];
  const highlights: ProductSpecItem[] = [];
  for (const label of priorityLabels) {
    const found = dedupedRows.find((r) => r.label === label);
    if (found && highlights.length < 4) {
      highlights.push(found);
    }
  }
  for (const row of dedupedRows) {
    if (highlights.length >= 4) break;
    if (!highlights.some((h) => h.label === row.label)) {
      highlights.push(row);
    }
  }

  return {
    highlights,
    rows: dedupedRows,
  };
}
