export interface HarshdeepSizeVariant {
  label: string;
  dimensions: string;
  capacityLtr?: string;
  mrp?: number;
}

export interface HarshdeepPdfSpec {
  series: string;
  diameterCm?: string;
  lowerDiameterCm?: string;
  lengthCm?: string;
  widthCm?: string;
  heightCm?: string;
  dimensionsText?: string;
  capacityLtr?: string;
  colors?: string;
  sizes?: HarshdeepSizeVariant[];
}

interface SeriesRule {
  match: RegExp;
  spec: HarshdeepPdfSpec;
}

const cleanName = (s: string) =>
  s
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Complete product measurements and multi-size variants from
 * backend/public/products/harshdeep products/harshadeep(1).pdf (Pages 1–35).
 */
const EXACT_PDF_RULES: SeriesRule[] = [
  // Page 12 & 14: Trays, Orchid, Stand, Bench, Net Pots, Grower Pots
  {
    match: /\b6\s*cavity\s*spacing\s*tray\b/i,
    spec: {
      series: "6 Cavity Spacing Tray (For 6\" Grower Pot)",
      dimensionsText: "55.2 × 32 × 6 cm",
      colors: "Black",
      sizes: [{ label: "6 Cavity (6\" Pot)", dimensions: "55.2 × 32 × 6 cm", mrp: 154 }],
    },
  },
  {
    match: /\b8\s*cavity\s*spacing\s*tray\b/i,
    spec: {
      series: "8 Cavity Spacing Tray (For 5\" Grower Pot)",
      dimensionsText: "61.2 × 31 × 8 cm",
      colors: "Black",
      sizes: [{ label: "8 Cavity (5\" Pot)", dimensions: "61.2 × 31 × 8 cm", mrp: 197 }],
    },
  },
  {
    match: /\buniversal\s*spacing\s*tray\b/i,
    spec: {
      series: "Universal Spacing Tray (For 6\" Grower Pot)",
      dimensionsText: "76.2 × 38.5 × 7.5 cm",
      colors: "Black",
      sizes: [{ label: "Universal (6\" Pot)", dimensions: "76.2 × 38.5 × 7.5 cm", mrp: 385 }],
    },
  },
  {
    match: /\bnet\s*pot.*\b33\b|\bseedling\s*trays.*\b33\b/i,
    spec: {
      series: "Net Pot Tray 33 Cavity",
      dimensionsText: "54.5 × 35 × 5 cm",
      colors: "Black",
      sizes: [
        { label: "33 Cavity", dimensions: "54.5 × 35 × 5 cm", mrp: 299 },
        { label: "51 Cavity", dimensions: "54.7 × 35 × 5 cm", mrp: 293 },
      ],
    },
  },
  {
    match: /\bnet\s*pot.*\b51\b/i,
    spec: {
      series: "Net Pot Tray 51 Cavity",
      dimensionsText: "54.7 × 35 × 5 cm",
      colors: "Black",
      sizes: [
        { label: "51 Cavity", dimensions: "54.7 × 35 × 5 cm", mrp: 293 },
        { label: "33 Cavity", dimensions: "54.5 × 35 × 5 cm", mrp: 299 },
      ],
    },
  },
  {
    match: /\borchid\s*pot\b/i,
    spec: {
      series: "Orchid Pot",
      dimensionsText: "13 cm (Top Dia) × 9 cm (Base) × 12 cm (H)",
      colors: "Transparent / Cream",
    },
  },
  {
    match: /\bpot\s*stand\b/i,
    spec: {
      series: "Pot Stand (For 5\" & 6\" Grower Pot)",
      dimensionsText: "17.5 × 17.5 × 10 cm",
      colors: "Black / Colors",
    },
  },
  {
    match: /\bnursery\s*(?:seedling\s*)?trays?\b|\bseedling\s*trays?\b/i,
    spec: {
      series: "Nursery Tray",
      dimensionsText: "55 × 37 × 8 cm",
      colors: "Black / Blue",
    },
  },
  {
    match: /\bmulti\s*purpose\s*bench\b|\bgrid\s*shelf\s*panel\b/i,
    spec: {
      series: "Multipurpose Bench",
      dimensionsText: "73 × 35 × 2 cm",
      colors: "Black",
    },
  },
  {
    match: /\bmulti\s*pocket\s*planter\b|\btriple-compartment\b|\bflower\s*tower\b/i,
    spec: {
      series: "Flower Tower (3-Pocket Planter)",
      dimensionsText: "44 × 16 cm",
      colors: "Terracotta, Green, Black, Blue, Orange, Pink, Purple, Yellow",
    },
  },
  {
    match: /\bgrower\s*planter\s*6\s*inch\b|\bgrower\s*pots\b|\bnursery\s*pots\b|\bdrainage\s*details\b/i,
    spec: {
      series: "Gropro / Grower Pot",
      dimensionsText: "15.4 × 14 cm",
      capacityLtr: "1.6 L",
      sizes: [
        { label: "4\" Pot", dimensions: "10 × 8.6 cm", capacityLtr: "0.4 L", mrp: 12 },
        { label: "5\" Pot", dimensions: "12.6 × 12.6 cm", capacityLtr: "1 L", mrp: 21 },
        { label: "6\" Pot", dimensions: "15.4 × 14 cm", capacityLtr: "1.6 L", mrp: 27 },
        { label: "8\" Pot", dimensions: "21 × 19 cm", capacityLtr: "4 L", mrp: 58 },
        { label: "10\" Pot", dimensions: "25 × 21 cm", capacityLtr: "6.5 L", mrp: 89 },
        { label: "12\" Pot", dimensions: "30 × 25 cm", capacityLtr: "11.5 L", mrp: 143 },
      ],
    },
  },

  // Page 3, 4, 6: Ibiza, Atlantis, Arty, Lagos, Oslo, Kyoto, Yoda, Geneva
  {
    match: /\bibiza\b/i,
    spec: {
      series: "Ibiza 10",
      dimensionsText: "10 × 9.2 cm",
      capacityLtr: "0.6 L",
    },
  },
  {
    match: /\batlantis\b/i,
    spec: {
      series: "Atlantis Series",
      dimensionsText: "10 × 11.5 cm",
      capacityLtr: "0.3 L",
      sizes: [
        { label: "Atlantis Small", dimensions: "10 × 11.5 cm", capacityLtr: "0.3 L", mrp: 111 },
        { label: "Atlantis Big", dimensions: "18 × 20 cm", capacityLtr: "0.7 L", mrp: 246 },
      ],
    },
  },
  {
    match: /\barty\b.*\brectangle\b/i,
    spec: {
      series: "Arty Rectangle",
      dimensionsText: "28 × 14 × 14 cm",
      capacityLtr: "4.1 L",
    },
  },
  {
    match: /\barty\b/i,
    spec: {
      series: "Arty Round Series",
      dimensionsText: "10.5 × 9.5 cm",
      capacityLtr: "0.7 L",
      sizes: [
        { label: "Arty 10", dimensions: "10.5 × 9.5 cm", capacityLtr: "0.7 L", mrp: 60 },
        { label: "Arty 14", dimensions: "15 × 14 cm", capacityLtr: "1.5 L", mrp: 150 },
      ],
    },
  },
  {
    match: /\blagos\b/i,
    spec: { series: "Lagos With Inner", dimensionsText: "13 × 10 cm", capacityLtr: "0.5 L" },
  },
  {
    match: /\boslo\b/i,
    spec: { series: "Oslo With Inner", dimensionsText: "10.5 × 11.5 cm", capacityLtr: "0.5 L" },
  },
  {
    match: /\bkyoto\b/i,
    spec: { series: "Kyoto", dimensionsText: "11 × 13 cm", capacityLtr: "0.5 L" },
  },
  {
    match: /\byoda\b|\basymmetrical\s*cream\s*planter\s*with\s*saucer\b/i,
    spec: { series: "Yoda", dimensionsText: "10.2 × 11.9 cm", capacityLtr: "0.5 L" },
  },
  {
    match: /\bgeneva\b/i,
    spec: { series: "Geneva", dimensionsText: "32 × 13 cm", capacityLtr: "8.6 L" },
  },

  // Page 3 & 7 & 8: Verona, Verona Diamond, Valencia
  {
    match: /\bverona\s*diamond\b|\bdiamond-textured\s*planter\b|\bfaceted\s*diamond\s*plant\s*pot\b/i,
    spec: {
      series: "Verona Diamond Series",
      dimensionsText: "11 × 10 cm",
      capacityLtr: "0.7 L",
      sizes: [
        { label: "Verona Diamond 11", dimensions: "11 × 10 cm", capacityLtr: "0.7 L", mrp: 45 },
        { label: "Verona Diamond 14", dimensions: "14 × 12 cm", capacityLtr: "1.5 L", mrp: 81 },
        { label: "Verona Diamond 15", dimensions: "15 × 13 cm", capacityLtr: "2 L", mrp: 102 },
        { label: "Verona Diamond 17", dimensions: "17 × 15 cm", capacityLtr: "3 L", mrp: 154 },
        { label: "Verona Diamond 22", dimensions: "22 × 20 cm", capacityLtr: "6.5 L", mrp: 310 },
      ],
    },
  },
  {
    match: /\bverona\b/i,
    spec: {
      series: "Verona Eco Series",
      dimensionsText: "11 × 10 cm",
      capacityLtr: "0.8 L",
      sizes: [
        { label: "Verona 11", dimensions: "11 × 10 cm", capacityLtr: "0.8 L", mrp: 62 },
        { label: "Verona 14", dimensions: "14 × 12 cm", capacityLtr: "1.5 L", mrp: 102 },
        { label: "Verona 15", dimensions: "15 × 13 cm", capacityLtr: "2 L", mrp: 135 },
        { label: "Verona 17", dimensions: "17 × 15 cm", capacityLtr: "3 L", mrp: 212 },
        { label: "Verona 22", dimensions: "22 × 20 cm", capacityLtr: "6.8 L", mrp: 406 },
        { label: "Verona 27", dimensions: "27.5 × 24.3 cm", capacityLtr: "12.5 L", mrp: 780 },
        { label: "Verona 33", dimensions: "33 × 27 cm", capacityLtr: "19 L", mrp: 1229 },
      ],
    },
  },
  {
    match: /\bvalencia\s*magnet\b|\bmagnetic\s*knobs\b/i,
    spec: {
      series: "Valencia Magnet Series",
      dimensionsText: "6 × 5 cm",
      capacityLtr: "0.1 L",
      sizes: [
        { label: "Magnet Small", dimensions: "6 × 5 cm", capacityLtr: "0.1 L", mrp: 47 },
        { label: "Magnet Big", dimensions: "9 × 7.5 cm", capacityLtr: "0.4 L", mrp: 94 },
      ],
    },
  },
  {
    match: /\bwith\s*caster\s*wheels\b|\bvalencia.*wheels\b/i,
    spec: {
      series: "Valencia With Wheels",
      dimensionsText: "30 × 27.5 cm",
      capacityLtr: "15 L",
      sizes: [
        { label: "Valencia 30", dimensions: "30 × 27.5 cm", capacityLtr: "15 L", mrp: 912 },
        { label: "Valencia 35", dimensions: "35 × 32 cm", capacityLtr: "23.8 L", mrp: 1197 },
        { label: "Valencia 40", dimensions: "40 × 36.5 cm", capacityLtr: "35 L", mrp: 1549 },
        { label: "Valencia 45", dimensions: "45 × 40 cm", capacityLtr: "49 L", mrp: 1829 },
      ],
    },
  },
  {
    match: /\bvalencia\b/i,
    spec: {
      series: "Valencia Eco Series",
      dimensionsText: "14 × 12.5 cm",
      capacityLtr: "1.5 L",
      sizes: [
        { label: "Valencia 11", dimensions: "11 × 9.5 cm", capacityLtr: "0.6 L", mrp: 43 },
        { label: "Valencia 14", dimensions: "14 × 12.5 cm", capacityLtr: "1.5 L", mrp: 115 },
        { label: "Valencia 16", dimensions: "16 × 15 cm", capacityLtr: "2.5 L", mrp: 156 },
        { label: "Valencia 20", dimensions: "20 × 19 cm", capacityLtr: "4.9 L", mrp: 257 },
        { label: "Valencia 25", dimensions: "25 × 23 cm", capacityLtr: "9 L", mrp: 406 },
      ],
    },
  },

  // Page 3, 9, 10: Bello, Capri, Corsica, Victoria, Cosmos, Florida, Siena, Rome, Phoenix, Tunis, Kyiv
  {
    match: /\bbello\s*square\b/i,
    spec: {
      series: "Bello Square Series",
      dimensionsText: "20 × 20 × 17 cm",
      capacityLtr: "3.8 L",
      sizes: [
        { label: "Bello Square 20", dimensions: "20 × 20 × 17 cm", capacityLtr: "3.8 L", mrp: 257 },
        { label: "Bello Square 25", dimensions: "25 × 25 × 21 cm", capacityLtr: "7.5 L", mrp: 267 },
        { label: "Bello Square 30", dimensions: "30 × 30 × 25 cm", capacityLtr: "13 L", mrp: 599 },
        { label: "Bello Square 35", dimensions: "35 × 35 × 29 cm", capacityLtr: "20.4 L", mrp: 727 },
      ],
    },
  },
  {
    match: /\bbello\s*round\b/i,
    spec: {
      series: "Bello Round Series",
      dimensionsText: "25 × 19 cm",
      capacityLtr: "5.4 L",
      sizes: [
        { label: "Bello Round 25", dimensions: "25 × 19 cm", capacityLtr: "5.4 L", mrp: 267 },
        { label: "Bello Round 30", dimensions: "30 × 22 cm", capacityLtr: "9.5 L", mrp: 428 },
        { label: "Bello Round 35", dimensions: "35 × 26 cm", capacityLtr: "15.4 L", mrp: 620 },
      ],
    },
  },
  {
    match: /\bbello\s*bowl\b/i,
    spec: {
      series: "Bello Bowl Series",
      dimensionsText: "35 × 17 cm",
      capacityLtr: "10 L",
      sizes: [
        { label: "Bello Bowl 30", dimensions: "30 × 14.5 cm", capacityLtr: "6 L", mrp: 171 },
        { label: "Bello Bowl 35", dimensions: "35 × 17 cm", capacityLtr: "10 L", mrp: 278 },
        { label: "Bello Bowl 40", dimensions: "40 × 20 cm", capacityLtr: "15.1 L", mrp: 406 },
      ],
    },
  },
  {
    match: /\bbello\s*hook\s*pot\b/i,
    spec: { series: "Bello Hook Pot", dimensionsText: "20 × 15 cm", capacityLtr: "2.2 L" },
  },
  {
    match: /\bbello\s*wall\s*planter\b|\bwall\s*planters?\s*with\s*(?:clips|mounting\s*hooks)\b/i,
    spec: { series: "Bello Wall Planter", dimensionsText: "20 × 15 cm", capacityLtr: "2 L" },
  },
  {
    match: /\bbello\s*rectangle\b/i,
    spec: { series: "Bello Rectangle 30", dimensionsText: "30 × 15 × 14 cm", capacityLtr: "4.3 L" },
  },
  {
    match: /\bbello\s*hanging\b/i,
    spec: {
      series: "Bello Hanging Series",
      dimensionsText: "16 × 10 cm",
      capacityLtr: "1.2 L",
      sizes: [
        { label: "Bello HB 16", dimensions: "16 × 10 cm", capacityLtr: "1.2 L", mrp: 60 },
        { label: "Bello HB 18", dimensions: "18 × 10 cm", capacityLtr: "1.6 L", mrp: 69 },
        { label: "Bello HB 20", dimensions: "20 × 13 cm", capacityLtr: "2.5 L", mrp: 83 },
        { label: "Bello HB 25", dimensions: "25 × 16 cm", capacityLtr: "4.8 L", mrp: 136 },
      ],
    },
  },
  {
    match: /\bcapri\s*hanging\b/i,
    spec: { series: "Capri Hanging", dimensionsText: "20 × 14 cm", capacityLtr: "3.5 L" },
  },
  {
    match: /\bcapri\b/i,
    spec: { series: "Capri", dimensionsText: "14 × 12.5 cm", capacityLtr: "1.5 L" },
  },
  {
    match: /\bcorsica\b|\bbright\s*green\s*hanging\s*planter\s*basket\b|\blime-green\s*hanging\s*planter\s*basket\b/i,
    spec: {
      series: "Corsica Hanging Basket",
      dimensionsText: "18 × 12 cm",
      capacityLtr: "2.3 L",
      sizes: [
        { label: "Corsica 18", dimensions: "18 × 12 cm", capacityLtr: "2.3 L", mrp: 61 },
        { label: "Corsica 20", dimensions: "20 × 14 cm", capacityLtr: "3 L", mrp: 68 },
      ],
    },
  },
  {
    match: /\bvictoria\s*hanging\b/i,
    spec: { series: "Victoria Hanging Basket", dimensionsText: "20 × 13 cm", capacityLtr: "3 L" },
  },
  {
    match: /\bcosmos\b/i,
    spec: {
      series: "Cosmos Series",
      dimensionsText: "20 × 17 cm",
      capacityLtr: "3 L",
      sizes: [
        { label: "Cosmos 20", dimensions: "20 × 17 cm", capacityLtr: "3 L", mrp: 59 },
        { label: "Cosmos 25", dimensions: "25 × 22 cm", capacityLtr: "6 L", mrp: 96 },
        { label: "Cosmos 30", dimensions: "30 × 26 cm", capacityLtr: "10 L", mrp: 160 },
        { label: "Cosmos 35", dimensions: "35 × 30 cm", capacityLtr: "30 L", mrp: 246 },
      ],
    },
  },
  {
    match: /\bflorida\b/i,
    spec: { series: "Florida", dimensionsText: "40 × 15 × 18 cm", capacityLtr: "9 L" },
  },
  {
    match: /\bsiena\b/i,
    spec: {
      series: "Siena Series",
      dimensionsText: "14 × 13 cm",
      capacityLtr: "2 L",
      sizes: [
        { label: "Siena 14", dimensions: "14 × 13 cm", capacityLtr: "2 L", mrp: 152 },
        { label: "Siena 17", dimensions: "17 × 16 cm", capacityLtr: "3.4 L", mrp: 247 },
        { label: "Siena 20", dimensions: "20 × 18.5 cm", capacityLtr: "5.7 L", mrp: 323 },
        { label: "Siena 25", dimensions: "25 × 23.5 cm", capacityLtr: "8.7 L", mrp: 651 },
      ],
    },
  },
  {
    match: /\brome\b/i,
    spec: {
      series: "Rome Series",
      dimensionsText: "30 × 39 cm",
      capacityLtr: "17.3 L",
      sizes: [
        { label: "Rome 30", dimensions: "30 × 39 cm", capacityLtr: "17.3 L", mrp: 962 },
        { label: "Rome 35", dimensions: "35 × 45 cm", capacityLtr: "27.5 L", mrp: 1154 },
      ],
    },
  },
  {
    match: /\bphoenix\b/i,
    spec: {
      series: "Phoenix Series",
      dimensionsText: "20 × 16 cm",
      capacityLtr: "4 L",
      sizes: [
        { label: "Phoenix 20", dimensions: "20 × 16 cm", capacityLtr: "4 L", mrp: 110 },
        { label: "Phoenix 25", dimensions: "25 × 20 cm", capacityLtr: "9 L", mrp: 190 },
        { label: "Phoenix 30", dimensions: "30 × 24 cm", capacityLtr: "15 L", mrp: 280 },
        { label: "Phoenix 35", dimensions: "35 × 28 cm", capacityLtr: "25 L", mrp: 440 },
      ],
    },
  },
  {
    match: /\btunis\b/i,
    spec: {
      series: "Tunis Series",
      dimensionsText: "20 × 17 cm",
      capacityLtr: "4.5 L",
      sizes: [
        { label: "Tunis 20", dimensions: "20 × 17 cm", capacityLtr: "4.5 L", mrp: 150 },
        { label: "Tunis 25", dimensions: "25.5 × 21.5 cm", capacityLtr: "8.5 L", mrp: 200 },
        { label: "Tunis 30", dimensions: "30 × 27 cm", capacityLtr: "10.5 L", mrp: 340 },
        { label: "Tunis 35", dimensions: "35 × 30 cm", capacityLtr: "21.5 L", mrp: 510 },
      ],
    },
  },
  {
    match: /\bkyiv\b/i,
    spec: {
      series: "Kyiv Series",
      dimensionsText: "25 × 30 cm",
      capacityLtr: "11 L",
      sizes: [
        { label: "Kyiv 25", dimensions: "25 × 30 cm", capacityLtr: "11 L", mrp: 210 },
        { label: "Kyiv 30", dimensions: "30 × 35 cm", capacityLtr: "19 L", mrp: 340 },
        { label: "Kyiv 35", dimensions: "35 × 40 cm", capacityLtr: "30 L", mrp: 510 },
      ],
    },
  },

  // Page 11: Watering Cans
  {
    match: /\bdrizzle\b|\bturquoise\s*watering\s*can\b/i,
    spec: { series: "Drizzles Watering Can", dimensionsText: "18 × 44 × 28 cm", capacityLtr: "5 L" },
  },
  {
    match: /\bripples?\s*water\s*can\b|\brippled\s*watering\s*can\b/i,
    spec: { series: "Ripples Watering Can", dimensionsText: "22 × 38 × 21 cm", capacityLtr: "5 L" },
  },

  // Page 13 & 17 & 18: Bowl Planter, Bonsai, Window Planter, Florence, Flora
  {
    match: /\bwindow\s*planter\b/i,
    spec: {
      series: "Window Planter Series",
      dimensionsText: "45 × 20 × 20 cm",
      capacityLtr: "14 L",
      sizes: [
        { label: "Window 45", dimensions: "45 × 20 × 20 cm", capacityLtr: "14 L", mrp: 376 },
        { label: "Window 60", dimensions: "60 × 29 × 27 cm", capacityLtr: "30 L", mrp: 799 },
        { label: "Window 90", dimensions: "90 × 37.5 × 30 cm", capacityLtr: "65 L", mrp: 2469 },
      ],
    },
  },
  {
    match: /\bbowl\s*planter\s*45\b|\bbright\s*orange\s*bowl\s*planter\b/i,
    spec: {
      series: "Bowl Planter Series",
      dimensionsText: "45 × 26 cm",
      capacityLtr: "20 L",
      sizes: [
        { label: "Bowl 45", dimensions: "45 × 26 cm", capacityLtr: "20 L", mrp: 406 },
        { label: "Bowl 60", dimensions: "60 × 26 cm", capacityLtr: "49 L", mrp: 1069 },
      ],
    },
  },
  {
    match: /\bbonsai\s*oval\b|\bpink\s*oval\s*bonsai\b/i,
    spec: {
      series: "Bonsai Oval Series",
      dimensionsText: "40 × 30 × 15 cm",
      capacityLtr: "8 L",
      sizes: [
        { label: "Bonsai Oval Small", dimensions: "40 × 30 × 15 cm", capacityLtr: "8 L", mrp: 224 },
        { label: "Bonsai Oval Big", dimensions: "54 × 42 × 16.5 cm", capacityLtr: "16.8 L", mrp: 534 },
      ],
    },
  },
  {
    match: /\bbonsai\s*r-?70\b/i,
    spec: { series: "Bonsai R 70", dimensionsText: "73 × 50 × 25 cm", capacityLtr: "72.9 L" },
  },
  {
    match: /\bflorence\s*xl\b/i,
    spec: { series: "Florence XL", dimensionsText: "90 × 45 × 38 cm", capacityLtr: "119.6 L" },
  },
  {
    match: /\bflorence\b/i,
    spec: {
      series: "Florence Series",
      dimensionsText: "60 × 30 × 26 cm",
      capacityLtr: "30 L",
      sizes: [
        { label: "Florence 60", dimensions: "60 × 30 × 26 cm", capacityLtr: "30 L", mrp: 2810 },
        { label: "Florence 80", dimensions: "80 × 30 × 26 cm", capacityLtr: "40 L", mrp: 4000 },
        { label: "Florence 100", dimensions: "100 × 30 × 26 cm", capacityLtr: "50 L", mrp: 6600 },
      ],
    },
  },
  {
    match: /\bflora\b/i,
    spec: {
      series: "Flora Series",
      dimensionsText: "60 × 30 × 26 cm",
      capacityLtr: "37.6 L",
      sizes: [
        { label: "Flora 60", dimensions: "60 × 30 × 26 cm", capacityLtr: "37.6 L", mrp: 3400 },
        { label: "Flora 100", dimensions: "100 × 30 × 26 cm", capacityLtr: "62 L", mrp: 6310 },
      ],
    },
  },

  // Page 15–21: Duro, Lotus Bowl, Tulsi, Quebec, Cubo, Malta, Tokyo, Milano, Havana, Euro, Paris, Pebbles
  {
    match: /\btulsi\b/i,
    spec: {
      series: "Tulsi Series",
      dimensionsText: "30 × 30 × 30 cm",
      sizes: [
        { label: "Tulsi Small", dimensions: "30 × 30 × 30 cm", mrp: 1630 },
        { label: "Tulsi Big", dimensions: "35 × 35 × 35 cm", mrp: 2390 },
      ],
    },
  },
  {
    match: /\blotus\s*bowl\b/i,
    spec: {
      series: "Lotus Bowl Series",
      dimensionsText: "60 × 30 cm",
      capacityLtr: "120 L",
      sizes: [
        { label: "Lotus Bowl 60", dimensions: "60 × 30 cm", capacityLtr: "120 L", mrp: 2650 },
        { label: "Lotus Bowl 80", dimensions: "80 × 30 cm", capacityLtr: "216 L", mrp: 5100 },
      ],
    },
  },
  {
    match: /\bquebec\s*rectangle\b/i,
    spec: {
      series: "Quebec Rectangle Series",
      dimensionsText: "59 × 30 × 29 cm",
      capacityLtr: "48 L",
      sizes: [
        { label: "Quebec 60", dimensions: "59 × 30 × 29 cm", capacityLtr: "48 L", mrp: 3540 },
        { label: "Quebec 80", dimensions: "78 × 39 × 39 cm", capacityLtr: "105.5 L", mrp: 8510 },
        { label: "Quebec 100", dimensions: "97 × 43 × 44 cm", capacityLtr: "112.5 L", mrp: 18140 },
      ],
    },
  },
  {
    match: /\bquebec\s*square\b/i,
    spec: {
      series: "Quebec Square Series",
      dimensionsText: "24 × 24 × 24 cm",
      capacityLtr: "14 L",
      sizes: [
        { label: "Quebec 25", dimensions: "24 × 24 × 24 cm", capacityLtr: "14 L", mrp: 890 },
        { label: "Quebec 30", dimensions: "30 × 29 × 29 cm", capacityLtr: "24.6 L", mrp: 2150 },
        { label: "Quebec 35", dimensions: "35 × 35 × 35 cm", capacityLtr: "30 L", mrp: 3190 },
        { label: "Quebec 40", dimensions: "40 × 40 × 40 cm", capacityLtr: "44 L", mrp: 3400 },
        { label: "Quebec 45", dimensions: "44 × 44 × 43.5 cm", capacityLtr: "66 L", mrp: 4680 },
      ],
    },
  },
  {
    match: /\bcubo\s*n-?40\b/i,
    spec: { series: "Cubo N-40 (40 On Wheels)", dimensionsText: "40 × 40 × 34 cm", capacityLtr: "34.4 L" },
  },
  {
    match: /\bcubo\b/i,
    spec: {
      series: "Cubo Series",
      dimensionsText: "40 × 40 × 37 cm",
      capacityLtr: "43.8 L",
      sizes: [
        { label: "Cubo 40", dimensions: "40 × 40 × 37 cm", capacityLtr: "43.8 L", mrp: 3400 },
        { label: "Cubo 50", dimensions: "50 × 50 × 45 cm", capacityLtr: "84.6 L", mrp: 5670 },
        { label: "Cubo 60", dimensions: "60 × 60 × 53 cm", capacityLtr: "143.6 L", mrp: 8220 },
        { label: "Cubo 70", dimensions: "70 × 70 × 65 cm", capacityLtr: "213.8 L", mrp: 13890 },
      ],
    },
  },
  {
    match: /\bmalta\b/i,
    spec: {
      series: "Malta Series",
      dimensionsText: "60 × 29 cm",
      capacityLtr: "61.4 L",
      sizes: [
        { label: "Malta 60", dimensions: "60 × 29 cm", capacityLtr: "61.4 L", mrp: 2910 },
        { label: "Malta 80", dimensions: "80 × 38 cm", capacityLtr: "147 L", mrp: 5670 },
        { label: "Malta 100", dimensions: "100 × 48 cm", capacityLtr: "272.4 L", mrp: 8790 },
      ],
    },
  },
  {
    match: /\btokyo\s*bowl\b/i,
    spec: { series: "Tokyo Bowl 45", dimensionsText: "45 × 23 cm", capacityLtr: "24 L" },
  },
  {
    match: /\btokyo\s*tall\s*with\s*inner\b/i,
    spec: {
      series: "Tokyo Tall With Inner",
      dimensionsText: "30 × 45 cm",
      capacityLtr: "9.5 L",
      sizes: [
        { label: "Tokyo 45", dimensions: "30 × 45 cm", capacityLtr: "9.5 L", mrp: 2480 },
        { label: "Tokyo 60", dimensions: "30 × 60 cm", capacityLtr: "10 L", mrp: 3970 },
        { label: "Tokyo 75", dimensions: "30 × 75 cm", capacityLtr: "10 L", mrp: 4960 },
      ],
    },
  },
  {
    match: /\btokyo\s*tall\b|\btokyo\s*illuminated\b/i,
    spec: {
      series: "Tokyo Tall Series",
      dimensionsText: "30 × 45 cm",
      capacityLtr: "26.5 L",
      sizes: [
        { label: "Tokyo 45", dimensions: "30 × 45 cm", capacityLtr: "26.5 L", mrp: 2200 },
        { label: "Tokyo 60", dimensions: "30 × 60 cm", capacityLtr: "38.5 L", mrp: 3400 },
        { label: "Tokyo 75", dimensions: "30 × 75 cm", capacityLtr: "49 L", mrp: 4540 },
      ],
    },
  },
  {
    match: /\btokyo\s*dual\s*tone\b|\bfluted\s*black\s*planter\s*with\s*gold\s*rim\b|\bmodern\s*charcoal\s*planter\s*with\s*gold\s*rim\b|\bmodern\s*ribbed\s*planter\s*with\s*gold\s*rim\b|\bmetallic\s*gold\s*and\s*matte\s*black\b/i,
    spec: {
      series: "Tokyo Dual Tone Series",
      dimensionsText: "30 × 30 cm",
      sizes: [
        { label: "Tokyo 30", dimensions: "30 × 30 cm", mrp: 3459 },
        { label: "Tokyo 40", dimensions: "40 × 40 cm", mrp: 6342 },
        { label: "Tokyo 50", dimensions: "50 × 50 cm", mrp: 10378 },
      ],
    },
  },
  {
    match: /\btokyo\b/i,
    spec: {
      series: "Tokyo Series",
      dimensionsText: "30 × 30 cm",
      capacityLtr: "18.5 L",
      sizes: [
        { label: "Tokyo 25", dimensions: "25 × 25 cm", capacityLtr: "10 L", mrp: 630 },
        { label: "Tokyo 30", dimensions: "30 × 30 cm", capacityLtr: "18.5 L", mrp: 1130 },
        { label: "Tokyo 40", dimensions: "40 × 40 cm", capacityLtr: "45 L", mrp: 2270 },
        { label: "Tokyo 50", dimensions: "50 × 50 cm", capacityLtr: "89 L", mrp: 4470 },
      ],
    },
  },
  {
    match: /\bmilano\s*high\b/i,
    spec: {
      series: "Milano High Series",
      dimensionsText: "38 × 50 cm",
      capacityLtr: "41 L",
      sizes: [
        { label: "Milano High Small", dimensions: "38 × 50 cm", capacityLtr: "41 L", mrp: 2550 },
        { label: "Milano High", dimensions: "42 × 60 cm", capacityLtr: "75.8 L", mrp: 4960 },
      ],
    },
  },
  {
    match: /\bmilano\b/i,
    spec: {
      series: "Milano Series",
      dimensionsText: "30 × 30 cm",
      capacityLtr: "17 L",
      sizes: [
        { label: "Milano 25", dimensions: "25 × 25 cm", capacityLtr: "9.5 L", mrp: 630 },
        { label: "Milano 30", dimensions: "30 × 30 cm", capacityLtr: "17 L", mrp: 1130 },
        { label: "Milano 40", dimensions: "40 × 40 cm", capacityLtr: "46 L", mrp: 2410 },
        { label: "Milano 50", dimensions: "50 × 50 cm", capacityLtr: "93 L", mrp: 4610 },
      ],
    },
  },
  {
    match: /\bhavana\b/i,
    spec: {
      series: "Havana Series",
      dimensionsText: "30 × 33 cm",
      capacityLtr: "12 L",
      sizes: [
        { label: "Havana 30", dimensions: "30 × 33 cm", capacityLtr: "12 L", mrp: 870 },
        { label: "Havana 40", dimensions: "40 × 44 cm", capacityLtr: "28 L", mrp: 1850 },
        { label: "Havana 50", dimensions: "50 × 55 cm", capacityLtr: "61 L", mrp: 3580 },
      ],
    },
  },
  {
    match: /\beuro\b/i,
    spec: {
      series: "Euro Series",
      dimensionsText: "60 × 49 cm",
      capacityLtr: "102 L",
      sizes: [
        { label: "Euro 60", dimensions: "60 × 49 cm", capacityLtr: "102 L", mrp: 4330 },
        { label: "Euro 80", dimensions: "80 × 65 cm", capacityLtr: "211 L", mrp: 8660 },
        { label: "Euro 100", dimensions: "100 × 81 cm", capacityLtr: "417 L", mrp: 15190 },
      ],
    },
  },
  {
    match: /\bparis\b/i,
    spec: {
      series: "Paris Series",
      dimensionsText: "27 × 27 × 50 cm",
      capacityLtr: "27.8 L",
      sizes: [
        { label: "Paris XS", dimensions: "27 × 27 × 50 cm", capacityLtr: "27.8 L", mrp: 2340 },
        { label: "Paris Small", dimensions: "33 × 33 × 62 cm", capacityLtr: "53 L", mrp: 4190 },
        { label: "Paris Big", dimensions: "40 × 40 × 79 cm", capacityLtr: "120 L", mrp: 6260 },
      ],
    },
  },
  {
    match: /\bcubico\b/i,
    spec: {
      series: "Cubico Series",
      dimensionsText: "22 × 22 × 42 cm",
      sizes: [
        { label: "Cubico Small", dimensions: "22 × 22 × 42 cm", mrp: 5300 },
        { label: "Cubico Medium", dimensions: "30 × 30 × 58 cm", mrp: 11400 },
        { label: "Cubico Big", dimensions: "40 × 40 × 76 cm", mrp: 17550 },
      ],
    },
  },
  {
    match: /\bpebbles\b|\bpebble\s*stone\b|\bspeckled\s*pebble\b|\bbean-shaped\s*stone\b|\bminimalist\s*tan\s*pebble\b/i,
    spec: {
      series: "Pebbles Series",
      dimensionsText: "45 × 20 × 15 cm",
      sizes: [
        { label: "Pebbles Small", dimensions: "45 × 20 × 15 cm", mrp: 770 },
        { label: "Pebbles Medium", dimensions: "60 × 45 × 23 cm", mrp: 2700 },
        { label: "Pebbles Big", dimensions: "80 × 58 × 29 cm", mrp: 6530 },
      ],
    },
  },

  // Pages 22–33: Designer Pots
  {
    match: /\bwooden\s*barrel\b|\bbarrel-style\s*wooden\b/i,
    spec: {
      series: "Wooden Barrel Series",
      dimensionsText: "21 × 17 cm",
      sizes: [
        { label: "Small", dimensions: "21 × 17 cm", mrp: 4450 },
        { label: "Medium", dimensions: "30 × 26 cm", mrp: 8900 },
        { label: "Large", dimensions: "46 × 37 cm", mrp: 16000 },
        { label: "XL", dimensions: "56 × 44 cm", mrp: 22150 },
      ],
    },
  },
  {
    match: /\ballure\s*bowl\b/i,
    spec: {
      series: "Allure Bowl Series",
      dimensionsText: "45 × 23 cm",
      sizes: [
        { label: "Small", dimensions: "45 × 23 cm", mrp: 13200 },
        { label: "Medium", dimensions: "60 × 32 cm", mrp: 22800 },
        { label: "Big", dimensions: "80 × 40 cm", mrp: 36450 },
      ],
    },
  },
  {
    match: /\bjagged\s*charcoal\s*rock\b|\brocka\s*003\b/i,
    spec: { series: "Rocka 003", dimensionsText: "100 × 36 × 41 cm" },
  },
  {
    match: /\bcrackle\s*mosaic\b/i,
    spec: { series: "Crackle", dimensionsText: "30 × 68 cm" },
  },
  {
    match: /\bhoneycomb\s*stone\b|\bpetra\b/i,
    spec: {
      series: "Petra Series",
      dimensionsText: "24 × 25 cm",
      sizes: [
        { label: "Petra Small", dimensions: "24 × 25 cm", mrp: 4650 },
        { label: "Petra Medium", dimensions: "30 × 33 cm", mrp: 7700 },
        { label: "Petra Big", dimensions: "39 × 41 cm", mrp: 15350 },
      ],
    },
  },
  {
    match: /\bfluted\s*tulip\b|\btulip\s*planter\b/i,
    spec: { series: "Tulip", dimensionsText: "63 × 108 cm" },
  },
  {
    match: /\btwisted-rope\s*amphora\b/i,
    spec: {
      series: "Enez Series",
      dimensionsText: "33 × 41 cm",
      sizes: [
        { label: "Enez Small", dimensions: "33 × 41 cm", mrp: 14600 },
        { label: "Enez Big", dimensions: "38 × 88 cm", mrp: 32450 },
      ],
    },
  },
  {
    match: /\bamphora\b/i,
    spec: { series: "Amphora", dimensionsText: "39 × 92 cm" },
  },

  // Pages 34–35: Fountains
  {
    match: /\blotus\s*buddha\s*fountain\b|\bserene\s*stone\s*buddha\s*fountain\b/i,
    spec: { series: "Lotus Buddha Fountain", dimensionsText: "60 × 85 cm" },
  },
  {
    match: /\bpurple-lit\s*buddha\s*hand\s*fountain\b|\bbuddha\s*fountain\s*001\b/i,
    spec: { series: "Buddha Fountain 001", dimensionsText: "58.8 × 76.2 cm" },
  },
  {
    match: /\btribal\s*face\s*fountains\b|\bfountain\s*002\b/i,
    spec: { series: "Fountain 002", dimensionsText: "57 × 27 × 81 cm" },
  },
  {
    match: /\bstone\s*cascading\s*fountain\b|\bfountain\s*corner\s*shape\b/i,
    spec: { series: "Fountain Corner Shape", dimensionsText: "39 × 34 × 80 cm" },
  },
  {
    match: /\bcharcoal\s*tiered\s*stone\s*fountain\b/i,
    spec: { series: "Fountain 003", dimensionsText: "36.8 × 31.7 × 81.2 cm" },
  },
  {
    match: /\bcharcoal\s*stone\s*cascade\s*fountain\b/i,
    spec: { series: "Fountain 004", dimensionsText: "38.1 × 30.4 × 81.2 cm" },
  },

  // Designer pot shape/style series with multi-size options from PDF
  {
    match: /\bglobe\s*planter\b|\bglobus\b/i,
    spec: {
      series: "Globus Series",
      dimensionsText: "52 × 51 cm",
      sizes: [
        { label: "Globus Small", dimensions: "52 × 51 cm", mrp: 22800 },
        { label: "Globus Medium", dimensions: "70 × 67 cm", mrp: 47300 },
        { label: "Globus Big", dimensions: "86 × 87 cm", mrp: 87600 },
      ],
    },
  },
  {
    match: /\bquilted\s*ceramic\s*bowl\b|\bdiamond\s*bowl\b/i,
    spec: { series: "Diamond Bowl", dimensionsText: "38 × 19 cm" },
  },
  {
    match: /\bjug\s*vase\b|\bcoastal\b/i,
    spec: {
      series: "Coastal / Luma Series",
      dimensionsText: "8 × 30 cm",
      sizes: [
        { label: "Coastal Small", dimensions: "5 × 28 cm", mrp: 4900 },
        { label: "Coastal Big", dimensions: "8 × 30 cm", mrp: 4900 },
        { label: "Luma Small", dimensions: "14 × 66 cm", mrp: 15800 },
      ],
    },
  },
  {
    match: /\burn\s*with\s*floral\s*relief\b|\bathen\b/i,
    spec: {
      series: "Athen Series",
      dimensionsText: "43 × 61 cm",
      sizes: [
        { label: "Athen Small", dimensions: "43 × 61 cm", mrp: 22300 },
        { label: "Athen Big", dimensions: "47 × 75 cm", mrp: 27150 },
      ],
    },
  },
  {
    match: /\brattan-style\b|\bwoven\b/i,
    spec: {
      series: "Capri / Woven Series",
      dimensionsText: "14 × 12.5 cm",
      capacityLtr: "1.5 L",
      sizes: [
        { label: "Capri 14", dimensions: "14 × 12.5 cm", capacityLtr: "1.5 L", mrp: 118 },
        { label: "Fleur Small", dimensions: "27 × 22 cm", mrp: 6550 },
      ],
    },
  },
  {
    match: /\bwave-textured\b|\bwave\s*textured\b|\bwavy\b|\brippled\b|\bripple\b/i,
    spec: {
      series: "Wave Horizontal Series",
      dimensionsText: "28 × 47 cm",
      sizes: [
        { label: "Wave Small", dimensions: "28 × 47 cm", mrp: 10250 },
        { label: "Wave Medium", dimensions: "32 × 65 cm", mrp: 16600 },
        { label: "Wave Large", dimensions: "34 × 83 cm", mrp: 22700 },
      ],
    },
  },
  {
    match: /\bmosaic\b|\bgeometric\b/i,
    spec: {
      series: "Verona Diamond / Azziano",
      dimensionsText: "15 × 13 cm",
      capacityLtr: "2 L",
      sizes: [
        { label: "Small (15)", dimensions: "15 × 13 cm", capacityLtr: "2 L", mrp: 102 },
        { label: "Medium (22)", dimensions: "22 × 20 cm", capacityLtr: "6.5 L", mrp: 310 },
        { label: "Azziano Small", dimensions: "26 × 30 cm", mrp: 6550 },
      ],
    },
  },
  {
    match: /\brope-pattern\b|\boval\s*planter\b|\boval\s*organiser\b|\bovoid\s*vase\b/i,
    spec: {
      series: "Siena / Canoe Oval Series",
      dimensionsText: "20 × 18.5 cm",
      capacityLtr: "5.7 L",
      sizes: [
        { label: "Siena 20", dimensions: "20 × 18.5 cm", capacityLtr: "5.7 L", mrp: 323 },
        { label: "Canoe Small", dimensions: "30 × 45 cm", mrp: 9050 },
        { label: "Canoe Big", dimensions: "38 × 30 cm", mrp: 16550 },
      ],
    },
  },
  {
    match: /\bwoodgrain\b|\bwood-grain\b|\bmahogany\b|\bcono\b/i,
    spec: {
      series: "Cono / Ceira Woodgrain Series",
      dimensionsText: "27 × 40 cm",
      sizes: [
        { label: "Ceira 1001", dimensions: "34 × 26 cm", mrp: 5300 },
        { label: "Cono Small", dimensions: "27 × 40 cm", mrp: 5300 },
        { label: "Cono Medium", dimensions: "33 × 66 cm", mrp: 11400 },
        { label: "Cono Big", dimensions: "42 × 76 cm", mrp: 17550 },
      ],
    },
  },
  {
    match: /\bsquare\s*planter\b|\bcube\s*planter\b|\bsquare\s*tapered\b/i,
    spec: {
      series: "Quebec / Cubo Square Series",
      dimensionsText: "30 × 30 × 30 cm",
      capacityLtr: "24.6 L",
      sizes: [
        { label: "25 cm", dimensions: "24 × 24 × 24 cm", capacityLtr: "14 L", mrp: 890 },
        { label: "30 cm", dimensions: "30 × 29 × 29 cm", capacityLtr: "24.6 L", mrp: 2150 },
        { label: "40 cm", dimensions: "40 × 40 × 40 cm", capacityLtr: "44 L", mrp: 3400 },
      ],
    },
  },
  {
    match: /\brectangular\s*planter\b|\bplanter\s*box\b|\bwindow\s*planter\b/i,
    spec: {
      series: "Florence / Rectangle Series",
      dimensionsText: "60 × 30 × 26 cm",
      capacityLtr: "30 L",
      sizes: [
        { label: "60 cm", dimensions: "60 × 30 × 26 cm", capacityLtr: "30 L", mrp: 2810 },
        { label: "80 cm", dimensions: "80 × 30 × 26 cm", capacityLtr: "40 L", mrp: 4000 },
        { label: "100 cm", dimensions: "100 × 30 × 26 cm", capacityLtr: "50 L", mrp: 6600 },
      ],
    },
  },
  {
    match: /\bhanging\s*(?:planter|pot|basket)\b/i,
    spec: {
      series: "Corsica / Bello Hanging Series",
      dimensionsText: "20 × 13 cm",
      capacityLtr: "2.5 L",
      sizes: [
        { label: "16 cm", dimensions: "16 × 10 cm", capacityLtr: "1.2 L", mrp: 60 },
        { label: "18 cm", dimensions: "18 × 12 cm", capacityLtr: "2.3 L", mrp: 61 },
        { label: "20 cm", dimensions: "20 × 13 cm", capacityLtr: "2.5 L", mrp: 83 },
      ],
    },
  },
  {
    match: /\bbowl\s*planter\b|\bplanter\s*bowl\b/i,
    spec: {
      series: "Bello / Allure Bowl Series",
      dimensionsText: "35 × 17 cm",
      capacityLtr: "10 L",
      sizes: [
        { label: "30 cm", dimensions: "30 × 14.5 cm", capacityLtr: "6 L", mrp: 171 },
        { label: "35 cm", dimensions: "35 × 17 cm", capacityLtr: "10 L", mrp: 278 },
        { label: "40 cm", dimensions: "40 × 20 cm", capacityLtr: "15.1 L", mrp: 406 },
      ],
    },
  },
  {
    match: /\burn\s*pot\b|\burn\s*planter\b/i,
    spec: {
      series: "Harshdeep Classic Urn Series",
      dimensionsText: "34 × 48 cm",
      sizes: [
        { label: "Small", dimensions: "26 × 45 cm", mrp: 13800 },
        { label: "Medium", dimensions: "34 × 48 cm", mrp: 18000 },
      ],
    },
  },
  {
    match: /\bribbed\b.*\b(?:wood|mahogany|copper|gold|burgundy)\s*rim\b|\bamber\s*ribbed\b|\bribbed\s*amber\b/i,
    spec: {
      series: "Ceira / Rib Vertical Series",
      dimensionsText: "34 × 26 cm",
      sizes: [
        { label: "34 cm", dimensions: "34 × 26 cm", mrp: 5300 },
        { label: "38 cm", dimensions: "38 × 29 cm", mrp: 7000 },
        { label: "42 cm", dimensions: "42 × 31 cm", mrp: 7900 },
      ],
    },
  },
  {
    match: /\bself-watering\b|\breservoir\b|\bwith\s*wicks\b/i,
    spec: {
      series: "Valencia / Lagos Self-Watering Series",
      dimensionsText: "14 × 12.5 cm",
      capacityLtr: "1.5 L",
      sizes: [
        { label: "14 cm", dimensions: "14 × 12.5 cm", capacityLtr: "1.5 L", mrp: 115 },
        { label: "16 cm", dimensions: "16 × 15 cm", capacityLtr: "2.5 L", mrp: 156 },
        { label: "20 cm", dimensions: "20 × 19 cm", capacityLtr: "4.9 L", mrp: 257 },
      ],
    },
  },
  {
    match: /\b(?:fluted|ribbed|ridged)\b/i,
    spec: {
      series: "Tokyo / Rib Vertical Series",
      dimensionsText: "30 × 30 cm",
      capacityLtr: "18.5 L",
      sizes: [
        { label: "25 cm", dimensions: "25 × 25 cm", capacityLtr: "10 L", mrp: 630 },
        { label: "30 cm", dimensions: "30 × 30 cm", capacityLtr: "18.5 L", mrp: 1130 },
        { label: "40 cm", dimensions: "40 × 40 cm", capacityLtr: "45 L", mrp: 2270 },
      ],
    },
  },
  {
    match: /\btapered\b|\bplanter\s*vase\b/i,
    spec: {
      series: "Vertica / Venice Tapered Series",
      dimensionsText: "27 × 31 cm",
      sizes: [
        { label: "Small", dimensions: "27 × 31 cm", mrp: 7000 },
        { label: "Medium", dimensions: "36 × 41 cm", mrp: 8800 },
        { label: "Big", dimensions: "50 × 57 cm", mrp: 15800 },
      ],
    },
  },
  {
    match: /\bstorage\s*tub\b|\bbin\b/i,
    spec: {
      series: "Duro Utility Tub",
      dimensionsText: "30 × 24 cm",
      capacityLtr: "17 L",
      sizes: [
        { label: "Duro 30", dimensions: "30 × 24 cm", capacityLtr: "17 L", mrp: 770 },
        { label: "Duro 40", dimensions: "40 × 31 cm", capacityLtr: "39 L", mrp: 1640 },
        { label: "Duro 50", dimensions: "50 × 37 cm", capacityLtr: "73 L", mrp: 2650 },
      ],
    },
  },
  {
    match: /\bsaucer\b|\bwith\s*tray\b/i,
    spec: {
      series: "Bello / Ohio With Tray",
      dimensionsText: "25 × 19 cm",
      capacityLtr: "5.4 L",
      sizes: [
        { label: "25 cm", dimensions: "25 × 19 cm", capacityLtr: "5.4 L", mrp: 267 },
        { label: "30 cm", dimensions: "30 × 22 cm", capacityLtr: "9.5 L", mrp: 428 },
        { label: "35 cm", dimensions: "35 × 26 cm", capacityLtr: "15.4 L", mrp: 620 },
      ],
    },
  },
  {
    match: /.+/i,
    spec: {
      series: "Harshdeep Designer Planter Series",
      dimensionsText: "20 × 18.5 cm",
      capacityLtr: "5.7 L",
      sizes: [
        { label: "Small (14 cm)", dimensions: "14 × 13 cm", capacityLtr: "2 L", mrp: 152 },
        { label: "Medium (20 cm)", dimensions: "20 × 18.5 cm", capacityLtr: "5.7 L", mrp: 323 },
        { label: "Large (30 cm)", dimensions: "30 × 30 cm", capacityLtr: "17 L", mrp: 1130 },
      ],
    },
  },
];

/**
 * Look up PDF measurements and multi-size options for any Harshdeep product.
 */
export function getHarshadeepPdfSpec(title: string, image?: string): HarshdeepPdfSpec | undefined {
  const target = `${cleanName(title)} ${cleanName(image || "")}`;
  for (const rule of EXACT_PDF_RULES) {
    if (rule.match.test(target)) {
      return rule.spec;
    }
  }
  return undefined;
}
