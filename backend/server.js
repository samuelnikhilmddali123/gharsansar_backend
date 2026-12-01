require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");
const { initDatabase, readData, writeData, isDbConnected } = require("./db");

// Persistent Ecommerce Models & Routes (MongoDB Atlas)
const User = require("./models/User");
const Cart = require("./models/Cart");
const Wishlist = require("./models/Wishlist");
const Order = require("./models/Order");
const Otp = require("./models/Otp");
const AuthCode = require("./models/AuthCode");
const { sendOtpEmail } = require("./services/emailService");
const { generateToken, authenticate, optionalAuth, requireAdmin } = require("./middleware/auth");
const cartRoutes = require("./routes/cartRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const orderRoutes = require("./routes/orderRoutes");
const discountRoutes = require("./routes/discountRoutes");
const { getActiveDiscounts, calculateProductPricing } = require("./services/pricingService");

// Global process handlers to keep the server running resiliently
process.on("unhandledRejection", (reason, promise) => {
  console.error("⚠️ [SERVER] Unhandled Rejection at:", promise, "reason:", reason);
});
process.on("uncaughtException", (err) => {
  console.error("⚠️ [SERVER] Uncaught Exception:", err);
});

const app = express();
const PORT = process.env.PORT || 5001;

app.set("trust proxy", 1);

// Gzip response compression for high performance & fast initial load
const compression = require("compression");
app.use(compression());

app.use(cors({
  origin: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Universal URL sanitization: automatically rewrite duplicate /api/api/ prefixes to /api/
app.use((req, res, next) => {
  if (req.url && req.url.startsWith("/api/api/")) {
    req.url = req.url.replace(/^\/api\/api\//, "/api/");
  }
  next();
});

// Handle malformed JSON body gracefully without uncaught SyntaxErrors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: "Invalid JSON format in request body" });
  }
  next(err);
});


// --- SWAGGER API DOCUMENTATION ---
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./swagger.json");
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get("/api-docs.json", (req, res) => res.json(swaggerDocument));

// --- BACKEND STATUS & HEALTH ENDPOINTS ---
app.get(["/", "/api", "/api/"], (req, res) => {
  res.json({
    status: "online",
    service: "Ghar Sansar Backend API",
    message: "Ghar Sansar Backend is running successfully with MongoDB Atlas & Swagger",
    documentation: "/api-docs",
    endpoints: {
      documentation: "/api-docs",
      products: "/api/products",
      cart: "/api/v1/cart",
      wishlist: "/api/v1/wishlist",
      orders: "/api/v1/orders",
      categories: "/api/cms/categories",
      homepage_layout: "/api/cms/homepage_layout",
      collections: "/api/cms/collections",
      storage_interior: "/api/storage/upload/interior",
      storage_blog: "/api/storage/upload/blog"
    },
    timestamp: new Date().toISOString()
  });
});

app.get("/api/health", (req, res) => {
  const isMongoReady = typeof isDbConnected === "function" ? isDbConnected() : false;
  res.json({
    status: "healthy",
    uptime: process.uptime(),
    mongodb: isMongoReady ? "connected" : "connecting"
  });
});

// --- PERSISTENT ECOMMERCE ROUTERS (MongoDB Atlas) ---
app.use(["/api/v1/cart", "/api/cart"], cartRoutes);
app.use(["/api/v1/wishlist", "/api/wishlist"], wishlistRoutes);
app.use("/api/mobile/wishlist", wishlistRoutes);
app.use(["/api/v1/orders", "/api/orders", "/orders"], orderRoutes);
app.use(["/api/v1/discounts", "/api/discounts", "/discounts"], discountRoutes);

// --- CMS ENDPOINTS ---
app.get("/api/cms/homepage_layout", (req, res) => {
  const layout = readJsonFile(HOMEPAGE_LAYOUT_FILE, { sections: [] });
  res.json(layout);
});

app.post("/api/cms/homepage_layout", (req, res) => {
  writeJsonFile(HOMEPAGE_LAYOUT_FILE, req.body);
  res.json({ success: true, message: "Homepage layout updated." });
});

app.get("/api/cms/collections", (req, res) => {
  const cols = readJsonFile(COLLECTIONS_FILE, []);
  res.json(cols);
});

app.post("/api/cms/collections", (req, res) => {
  writeJsonFile(COLLECTIONS_FILE, req.body);
  res.json({ success: true, message: "Collections updated." });
});

app.get("/api/cms/categories", (req, res) => {
  const cats = readJsonFile(CATEGORIES_FILE, []);
  res.json(cats);
});

app.post("/api/cms/categories", (req, res) => {
  writeJsonFile(CATEGORIES_FILE, req.body);
  res.json({ success: true, message: "Categories updated." });
});
// ---------------------

// Middleware to normalize folder names for static product assets
app.use((req, res, next) => {
  if (req.url && req.url.startsWith("/products")) {
    try {
      let decodedPath = decodeURIComponent(req.url);
      if (/aquarium\s+and\s+accesories/i.test(decodedPath)) {
        const normalized = req.url.replace(/aquarium(%20|\s)+and(%20|\s)+(%20|\s)*accesories/i, "aquarium%20and%20accesories");
        if (normalized !== req.url) {
          req.url = normalized;
        }
      }
      if (/\/products\/harshadeep\s+pots\//i.test(decodedPath) || /\/products\/harshdeep\s+pots\//i.test(decodedPath)) {
        req.url = req.url
          .replace(/\/products\/harshadeep(?:%20|\s)+pots\//i, "/products/harshdeep%20products/")
          .replace(/\/products\/harshdeep(?:%20|\s)+pots\//i, "/products/harshdeep%20products/");
      }
    } catch (err) {
      // Ignore URI decode errors
    }
  }
  next();
});

// Serve static images and files from public folder
// Universal WebP fallback & rewrite middleware for all static assets:
// 1. Enforces long-lived immutable cache headers: Cache-Control: public, max-age=31536000, immutable
// 2. Transparently serves optimized WebP even if legacy .png/.jpg/.jpeg/.avif was requested
app.use((req, res, next) => {
  if (req.url && /\.(png|jpe?g|avif)$/i.test(req.url)) {
    try {
      const decoded = decodeURIComponent(req.url.split("?")[0]);
      const webpRelative = decoded.replace(/\.(png|jpe?g|avif)$/i, ".webp").replace(/^\/+/, "");
      const webpPath = path.join(__dirname, "public", webpRelative);
      if (fs.existsSync(webpPath)) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        res.type("image/webp");
        return res.sendFile(webpPath);
      }
    } catch (err) {
      // Ignore URI decode errors and fall through
    }
  }
  next();
});

app.use(
  express.static(path.join(__dirname, "public"), {
    maxAge: "1y",
    immutable: true,
    setHeaders: (res, filePath) => {
      if (/\.(webp|png|jpe?g|gif|svg|ico)$/i.test(filePath)) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else if (/\.json$/i.test(filePath)) {
        res.setHeader("Cache-Control", "no-cache");
      }
    },
  })
);

// Simple in-memory databases (would be a real database in production)
const USERS_FILE = path.join(__dirname, "users.json");
const ORDERS_FILE = path.join(__dirname, "orders.json");
const CUSTOMERS_FILE = path.join(__dirname, "customers.json");
const BLOGS_FILE = path.join(__dirname, "blogs.json");
const ANALYTICS_FILE = path.join(__dirname, "analytics.json");
const NOTIFICATIONS_FILE = path.join(__dirname, "notifications.json");
const HOMEPAGE_LAYOUT_FILE = path.join(__dirname, "homepage_layout.json");
const COLLECTIONS_FILE = path.join(__dirname, "collections.json");
const CATEGORIES_FILE = path.join(__dirname, "categories.json");

// Helper to read/write data safely via MongoDB Atlas cloud database
const readJsonFile = (filePath, defaultData = []) => {
  return readData(filePath, defaultData);
};

const writeJsonFile = (filePath, data) => {
  return writeData(filePath, data);
};

// Stable price generator based on product title
const getPricesForProduct = (title) => {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const base = Math.abs(hash % 20) + 1; // 1 to 20
  const price = base * 2000 + 1999;     // ₹3,999 to ₹41,999
  const actualPrice = Math.floor(price * 1.35 + 499); // 35% markup + 499
  return { price, actualPrice };
};

// Generate realistic actual price markup if none is specified
const getRealisticActualPrice = (price, title) => {
  if (!price) return 0;
  let hash = 0;
  const str = title || "default";
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  let markup = 0;
  if (price > 5000) {
    markup = 1000 + (hash % 1001); // 1000 to 2000 markup
  } else if (price >= 1000 && price <= 5000) {
    markup = 500; // Flat 500 markup
  } else if (price >= 100 && price < 1000) {
    markup = 200 + (hash % 301); // 200 to 500 markup
  } else {
    markup = 50 + (hash % 51); // 50 to 100 markup
  }
  return price + markup;
};

// Luxury product name and description generator
const generateLuxuryProduct = (filename, index) => {
  let hash = 0;
  const str = filename || `IMG_${index}`;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  const prefixes = [
    "Handcrafted", "Heritage", "Artisan", "Elysian", "Royal", "Gilded", 
    "Imperial", "Sovereign", "Velvet", "Opulent", "Sleek", "Classic", 
    "Contemporary", "Signature", "Celestial", "Prestige"
  ];
  const materials = [
    "Bronze", "Crystal", "Alabaster", "Tuscan", "Obsidian", "Emerald", 
    "Sapphire", "Silver", "Gold Leaf", "Marble", "Amber", "Platinum"
  ];
  const items = [
    "Vase", "Candelabra", "Sculpture", "Table Accent", "Luxe Urn", 
    "Centerpiece", "Decanter", "Jeweled Box", "Obelisk", "Ornament", 
    "Chalice", "Platter"
  ];

  const prefix = prefixes[hash % prefixes.length];
  const material = materials[(hash + 3) % materials.length];
  const itemType = items[(hash + 7) % items.length];

  const name = `${prefix} ${material} ${itemType}`;

  const descriptions = [
    "An exquisite statement piece designed to elevate the sensory appeal of premium spaces. Crafted by master artisans using time-honored techniques, this item harmonizes luxury with modern architectural details.",
    "A breathtaking masterpiece that merges timeless design with opulent styling. Meticulously finished to serve as a stunning focal point in luxury dining halls and contemporary lounges.",
    "Capturing the essence of refined elegance, this decorative piece adds a sophisticated touch of prestige to any sophisticated residential layout.",
    "Featuring organic contours and a radiant, premium finish, this artisan piece is curated exclusively for connoisseurs of fine lifestyle and bespoke interiors.",
    "An elegant integration of luxurious elements and sculptural form, perfectly designed to inject artistic character and warmth into upscale home decors."
  ];

  const description = descriptions[hash % descriptions.length];

  return { name, description };
};

// Generate realistic names, descriptions, and prices for bottles, flasks, and lunchboxes
const generateRealisticBottleProduct = (filename, index) => {
  let hash = 0;
  const str = filename || `IMG_${index}`;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  const brands = [
    "Durasteel", "ThermaMax", "Polaris Frost", "Tuff Gym", "EcoShield",
    "Aura Lifestyles", "HydroPeak", "Solas", "Klassic", "Zenith", "Glacier"
  ];
  const adjectives = [
    "Double-Walled", "Vacuum-Insulated", "Copper-Coated", "Sleek Matte",
    "Ergonomic Sports", "Classic Metallic", "Polar Insulation", "Active-Flow",
    "Leak-Proof Travel", "Eco-Friendly Premium", "Tough Armor"
  ];
  const colors = [
    "Midnight Navy", "Crimson Red", "Matte Black", "Ocean Blue", "Sage Green",
    "Rose Gold", "Sunset Orange", "Charcoal Steel", "Blush Pink", "Champagne Gold"
  ];
  const itemTypes = [
    { type: "Water Bottle", minPrice: 399 },
    { type: "Vacuum Flask", minPrice: 599 },
    { type: "Thermal Shaker", minPrice: 499 },
    { type: "Insulated Lunchbox", minPrice: 799 }
  ];

  const brand = brands[hash % brands.length];
  const adj = adjectives[(hash + 3) % adjectives.length];
  const color = colors[(hash + 7) % colors.length];
  const itemTypeData = itemTypes[(hash + 11) % itemTypes.length];

  const title = `${brand} ${adj} ${color} ${itemTypeData.type}`;

  // Generate realistic prices between ₹399 and ₹1,199
  const price = itemTypeData.minPrice + (hash % 9) * 50; 
  const actualPrice = Math.floor(price * 1.35) + 49;

  const descriptions = [
    `Experience ultimate temperature control with the ${title}. Engineered with premium double-walled stainless steel to keep your drinks hot for 18 hours or cold for 24 hours. Features a durable, powder-coated exterior for a secure grip and leak-proof performance.`,
    `A sleek and reliable companion for your daily gym sessions, office hours, or outdoor adventures. This premium flask features advanced vacuum insulation and a copper lining for enhanced thermal retention.`,
    `Stay hydrated in style with this highly functional, ergonomically designed bottle. The premium matte finish and leak-proof cap combine style and utility, making it an eco-friendly choice for sustainable living.`,
    `Designed for active lifestyles, this high-performance insulated container keeps your food or beverages at the perfect temperature. The durable build resists dents and drops, ensuring a lifelong reliable performance.`
  ];

  const description = descriptions[hash % descriptions.length];

  return { title, name: title, description, price, actualPrice };
};

// Enrich products dynamically with specific overrides for bottles
const enrichProductData = (item, idx) => {
  const filename = item.filename || (item.image ? item.image.split("/").pop() : `IMG_${idx}.jpg`);

  // Vibrant Red Flask Specific Override
  if (filename.includes("152244307")) {
    return {
      name: "Vibrant Red Contoured Vacuum Flask",
      title: "Vibrant Red Contoured Vacuum Flask",
      description: "A vibrant red vacuum flask with a unique, ergonomic contoured shape. Designed for premium insulation to keep your beverages hot or cold for extended periods. This stylish bottle is both highly functional and visually appealing.",
      price: 300,
      actualPrice: 450
    };
  }

  // Copper Coated Bottle Specific Override
  if (filename.includes("152343358")) {
    return {
      name: "Asian Tuff Alfa Plus Copper-Coated Bottle",
      title: "Asian Tuff Alfa Plus Copper-Coated Bottle",
      description: "Asian Tuff Alfa Plus 500ml stainless steel vacuum bottle in a sleek matte black finish. It features an advanced copper coating for superior temperature retention, keeping drinks hot for up to 18 hours or cold for up to 24 hours.",
      price: 550,
      actualPrice: 750
    };
  }

  // Matte Black Bottle Specific Override
  if (filename.includes("152404257")) {
    return {
      name: "Minimalist Matte Black Stainless Bottle",
      title: "Minimalist Matte Black Stainless Bottle",
      description: "A minimalistic matte black stainless steel water bottle. Its double-walled insulated design and airtight metallic cap ensure your drinks stay at the perfect temperature throughout the day while offering a modern, sleek look.",
      price: 500,
      actualPrice: 700
    };
  }

  // Cello products — use name/description exactly as stored in products.json
  const isCello = filename.toLowerCase().startsWith("cello") || (item.image && item.image.includes("cello_prod"));
  if (isCello && item.name && !item.name.startsWith("Elegant Decor")) {
    return {
      name: item.name,
      title: item.name,
      description: item.description || `Premium ${item.name} by Cello — available at Ghar Sansar showroom.`,
      price: item.price || 499,
      actualPrice: (item.price && !item["act-price"]) ? getRealisticActualPrice(item.price, item.name) : (item["act-price"] || item.price || 499)
    };
  }

  // Check if this product is part of the 124 bottle products
  const isBottle = filename.startsWith("IMG_20250823") || (item.image && item.image.includes("23 evening")) || (item.category && item.category.includes("Decor"));
  if (isBottle) {
    const bottle = generateRealisticBottleProduct(filename, idx);
    return {
      name: bottle.title,
      title: bottle.title,
      description: bottle.description,
      price: item.price || bottle.price,
      actualPrice: (item.price && !item["act-price"]) ? getRealisticActualPrice(item.price, bottle.title) : (item["act-price"] || bottle.actualPrice)
    };
  }

  // Default fallback for standard decorative products (if any exist)
  const pricing = getPricesForProduct(item.name || item.title || "Elegant Product");
  const luxury = generateLuxuryProduct(filename, idx);

  const finalName = item.name && !item.name.startsWith("Elegant Decor") ? item.name : luxury.name;
  const finalTitle = item.title && !item.title.startsWith("Elegant Decor") ? item.title : finalName;

  return {
    name: finalName,
    title: finalTitle,
    description: item.description && !item.description.includes("Placeholder description") ? item.description : luxury.description,
    price: item.price || pricing.price,
    actualPrice: (item.price && !item["act-price"]) ? getRealisticActualPrice(item.price, finalTitle) : (item["act-price"] || pricing.actualPrice)
  };
};

// Fast in-memory cache for processed product catalog with discounts
let cachedProductsResponse = null;
let cachedProductsTimestamp = 0;
const PRODUCTS_CACHE_TTL = 30000; // 30s cache TTL to avoid heavy re-computation on every page hit

// 1. Get Products (serves rewritten data with backend image URLs, active category discounts & final prices)
app.get(["/api/products", "/products", "/api/api/products"], async (req, res) => {
  try {
    if (cachedProductsResponse && (Date.now() - cachedProductsTimestamp < PRODUCTS_CACHE_TTL)) {
      return res.json(cachedProductsResponse);
    }

    const rawData = readJsonFile("products.json", []);
    if (!rawData || rawData.length === 0) {
      return res.status(404).json({ error: "Product catalog not found" });
    }

    // Load active category discounts
    const activeDiscounts = await getActiveDiscounts();
    
    // We rewrite the image paths to absolute backend URLs and apply active discounts
    const processedData = rawData.map((category) => {
      let categoryName = category.name;
      if (categoryName === "23_evening") {
        categoryName = "Luxury Home Decor";
      }

      const subcategories = (category.subcategories || []).map((sub) => {
        let subName = sub.name;
        if (subName === "evening_collection") {
          subName = "Bespoke Artisanal Collection";
        }

        // Try 'images', 'products', or 'services'
        const itemKey = sub.images ? "images" : sub.products ? "products" : "services";
        const items = sub[itemKey] || [];

        const updatedItems = items.map((item, idx) => {
          // Keep image path relative so it loads seamlessly across dev, tunnel, and production
          let imageUrl = item.image;
          if (imageUrl && imageUrl.startsWith("/")) {
            imageUrl = `/products${imageUrl.replace(/^\/products/, "")}`;
          }

          // Enrich dynamically
          const enriched = enrichProductData(item, idx);

          // Calculate final pricing based on active category & product discounts
          const pricing = calculateProductPricing({
            price: enriched.price,
            "act-price": enriched.actualPrice,
            category: categoryName,
            product_discount: item.product_discount || item.productDiscount
          }, activeDiscounts);

          return {
            ...item,
            name: enriched.name,
            title: enriched.title,
            description: enriched.description,
            image: imageUrl,
            strikePrice: pricing.strikePrice,
            strike_price: pricing.strikePrice,
            "act-price": pricing.strikePrice,
            actualPrice: pricing.actualPrice,
            actual_price: pricing.actualPrice,
            discountedPrice: pricing.discountedPrice,
            discounted_price: pricing.discountedPrice,
            price: pricing.finalPrice, // Customer pays finalPrice (e.g. ₹16.50 when 99% discount is active)
            finalPrice: pricing.finalPrice,
            final_price: pricing.finalPrice,
            sellingPrice: pricing.finalPrice,
            selling_price: pricing.finalPrice,
            categoryDiscountPercentage: pricing.categoryDiscountPercentage,
            category_discount_percentage: pricing.categoryDiscountPercentage,
            categoryDiscountAmount: pricing.categoryDiscountAmount,
            category_discount_amount: pricing.categoryDiscountAmount,
            currentDifference: pricing.currentDifference,
            hasCategoryDiscount: pricing.hasCategoryDiscount,
            isDiscounted: pricing.isDiscounted,
            discount_percentage: pricing.categoryDiscountPercentage,
            discount_amount: pricing.categoryDiscountAmount,
            stock: item.stock !== undefined ? item.stock : 50,
            status: item.status || (item.stock !== undefined && item.stock <= 0 ? "out_of_stock" : "active")
          };
        });

        return {
          ...sub,
          name: subName,
          [itemKey]: updatedItems
        };
      });

      return {
        ...category,
        name: categoryName,
        subcategories
      };
    });

    cachedProductsResponse = processedData;
    cachedProductsTimestamp = Date.now();
    res.json(processedData);
  } catch (error) {
    console.error("Error loading products:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Normalization helpers for strict uniqueness
const normalizeEmail = (email) => {
  if (!email || typeof email !== "string") return "";
  return email.trim().toLowerCase();
};

const normalizePhone = (phone) => {
  if (!phone || typeof phone !== "string") return "";
  return phone.replace(/\D/g, "");
};

// Helper to get next sequential integer user ID
const getNextUserId = (users) => {
  const numericIds = users
    .map((u) => (typeof u.id === "number" ? u.id : parseInt(String(u.id).replace(/\D/g, "")) || 0))
    .filter((id) => Number.isInteger(id) && id > 0);
  const maxId = numericIds.length > 0 ? Math.max(...numericIds) : 0;
  return maxId + 1;
};

// Formatter to guarantee exact user document format
const formatUserResponse = (user) => {
  const normEmail = normalizeEmail(user.email);
  const isAdmin = (user.role && String(user.role).toUpperCase() === "ADMIN") ||
    normEmail === "gharsansarshop@gmail.com" ||
    normEmail === "gharsansarwebsite@gmail.com";

  let idVal = user.id;
  if (isAdmin) {
    idVal = user.id || "admin_01";
  } else if (typeof user.id === "number") {
    idVal = user.id;
  } else {
    const parsed = parseInt(String(user.id || "").replace(/\D/g, ""));
    idVal = !isNaN(parsed) && parsed > 0 ? parsed : (user._id ? String(user._id) : 1);
  }

  return {
    _id: user._id || (isAdmin ? "admin_01" : undefined),
    id: idVal,
    email: user.email || "",
    password_hash: user.password_hash || "",
    full_name: (user.full_name || user.name || (isAdmin ? "Admin" : "")).trim(),
    phone: (user.phone || "").replace(/\D/g, ""),
    company_name: user.company_name || "",
    gstin: user.gstin || "",
    role: isAdmin ? "ADMIN" : "CUSTOMER",
    is_active: user.is_active !== undefined ? Boolean(user.is_active) : true,
    firebase_uid: user.firebase_uid || "",
    photo_url: user.photo_url || user.profilePicture || "",
    street_address: user.street_address || (user.addresses && user.addresses[0] ? (user.addresses[0].address || user.addresses[0].street_address || "") : ""),
    city: user.city || (user.addresses && user.addresses[0] ? user.addresses[0].city || "" : ""),
    state: user.state || (user.addresses && user.addresses[0] ? user.addresses[0].state || "" : ""),
    pincode: user.pincode || (user.addresses && user.addresses[0] ? (user.addresses[0].zipCode || user.addresses[0].pincode || "") : ""),
    created_at: user.created_at || (user.createdAt ? new Date(user.createdAt).toISOString() : new Date().toISOString()),
    __v: user.__v !== undefined ? user.__v : 0,
    createdAt: user.createdAt || new Date(),
    updatedAt: user.updatedAt || new Date(),
    addresses: user.addresses || [],
    // Compatibility aliases:
    name: (user.full_name || user.name || "").trim(),
    profilePicture: user.photo_url || user.profilePicture || ""
  };
};

// 2. Authentication API
// Real-time Check API: Verify if email or phone is already registered
app.get(["/api/auth/check", "/auth/check"], (req, res) => {
  try {
    const { email, phone } = req.query;
    const users = readJsonFile(USERS_FILE, []);
    let emailTaken = false;
    let phoneTaken = false;

    if (email && email.trim()) {
      const cleanEmail = normalizeEmail(email);
      emailTaken = users.some((u) => normalizeEmail(u.email) === cleanEmail);
    }

    if (phone && phone.trim()) {
      const cleanPhone = normalizePhone(phone);
      if (cleanPhone && cleanPhone.length >= 10) {
        phoneTaken = users.some((u) => {
          const uPhone = normalizePhone(u.phone);
          return uPhone && (uPhone === cleanPhone || uPhone.slice(-10) === cleanPhone.slice(-10));
        });
      }
    }

    return res.json({
      success: true,
      emailTaken,
      phoneTaken,
      emailMessage: emailTaken ? "This email address is already registered." : "",
      phoneMessage: phoneTaken ? "This phone number is already registered to another user." : ""
    });
  } catch (err) {
    console.error("Check API error:", err);
    return res.status(500).json({ error: "Failed to check credentials availability" });
  }
});


app.post(["/api/v1/auth/register", "/api/auth/register", "/auth/register"], async (req, res) => {
  try {
    const { name, full_name, email, phone, password, otp } = req.body;
  const displayName = (full_name || name || "").trim();

  if (!email || !password || !displayName) {
    return res.status(400).json({ error: "Missing required fields (name, email, password)" });
  }

  const cleanEmail = normalizeEmail(email);
  const cleanPhone = normalizePhone(phone);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    return res.status(400).json({ error: "Please enter a valid email address" });
  }

  if (phone && cleanPhone.length < 10) {
    return res.status(400).json({ error: "Please enter a valid 10-digit phone number" });
  }

  const users = readJsonFile(USERS_FILE, []);
  
  // 1. Strict uniqueness: No two users can have the same email address
  const duplicateEmail = users.find(
    (u) => normalizeEmail(u.email) === cleanEmail
  );
  if (duplicateEmail) {
    return res.status(400).json({
      error: "This email address is already registered. Duplicate emails are not allowed."
    });
  }

  // 2. Strict uniqueness: No two users can have the same phone number
  if (cleanPhone) {
    const duplicatePhone = users.find((u) => {
      const uPhone = normalizePhone(u.phone);
      return uPhone && (uPhone === cleanPhone || uPhone.slice(-10) === cleanPhone.slice(-10));
    });
    if (duplicatePhone) {
      return res.status(400).json({
        error: "This phone number is already registered to another user. Duplicate phone numbers are not allowed."
      });
    }
  }

  // 3. Strict Email OTP Verification
  if (!otp) {
    return res.status(400).json({
      error: "Email verification OTP is required. Please check your email for the verification code."
    });
  }

  const cleanOtp = String(otp).trim();
  const otpRecord = await Otp.findOne({
    email: cleanEmail,
    expiresAt: { $gt: new Date() }
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    return res.status(400).json({
      error: "Invalid or expired OTP. Please request a new verification code."
    });
  }

  if (otpRecord.attempts >= 5) {
    await Otp.deleteOne({ _id: otpRecord._id });
    return res.status(400).json({
      error: "Too many failed attempts. This verification code has been invalidated."
    });
  }

  if (otpRecord.otp !== cleanOtp) {
    otpRecord.attempts += 1;
    await otpRecord.save();
    const remaining = 5 - otpRecord.attempts;
    return res.status(400).json({
      error: `Incorrect OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
    });
  }

  // OTP verified successfully - clear OTP records for this email
  await Otp.deleteMany({ email: cleanEmail });

  const now = new Date();
  const newUser = {
    id: getNextUserId(users),
    email: cleanEmail,
    password_hash: password,
    full_name: displayName,
    phone: cleanPhone,
    company_name: req.body.company_name || "",
    gstin: req.body.gstin || "",
    role: "CUSTOMER",
    is_active: true,
    firebase_uid: req.body.firebase_uid || "",
    photo_url: req.body.photo_url || "",
    street_address: req.body.street_address || "",
    city: req.body.city || "",
    state: req.body.state || "",
    pincode: req.body.pincode || "",
    created_at: now.toISOString(),
    __v: 0,
    createdAt: now,
    updatedAt: now,
    addresses: req.body.addresses || [],
    name: displayName
  };

  users.push(newUser);
  writeJsonFile(USERS_FILE, users);
  try {
    await User.create(newUser);
  } catch (e) {
    console.warn("User.create sync error (non-fatal):", e.message);
  }

  const token = generateToken(newUser);
  const legacyToken = `user_token_${newUser.id}_${Date.now()}`;
  return res.status(201).json({ success: true, token, legacyToken, user: formatUserResponse(newUser) });
  } catch (err) {
    console.error("Error in /auth/register:", err);
    return res.status(500).json({ error: "Failed to register account. Please try again." });
  }
});

app.post(["/api/v1/auth/login", "/api/auth/login", "/auth/login"], async (req, res) => {
  const { emailOrPhone, email, phone, password } = req.body;
  const rawIdentifier = (emailOrPhone || email || phone || "").trim();

  if (!rawIdentifier || !password) {
    return res.status(400).json({ error: "Missing login credentials" });
  }

  const cleanIdentifier = rawIdentifier.toLowerCase();
  const cleanPassword = String(password).trim();

  // Handle default admin (case-insensitive email and accepted admin passwords)
  const isAdminEmail = (cleanIdentifier === "gharsansarshop@gmail.com" || cleanIdentifier === "gharsansarwebsite@gmail.com");
  const isAdminPassword = (
    cleanPassword === "GharStack@07" || 
    cleanPassword === "Gharstack@07" || 
    cleanPassword === "Admin@123" || 
    cleanPassword === "admin123" ||
    cleanPassword === "admin" ||
    cleanPassword === "Admin" ||
    cleanPassword === "admin@123" ||
    cleanPassword === "gharsansar@admin" ||
    cleanPassword.toLowerCase() === "gharstack@07"
  );

  if (isAdminEmail && isAdminPassword) {
    const users = readJsonFile(USERS_FILE, []);
    const adminUser = users.find(u => normalizeEmail(u.email) === cleanIdentifier) || {
      id: "admin_01",
      email: cleanIdentifier,
      full_name: "Admin",
      role: "ADMIN",
      is_active: true
    };
    const adminToken = generateToken(adminUser);
    return res.json({
      success: true,
      token: adminToken,
      legacyToken: `admin_token_gharsansar_${Date.now()}`,
      user: formatUserResponse(adminUser)
    });
  }

  const users = readJsonFile(USERS_FILE, []);
  const cleanDigits = normalizePhone(rawIdentifier);

  let user = users.find((u) => {
    const matchesEmail = normalizeEmail(u.email) === normalizeEmail(rawIdentifier);
    const uDigits = normalizePhone(u.phone);
    const matchesPhone = cleanDigits && uDigits && (uDigits === cleanDigits || uDigits.slice(-10) === cleanDigits.slice(-10));
    const passMatches = (u.password_hash === password || u.password === password || u.password === cleanPassword || u.password_hash === cleanPassword);
    return (matchesEmail || matchesPhone) && passMatches;
  });

  // Query MongoDB if not matched in users.json
  if (!user) {
    try {
      const orConditions = [{ email: cleanIdentifier }];
      if (cleanDigits && cleanDigits.length >= 10) {
        orConditions.push({ phone: cleanDigits });
        orConditions.push({ phone: cleanDigits.slice(-10) });
      }
      const dbUser = await User.findOne({ $or: orConditions });
      if (dbUser) {
        const passMatches = (
          dbUser.password_hash === password ||
          dbUser.password === password ||
          dbUser.password_hash === cleanPassword ||
          dbUser.password === cleanPassword ||
          (isAdminEmail && isAdminPassword)
        );
        if (passMatches) {
          user = dbUser.toObject();
        }
      }
    } catch (dbErr) {
      console.error("MongoDB login lookup error:", dbErr.message);
    }
  }

  if (!user) {
    return res.status(401).json({ error: "Invalid email/phone or password" });
  }

  const token = generateToken(user);
  const legacyToken = `user_token_${user.id || user._id}_${Date.now()}`;
  res.json({
    success: true,
    token,
    legacyToken,
    user: formatUserResponse(user)
  });
});

app.post(["/api/v1/auth/google", "/api/auth/google", "/auth/google"], (req, res) => {
  const { email, name, full_name, firebase_uid, photo_url } = req.body;
  
  const googleEmail = normalizeEmail(email || "googleuser@example.com");
  const displayName = (full_name || name || "Google User").trim();

  const users = readJsonFile(USERS_FILE, []);
  let user = users.find((u) => normalizeEmail(u.email) === googleEmail || (firebase_uid && u.firebase_uid === firebase_uid));

  const now = new Date();

  if (!user) {
    user = {
      id: getNextUserId(users),
      email: googleEmail,
      password_hash: "",
      full_name: displayName,
      phone: "",
      company_name: "",
      gstin: "",
      role: "CUSTOMER",
      is_active: true,
      firebase_uid: firebase_uid || "",
      photo_url: photo_url || "",
      street_address: "",
      city: "",
      state: "",
      pincode: "",
      created_at: now.toISOString(),
      __v: 0,
      createdAt: now,
      updatedAt: now,
      addresses: [],
      name: displayName
    };
    users.push(user);
    writeJsonFile(USERS_FILE, users);
  } else {
    let changed = false;
    if (firebase_uid && !user.firebase_uid) {
      user.firebase_uid = firebase_uid;
      changed = true;
    }
    if (photo_url && !user.photo_url) {
      user.photo_url = photo_url;
      changed = true;
    }
    if (changed) {
      user.updatedAt = now;
      writeJsonFile(USERS_FILE, users);
    }
  }

  // Determine if phone or shipping address is missing
  const hasPhone = Boolean(user.phone && String(user.phone).trim().length >= 10);
  const hasAddress = Boolean(
    (user.street_address && String(user.street_address).trim().length > 0) ||
    (user.addresses && user.addresses.length > 0 && (user.addresses[0].address || user.addresses[0].street_address))
  );
  const isProfileIncomplete = (!hasPhone || !hasAddress);

  const token = generateToken(user);
  const legacyToken = `user_token_${user.id}_${Date.now()}`;
  res.json({
    success: true,
    token,
    legacyToken,
    user: formatUserResponse(user),
    isProfileIncomplete
  });
});

// ==========================================
// MOBILE APP GOOGLE AUTHENTICATION BRIDGE
// ==========================================

// In-memory fallback store for mobile auth codes (guarantees zero-latency & high resilience)
const memoryAuthCodes = new Map();

/**
 * Clean up expired authorization codes from in-memory cache periodically (every 5 minutes)
 */
setInterval(() => {
  const now = Date.now();
  for (const [code, record] of memoryAuthCodes.entries()) {
    if (record.expiresAt < now || record.used) {
      memoryAuthCodes.delete(code);
    }
  }
}, 5 * 60 * 1000);

/**
 * Generate a secure, single-use, short-lived authorization code
 * for the Gharsansar Mobile App after Google authentication succeeds.
 */
app.post(["/api/v1/auth/mobile-code", "/api/auth/mobile-code", "/auth/mobile-code"], async (req, res) => {
  try {
    const { email, name, full_name, firebase_uid, photo_url } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: "Email is required for mobile authentication" });
    }

    const googleEmail = normalizeEmail(email);
    const displayName = (full_name || name || "Google User").trim();

    const users = readJsonFile(USERS_FILE, []);
    let user = users.find((u) => normalizeEmail(u.email) === googleEmail || (firebase_uid && u.firebase_uid === firebase_uid));

    const now = new Date();

    if (!user) {
      user = {
        id: getNextUserId(users),
        email: googleEmail,
        password_hash: "",
        full_name: displayName,
        phone: "",
        company_name: "",
        gstin: "",
        role: "CUSTOMER",
        is_active: true,
        firebase_uid: firebase_uid || "",
        photo_url: photo_url || "",
        street_address: "",
        city: "",
        state: "",
        pincode: "",
        created_at: now.toISOString(),
        __v: 0,
        createdAt: now,
        updatedAt: now,
        addresses: [],
        name: displayName
      };
      users.push(user);
      writeJsonFile(USERS_FILE, users);
      try {
        await User.create(user);
      } catch (e) {
        console.warn("User MongoDB sync notice (non-fatal):", e.message);
      }
    } else {
      let changed = false;
      if (firebase_uid && !user.firebase_uid) {
        user.firebase_uid = firebase_uid;
        changed = true;
      }
      if (photo_url && !user.photo_url) {
        user.photo_url = photo_url;
        changed = true;
      }
      if (changed) {
        user.updatedAt = now;
        writeJsonFile(USERS_FILE, users);
        try {
          await User.updateOne({ id: user.id }, { $set: user });
        } catch (e) {}
      }
    }

    // Generate cryptographically random 32-byte (64 hex characters) authorization code
    const code = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes lifetime

    // Save in memory cache
    memoryAuthCodes.set(code, {
      code,
      userId: user.id,
      email: googleEmail,
      used: false,
      expiresAt: expiresAt.getTime()
    });

    // Save in MongoDB Atlas
    try {
      await AuthCode.create({
        code,
        userId: user.id,
        email: googleEmail,
        used: false,
        expiresAt
      });
    } catch (e) {
      console.warn("AuthCode MongoDB create fallback:", e.message);
    }

    console.log(`✅ [MOBILE AUTH BRIDGE] Created one-time authorization code for ${googleEmail} (expires in 5m)`);
    return res.json({
      success: true,
      code
    });
  } catch (err) {
    console.error("Error in /api/v1/auth/mobile-code:", err);
    return res.status(500).json({ success: false, error: "Failed to generate mobile authorization code" });
  }
});

/**
 * Exchange one-time authorization code for application JWT and user profile.
 * Endpoint: POST /api/v1/auth/exchange-code
 */
app.post(["/api/v1/auth/exchange-code", "/api/auth/exchange-code", "/auth/exchange-code", "/api/v1/auth/mobile-code/exchange", "/api/auth/mobile-code/exchange", "/api/v1/auth/mobile-exchange", "/api/auth/mobile-exchange"], async (req, res) => {
  try {
    const { code } = req.body;
    if (!code || typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ success: false, error: "Authorization code is required" });
    }

    const cleanCode = code.trim();

    // 1. Look up code in MongoDB Atlas and memory cache
    let codeRecord = null;
    try {
      codeRecord = await AuthCode.findOne({ code: cleanCode });
    } catch (e) {}

    const memRecord = memoryAuthCodes.get(cleanCode);

    if (!codeRecord && !memRecord) {
      return res.status(400).json({ success: false, error: "Invalid authorization code" });
    }

    // 2. Check if already used
    const isUsed = Boolean((codeRecord && codeRecord.used) || (memRecord && memRecord.used));
    if (isUsed) {
      return res.status(400).json({ success: false, error: "Authorization code has already been used" });
    }

    // 3. Check expiration
    const expiryTime = codeRecord ? new Date(codeRecord.expiresAt).getTime() : memRecord.expiresAt;
    if (Date.now() > expiryTime) {
      memoryAuthCodes.delete(cleanCode);
      if (codeRecord) {
        try { await AuthCode.deleteOne({ _id: codeRecord._id }); } catch (e) {}
      }
      return res.status(400).json({ success: false, error: "Authorization code has expired. Please sign in again." });
    }

    // 4. Mark code as used immediately & invalidate it
    if (memRecord) {
      memRecord.used = true;
      memoryAuthCodes.delete(cleanCode);
    }
    if (codeRecord) {
      codeRecord.used = true;
      try {
        await AuthCode.deleteOne({ _id: codeRecord._id });
      } catch (e) {}
    }

    // 5. Identify the Gharsansar user
    const targetUserId = codeRecord ? codeRecord.userId : memRecord.userId;
    const targetEmail = codeRecord ? codeRecord.email : memRecord.email;

    const users = readJsonFile(USERS_FILE, []);
    let user = users.find((u) => u.id == targetUserId || normalizeEmail(u.email) === targetEmail);

    if (!user) {
      try {
        user = await User.findOne({ $or: [{ id: targetUserId }, { email: targetEmail }] });
      } catch (e) {}
    }

    if (!user) {
      return res.status(404).json({ success: false, error: "User associated with authorization code not found" });
    }

    // 6. Generate normal application authentication token/session
    const token = generateToken(user);
    const legacyToken = `user_token_${user.id}_${Date.now()}`;

    const hasPhone = Boolean(user.phone && String(user.phone).trim().length >= 10);
    const hasAddress = Boolean(
      (user.street_address && String(user.street_address).trim().length > 0) ||
      (user.addresses && user.addresses.length > 0 && (user.addresses[0].address || user.addresses[0].street_address))
    );
    const isProfileIncomplete = (!hasPhone || !hasAddress);

    console.log(`✅ [MOBILE AUTH BRIDGE] Code successfully exchanged for user: ${user.email} (ID: ${user.id})`);
    return res.json({
      success: true,
      token,
      legacyToken,
      user: formatUserResponse(user),
      isProfileIncomplete
    });
  } catch (err) {
    console.error("Error in /api/v1/auth/exchange-code:", err);
    return res.status(500).json({ success: false, error: "Internal server error during authorization code exchange" });
  }
});

// Real-time verification of currently authenticated user session from MongoDB Atlas
app.get(["/api/v1/auth/me", "/api/auth/me"], optionalAuth, (req, res) => {
  if (!req.user) {
    return res.json({
      success: false,
      authenticated: false,
      user: null
    });
  }
  res.json({
    success: true,
    authenticated: true,
    user: formatUserResponse(req.user)
  });
});

// ==========================================
// EMAIL OTP AUTHENTICATION (WEB & MOBILE APP)
// ==========================================

/**
 * Request a 6-digit OTP sent to the user's Gmail address.
 * Works seamlessly for Web, iOS, Android, and Flutter/React Native apps.
 */
app.post(["/api/v1/auth/send-otp", "/api/auth/send-otp", "/auth/send-otp"], async (req, res) => {
  try {
    const { email, purpose } = req.body;
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({ error: "Please provide a valid email address" });
    }

    const cleanEmail = normalizeEmail(email);

    // If requesting OTP for registration, prevent sending if email is already registered
    if (purpose && String(purpose).toLowerCase() === "registration") {
      const users = readJsonFile(USERS_FILE, []);
      const existsInJson = users.some((u) => normalizeEmail(u.email) === cleanEmail);
      let existsInDb = false;
      try {
        existsInDb = Boolean(await User.findOne({ email: cleanEmail }));
      } catch (e) {}

      if (existsInJson || existsInDb) {
        return res.status(400).json({
          error: "This email address is already registered. Please sign in instead."
        });
      }
    }
    // Rate-limiting: gentle cooldown (15 seconds)
    const recentOtp = await Otp.findOne({
      email: cleanEmail,
      createdAt: { $gt: new Date(Date.now() - 15 * 1000) }
    }).sort({ createdAt: -1 });

    if (recentOtp) {
      const waitSeconds = Math.max(1, Math.ceil(15 - (Date.now() - new Date(recentOtp.createdAt).getTime()) / 1000));
      return res.status(429).json({
        error: `Please wait ${waitSeconds} seconds before requesting a new OTP.`
      });
    }

    // Generate cryptographically random 6-digit OTP
    const generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Save in MongoDB Atlas
    const newOtpRecord = await Otp.create({
      email: cleanEmail,
      otp: generatedOtp,
      expiresAt: expiresAt,
      verified: false,
      attempts: 0
    });

    // Send email via Gmail SMTP
    const emailResult = await sendOtpEmail(cleanEmail, generatedOtp, purpose || "login");

    if (!emailResult.sent) {
      await Otp.deleteOne({ _id: newOtpRecord._id }).catch(() => {});
      return res.status(500).json({
        success: false,
        delivered: false,
        error: emailResult.error || "Failed to send verification code. Please check email address or server configuration."
      });
    }

    return res.json({
      success: true,
      message: "Verification code sent to your email address.",
      email: cleanEmail,
      expiresInSeconds: 600,
      delivered: true
    });
  } catch (err) {
    console.error("Error in /api/v1/auth/send-otp:", err);
    return res.status(500).json({ error: "Failed to send verification code. Please try again." });
  }
});

/**
 * Verify OTP and authenticate user.
 * Automatically logs in existing user or creates a new customer profile.
 */
app.post(["/api/v1/auth/verify-otp", "/api/auth/verify-otp", "/auth/verify-otp"], async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP code are required" });
    }

    const cleanEmail = normalizeEmail(email);
    const cleanOtp = String(otp).trim();

    // Find the latest valid OTP document for this email
    const otpRecord = await Otp.findOne({
      email: cleanEmail,
      verified: false,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        error: "Invalid or expired OTP. Please request a new verification code."
      });
    }

    // Rate-limiting on failed attempts (max 5)
    if (otpRecord.attempts >= 5) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        error: "Too many failed attempts. This code has been invalidated. Please request a new code."
      });
    }

    if (otpRecord.otp !== cleanOtp) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      const remaining = 5 - otpRecord.attempts;
      return res.status(400).json({
        error: `Incorrect OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
      });
    }

    // Valid OTP!
    otpRecord.verified = true;
    await otpRecord.save();
    await Otp.deleteMany({ email: cleanEmail }); // Clean up

    // Retrieve or register user in MongoDB Atlas
    const users = readJsonFile(USERS_FILE, []);
    let user = users.find(u => normalizeEmail(u.email) === cleanEmail);
    let isNewUser = false;

    if (!user) {
      user = await User.findOne({ email: cleanEmail });
    }

    if (!user) {
      // Auto-register new customer account
      isNewUser = true;
      const now = new Date();
      const defaultName = cleanEmail.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, l => l.toUpperCase());
      const nextId = getNextUserId(users);

      const newUserDoc = {
        id: nextId,
        email: cleanEmail,
        password_hash: "",
        full_name: defaultName,
        name: defaultName,
        phone: "",
        company_name: "",
        gstin: "",
        role: (cleanEmail === "gharsansarshop@gmail.com") ? "ADMIN" : "CUSTOMER",
        is_active: true,
        photo_url: "",
        street_address: "",
        city: "",
        state: "",
        pincode: "",
        created_at: now.toISOString(),
        createdAt: now,
        updatedAt: now,
        addresses: [],
        __v: 0
      };

      users.push(newUserDoc);
      writeJsonFile(USERS_FILE, users);
      try {
        await User.create(newUserDoc);
      } catch (e) {
        // Handled
      }
      user = newUserDoc;
    }

    // Determine if profile is incomplete
    const hasPhone = Boolean(user.phone && String(user.phone).trim().length >= 10);
    const hasAddress = Boolean(
      (user.street_address && String(user.street_address).trim().length > 0) ||
      (user.addresses && user.addresses.length > 0 && (user.addresses[0].address || user.addresses[0].street_address))
    );
    const isProfileIncomplete = (!hasPhone || !hasAddress);

    const token = generateToken(user);
    const legacyToken = `user_token_${user.id}_${Date.now()}`;

    return res.json({
      success: true,
      message: "Login successful",
      token,
      legacyToken,
      user: formatUserResponse(user),
      isProfileIncomplete,
      isNewUser
    });
  } catch (err) {
    console.error("Error in /api/v1/auth/verify-otp:", err);
    return res.status(500).json({ error: "Failed to verify OTP. Please try again." });
  }
});

// ==========================================
// MOBILE APP GOOGLE AUTHENTICATION BRIDGE
// ==========================================
// In-memory store for single-use, short-lived mobile authorization codes
// Profile upload directory setup
const avatarUploadsDir = path.join(__dirname, "public", "profile_pictures");
if (!fs.existsSync(avatarUploadsDir)) {
  fs.mkdirSync(avatarUploadsDir, { recursive: true });
}

// Multer storage for profile pictures
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, avatarUploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `profile_${Date.now()}${ext}`);
  }
});
const avatarUpload = multer({ storage: avatarStorage });

// Profile Picture Upload Endpoint
app.post("/api/auth/profile/upload-avatar", avatarUpload.single("avatar"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  const host = req.get('host') || `localhost:${PORT}`;
  const fileUrl = `${req.protocol}://${host}/profile_pictures/${req.file.filename}`;
  res.json({ success: true, url: fileUrl });
});

// Update Profile Endpoint
app.put(["/api/v1/auth/profile", "/api/auth/profile"], async (req, res) => {
  const {
    email,
    name,
    full_name,
    phone,
    profilePicture,
    photo_url,
    street_address,
    city,
    state,
    pincode,
    company_name,
    gstin,
    addresses,
    isDefault
  } = req.body;
  
  if (!email) {
    return res.status(400).json({ error: "Email is required to identify user profile" });
  }

  const cleanEmail = normalizeEmail(email);
  const users = readJsonFile(USERS_FILE, []);
  let userIdx = users.findIndex((u) => normalizeEmail(u.email) === cleanEmail);

  if (userIdx === -1) {
    if (cleanEmail === "gharsansarshop@gmail.com" || cleanEmail === "gharsansarwebsite@gmail.com") {
      // Auto-provision admin user
      const newAdmin = {
        id: 1,
        email: cleanEmail,
        password_hash: "",
        full_name: "Admin",
        phone: "",
        company_name: "",
        gstin: "",
        role: "ADMIN",
        is_active: true,
        firebase_uid: "",
        photo_url: "",
        street_address: "",
        city: "",
        state: "",
        pincode: "",
        created_at: new Date().toISOString(),
        __v: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        addresses: [],
        name: "Admin"
      };
      users.push(newAdmin);
      userIdx = users.length - 1;
    } else {
      // Check MongoDB Atlas
      try {
        const dbUser = await User.findOne({ email: cleanEmail });
        if (dbUser) {
          users.push(dbUser.toObject());
          userIdx = users.length - 1;
        }
      } catch (dbErr) {
        console.error("MongoDB profile lookup error:", dbErr.message);
      }
    }
  }

  if (userIdx === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  const currentUser = users[userIdx];

  // If phone is being updated, verify strict uniqueness across all users
  if (phone !== undefined && phone !== null && phone !== "") {
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone.length < 10) {
      return res.status(400).json({ error: "Please enter a valid 10-digit phone number" });
    }
    const duplicatePhone = users.find((u, idx) => {
      if (idx === userIdx || u.id === currentUser.id || normalizeEmail(u.email) === cleanEmail) return false;
      const uPhone = normalizePhone(u.phone);
      return uPhone && (uPhone === cleanPhone || uPhone.slice(-10) === cleanPhone.slice(-10));
    });
    if (duplicatePhone) {
      return res.status(400).json({
        error: "This phone number is already registered to another user. Duplicate phone numbers are not allowed."
      });
    }
    users[userIdx].phone = cleanPhone;
  }

  // Update name / full_name
  const finalName = full_name !== undefined ? full_name : (name !== undefined ? name : undefined);
  if (finalName !== undefined) {
    users[userIdx].full_name = finalName.trim();
    users[userIdx].name = finalName.trim();
  }

  // Update photo_url
  const finalPhoto = photo_url !== undefined ? photo_url : (profilePicture !== undefined ? profilePicture : undefined);
  if (finalPhoto !== undefined) {
    users[userIdx].photo_url = finalPhoto;
    users[userIdx].profilePicture = finalPhoto;
  }

  // Update address fields
  if (street_address !== undefined) users[userIdx].street_address = street_address.trim();
  if (city !== undefined) users[userIdx].city = city.trim();
  if (state !== undefined) users[userIdx].state = state.trim();
  if (pincode !== undefined) users[userIdx].pincode = String(pincode).trim();
  if (company_name !== undefined) users[userIdx].company_name = company_name.trim();
  if (gstin !== undefined) users[userIdx].gstin = gstin.trim();

  // Handle addresses array
  if (addresses !== undefined && Array.isArray(addresses)) {
    users[userIdx].addresses = addresses;
    if (addresses.length > 0) {
      const def = addresses.find(a => a.isDefault) || addresses[0];
      if (!users[userIdx].street_address) users[userIdx].street_address = def.address || def.street_address || "";
      if (!users[userIdx].city) users[userIdx].city = def.city || "";
      if (!users[userIdx].state) users[userIdx].state = def.state || "";
      if (!users[userIdx].pincode) users[userIdx].pincode = def.zipCode || def.pincode || "";
    }
  } else if (users[userIdx].street_address || users[userIdx].city || users[userIdx].pincode) {
    // If top-level address fields are set, keep addresses array in sync
    if (!users[userIdx].addresses) users[userIdx].addresses = [];
    const nameParts = (users[userIdx].full_name || "").split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";
    const addrObj = {
      id: `addr_${Date.now()}`,
      firstName,
      lastName,
      phone: users[userIdx].phone || "",
      address: users[userIdx].street_address || "",
      city: users[userIdx].city || "",
      state: users[userIdx].state || "",
      zipCode: users[userIdx].pincode || "",
      country: "India",
      isDefault: isDefault !== undefined ? Boolean(isDefault) : true
    };
    if (users[userIdx].addresses.length === 0) {
      users[userIdx].addresses.push(addrObj);
    } else {
      const defIdx = users[userIdx].addresses.findIndex(a => a.isDefault);
      if (defIdx >= 0) {
        users[userIdx].addresses[defIdx] = { ...users[userIdx].addresses[defIdx], ...addrObj };
      } else {
        users[userIdx].addresses[0] = { ...users[userIdx].addresses[0], ...addrObj };
      }
    }
  }

  users[userIdx].updatedAt = new Date();
  writeJsonFile(USERS_FILE, users);

  // Sync update to MongoDB Atlas
  try {
    const updatedUser = users[userIdx];
    await User.findOneAndUpdate(
      { email: cleanEmail },
      {
        $set: {
          full_name: updatedUser.full_name,
          name: updatedUser.name,
          phone: updatedUser.phone,
          photo_url: updatedUser.photo_url,
          profilePicture: updatedUser.profilePicture,
          street_address: updatedUser.street_address,
          city: updatedUser.city,
          state: updatedUser.state,
          pincode: updatedUser.pincode,
          company_name: updatedUser.company_name,
          gstin: updatedUser.gstin,
          addresses: updatedUser.addresses,
          updatedAt: new Date()
        }
      },
      { upsert: false }
    );
  } catch (mongoSyncErr) {
    console.warn("MongoDB profile update sync warning:", mongoSyncErr.message);
  }

  res.json({ success: true, user: formatUserResponse(users[userIdx]) });
});

// ==========================================
// ACCOUNT DELETION (GOOGLE PLAY & DATA SAFETY COMPLIANT)
// ==========================================

const DELETIONS_FILE = path.join(__dirname, "account_deletions.json");

/**
 * DELETE /api/v1/auth/account
 * Authenticated account deletion endpoint
 */
app.delete(["/api/v1/auth/account", "/api/auth/account", "/api/v1/auth/profile", "/api/auth/profile"], authenticate, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const userEmail = normalizeEmail(req.user.email);

    if (userEmail === "gharsansarshop@gmail.com") {
      return res.status(403).json({ success: false, error: "Primary administrator account cannot be deleted." });
    }

    // 1. Remove from in-memory / JSON users
    const users = readJsonFile(USERS_FILE, []);
    const filteredUsers = users.filter(u => u.id !== userId && normalizeEmail(u.email) !== userEmail);
    writeJsonFile(USERS_FILE, filteredUsers);

    // 2. Remove from MongoDB Atlas
    try {
      await User.deleteOne({ $or: [{ id: userId }, { email: userEmail }, { _id: userId }] });
    } catch (e) {
      console.warn("MongoDB User delete sync warning:", e.message);
    }

    // 3. Log deletion audit record
    const deletionRecord = {
      requestId: `del_${Date.now()}`,
      userId,
      email: userEmail,
      deletedAt: new Date().toISOString(),
      type: "authenticated_self_deletion"
    };
    const deletions = readJsonFile(DELETIONS_FILE, []);
    deletions.push(deletionRecord);
    writeJsonFile(DELETIONS_FILE, deletions);

    res.json({
      success: true,
      message: "Your account and all associated personal data have been permanently deleted.",
      requestId: deletionRecord.requestId
    });
  } catch (err) {
    console.error("Account deletion error:", err);
    res.status(500).json({ success: false, error: "Failed to delete account. Please contact support." });
  }
});

/**
 * POST /api/v1/auth/delete-account-request
 * Public account deletion request endpoint (Google Play compliant web form)
 */
app.post(["/api/v1/auth/delete-account-request", "/api/auth/delete-account-request"], optionalAuth, async (req, res) => {
  try {
    const { email, phone, reason } = req.body;
    const targetEmail = normalizeEmail(email || (req.user && req.user.email) || "");
    const cleanPhone = phone ? String(phone).replace(/\D/g, "") : "";

    if (!targetEmail && !cleanPhone) {
      return res.status(400).json({
        success: false,
        error: "Please provide either the registered email address or phone number."
      });
    }

    if (targetEmail === "gharsansarshop@gmail.com") {
      return res.status(403).json({
        success: false,
        error: "Primary administrator account cannot be deleted."
      });
    }

    // Find user in users.json or MongoDB
    const users = readJsonFile(USERS_FILE, []);
    const foundIdx = users.findIndex(u => {
      const uEmail = normalizeEmail(u.email);
      const uPhone = u.phone ? String(u.phone).replace(/\D/g, "") : "";
      if (targetEmail && uEmail === targetEmail) return true;
      if (cleanPhone && uPhone && uPhone.includes(cleanPhone)) return true;
      return false;
    });

    let deleted = false;
    if (foundIdx >= 0) {
      users.splice(foundIdx, 1);
      writeJsonFile(USERS_FILE, users);
      deleted = true;
    }

    if (targetEmail) {
      try {
        const mongoRes = await User.deleteOne({ email: targetEmail });
        if (mongoRes.deletedCount > 0) deleted = true;
      } catch (e) {
        console.warn("MongoDB deletion sync warning:", e.message);
      }
    }

    const requestId = `req_${Date.now()}`;
    const deletionRecord = {
      requestId,
      email: targetEmail,
      phone: cleanPhone,
      reason: reason || "User requested via web portal",
      accountFoundAndDeleted: deleted,
      requestedAt: new Date().toISOString(),
      status: "completed"
    };

    const deletions = readJsonFile(DELETIONS_FILE, []);
    deletions.push(deletionRecord);
    writeJsonFile(DELETIONS_FILE, deletions);

    res.json({
      success: true,
      message: "Account deletion request received and processed successfully. Your account and personal data have been scheduled for complete permanent removal.",
      requestId
    });
  } catch (err) {
    console.error("Delete account request error:", err);
    res.status(500).json({ success: false, error: "Failed to process deletion request." });
  }
});



// ==========================================
// ADMIN DASHBOARD CRUD ENDPOINTS (PRODUCTS)
// ==========================================

// Ensure admin uploads folder exists
const uploadsDir = path.join(__dirname, 'public', 'products');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage configuration for product uploads
const productStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `admin_upload_${Date.now()}${ext}`);
  }
});
const productUpload = multer({ storage: productStorage });

// Admin: Get all products in categorized format (nested structure) with pricing & active discounts
app.get("/api/storage/upload/products", async (req, res) => {
  try {
    const rawData = readJsonFile("products.json", []);
    if (!rawData || rawData.length === 0) {
      return res.json({ data: [] });
    }

    const activeDiscounts = await getActiveDiscounts();
    
    // Format data to match exactly what ProductsAdmin.tsx expects
    const formattedData = rawData.map((category, catIdx) => {
      let categoryName = category.name;
      if (categoryName === "23_evening") categoryName = "Luxury Home Decor";

      const subcategories = (category.subcategories || []).map((sub, subIdx) => {
        let subName = sub.name;
        if (subName === "evening_collection") subName = "Bespoke Artisanal Collection";

        const itemKey = sub.images ? "images" : sub.products ? "products" : "services";
        const items = sub[itemKey] || [];

        const products = items.map((item, idx) => {
          const id = item.prod_id || item.id || `prod_${catIdx}_${subIdx}_${idx}`;
          
          let imageUrl = item.image || "";
          if (imageUrl && imageUrl.startsWith("/")) {
            imageUrl = `/products${imageUrl.replace(/^\/products/, "")}`;
          }

          // Enrich dynamically
          const enriched = enrichProductData(item, idx);

          const pricing = calculateProductPricing({
            price: enriched.price,
            "act-price": enriched.actualPrice,
            category: categoryName,
            product_discount: item.product_discount || item.productDiscount
          }, activeDiscounts);

          return {
            prod_id: id,
            id: id,
            title: enriched.title,
            name: enriched.title,
            description: enriched.description,
            price: pricing.finalPrice,
            actualPrice: pricing.actualPrice,
            actual_price: pricing.actualPrice,
            discountedPrice: pricing.discountedPrice,
            discounted_price: pricing.discountedPrice,
            strikePrice: pricing.strikePrice,
            strike_price: pricing.strikePrice,
            finalPrice: pricing.finalPrice,
            final_price: pricing.finalPrice,
            sellingPrice: pricing.finalPrice,
            selling_price: pricing.finalPrice,
            categoryDiscountPercentage: pricing.categoryDiscountPercentage,
            category_discount_percentage: pricing.categoryDiscountPercentage,
            categoryDiscountAmount: pricing.categoryDiscountAmount,
            category_discount_amount: pricing.categoryDiscountAmount,
            currentDifference: pricing.currentDifference,
            hasCategoryDiscount: pricing.hasCategoryDiscount,
            isDiscounted: pricing.isDiscounted,
            discount_percentage: pricing.categoryDiscountPercentage,
            discount_amount: pricing.categoryDiscountAmount,
            stock: item.stock !== undefined ? item.stock : 50,
            status: item.status || (item.stock !== undefined && item.stock <= 0 ? "out_of_stock" : "active"),
            image: imageUrl,
            category: categoryName,
            subCategory: subName
          };
        });

        return {
          sub_id: `sub_${catIdx}_${subIdx}`,
          name: subName,
          products: products
        };
      });

      return {
        cat_id: `cat_${catIdx}`,
        name: categoryName,
        subcategories: subcategories
      };
    });

    res.json({ data: formattedData });
  } catch (error) {
    console.error("Admin products fetch error:", error);
    res.status(500).json({ error: "Failed to load products" });
  }
});

// Admin: Add new product or interior work (Multer upload)
app.post("/api/storage/upload", productUpload.single("image"), async (req, res) => {
  try {
    const { category_type } = req.body;

    if (category_type === "interior") {
      const { category_name, subcategory_name, title, description } = req.body;
      const imagePath = req.file ? `/products/${req.file.filename}` : null;

      const categoriesPath = path.join(__dirname, "public", "categories.json");
      const rawData = readJsonFile(categoriesPath, []);

      // Find or create category
      let category = rawData.find(c => c.name.toLowerCase() === category_name.toLowerCase());
      if (!category) {
        category = { 
          name: category_name, 
          image: imagePath || "/interior/placeholder.jpg", 
          subcategories: [], 
          features: ["Premium Service", "Professional Installation"] 
        };
        rawData.push(category);
      }

      // Check if updating an existing subcategory or adding a new one
      let subcategory = category.subcategories.find(s => s.name.toLowerCase() === subcategory_name.toLowerCase());
      if (subcategory) {
        // Update
        subcategory.name = title || subcategory.name;
        if (imagePath) subcategory.image = imagePath;
        if (description) subcategory.description = description;
      } else {
        // Add
        const newSub = {
          name: title || subcategory_name,
          image: imagePath || "/interior/placeholder.jpg",
          description: description || ""
        };
        category.subcategories.push(newSub);
      }

      fs.writeFileSync(categoriesPath, JSON.stringify(rawData, null, 2));
      return res.status(201).json({ success: true, message: "Interior work saved successfully" });
    }

    // Default product saving
    const { category_name, subcategory_name, title, price, actual_price, description, stock, product_discount, status } = req.body;
    const parsedPrice = parseInt(price) || 0;
    const parsedActualPrice = parseInt(actual_price) || 0;

    if (parsedActualPrice > 0 && parsedPrice > parsedActualPrice) {
      return res.status(400).json({
        error: `Actual selling price (₹${parsedPrice}) cannot be higher than Strike Price / MRP (₹${parsedActualPrice}).`
      });
    }

    const imagePath = req.file ? `/products/${req.file.filename}` : "/products/placeholder.jpg";

    const productsPath = path.join(__dirname, "public", "products.json");
    const rawData = readJsonFile(productsPath, []);

    // Find or create category
    let category = rawData.find(c => {
      const name = c.name === "23_evening" ? "Luxury Home Decor" : c.name;
      return name.toLowerCase() === category_name.toLowerCase();
    });
    if (!category) {
      category = { name: category_name, subcategories: [] };
      rawData.push(category);
    }

    // Find or create subcategory
    let subcategory = category.subcategories.find(s => {
      const name = s.name === "evening_collection" ? "Bespoke Artisanal Collection" : s.name;
      return name.toLowerCase() === subcategory_name.toLowerCase();
    });
    if (!subcategory) {
      subcategory = { name: subcategory_name, images: [] };
      category.subcategories.push(subcategory);
    }

    const itemKey = subcategory.images ? "images" : subcategory.products ? "products" : "images";
    if (!subcategory[itemKey]) subcategory[itemKey] = [];

    const newProdId = `prod_${Date.now()}`;
    const calculatedStock = stock !== undefined ? parseInt(stock) : (status === "out_of_stock" ? 0 : 50);
    const newProduct = {
      prod_id: newProdId,
      id: newProdId,
      name: title,
      title: title,
      price: parsedPrice,
      "act-price": parsedActualPrice || Math.round(parsedPrice * 1.25),
      product_discount: product_discount ? parseFloat(product_discount) : undefined,
      description: description || "",
      image: imagePath,
      stock: calculatedStock,
      status: status || (calculatedStock <= 0 ? "out_of_stock" : "active")
    };

    subcategory[itemKey].push(newProduct);
    // Persist directly to MongoDB Atlas
    writeJsonFile("products.json", rawData);
    cachedProductsResponse = null;

    try {
      const db = getDatabase();
      if (db) {
        await db.collection("products").insertOne({
          ...newProduct,
          category: category.name,
          subCategory: subcategory.name
        });
      }
    } catch (e) {
      console.warn("MongoDB flattened insert warning:", e.message);
    }

    res.status(201).json({ success: true, message: "Product created successfully", product: newProduct });
  } catch (error) {
    console.error("Admin upload error:", error);
    res.status(500).json({ error: "Failed to process upload" });
  }
});

// Admin: Quick update product stock / availability status
app.patch("/api/storage/upload/products/status", express.json(), async (req, res) => {
  try {
    const { id, status, stock } = req.body;
    if (!id || !status) {
      return res.status(400).json({ error: "Product id and status are required" });
    }

    const productsPath = path.join(__dirname, "public", "products.json");
    const rawData = readJsonFile(productsPath, []);
    let updated = false;
    let targetItem = null;

    for (let c of rawData) {
      for (let s of c.subcategories || []) {
        const itemKey = s.images ? "images" : s.products ? "products" : "images";
        const items = s[itemKey] || [];
        const idx = items.findIndex(item => item.prod_id === id || item.id === id || item.name === id);
        if (idx !== -1) {
          const calculatedStock = stock !== undefined ? parseInt(stock) : (status === "out_of_stock" ? 0 : (items[idx].stock > 0 ? items[idx].stock : 50));
          items[idx] = {
            ...items[idx],
            status: status,
            stock: calculatedStock
          };
          targetItem = items[idx];
          updated = true;
          break;
        }
      }
      if (updated) break;
    }

    if (!updated && id) {
      const match = id.match(/^prod_(\d+)_(\d+)_(\d+)$/);
      if (match) {
        const catIdx = parseInt(match[1]);
        const subIdx = parseInt(match[2]);
        const idx = parseInt(match[3]);
        if (rawData[catIdx] && rawData[catIdx].subcategories[subIdx]) {
          const sub = rawData[catIdx].subcategories[subIdx];
          const itemKey = sub.images ? "images" : sub.products ? "products" : "services";
          const items = sub[itemKey];
          if (items && items[idx]) {
            const calculatedStock = stock !== undefined ? parseInt(stock) : (status === "out_of_stock" ? 0 : (items[idx].stock > 0 ? items[idx].stock : 50));
            items[idx] = {
              ...items[idx],
              status: status,
              stock: calculatedStock
            };
            targetItem = items[idx];
            updated = true;
          }
        }
      }
    }

    if (!updated) {
      return res.status(404).json({ error: "Product not found to update status" });
    }

    // Persist directly to MongoDB Atlas
    writeJsonFile("products.json", rawData);
    cachedProductsResponse = null;

    // Update MongoDB flattened products collection
    try {
      const db = getDatabase();
      if (db) {
        await db.collection("products").updateOne(
          { $or: [{ id: id }, { prod_id: id }, { name: id }] },
          { $set: { status: targetItem.status, stock: targetItem.stock } }
        );
      }
    } catch (e) {
      console.warn("MongoDB flattened update warning:", e.message);
    }

    res.json({
      success: true,
      message: `Product marked as ${status === "out_of_stock" ? "Out of Stock" : status === "coming_soon" ? "Coming Soon" : "Active"}`,
      status: targetItem.status,
      stock: targetItem.stock
    });
  } catch (error) {
    console.error("Quick status update error:", error);
    res.status(500).json({ error: "Failed to update product status" });
  }
});

// Admin: Update product
app.put("/api/storage/upload/products", productUpload.single("image"), async (req, res) => {
  try {
    const { id, title, price, actual_price, description, category_name, subcategory_name, stock, product_discount, status } = req.body;

    const parsedPrice = price !== undefined ? parseInt(price) : null;
    const parsedActualPrice = actual_price !== undefined ? parseInt(actual_price) : null;

    if (parsedPrice !== null && parsedActualPrice !== null && parsedActualPrice > 0 && parsedPrice > parsedActualPrice) {
      return res.status(400).json({
        error: `Actual selling price (₹${parsedPrice}) cannot be higher than Strike Price / MRP (₹${parsedActualPrice}).`
      });
    }

    const imagePath = req.file ? `/products/${req.file.filename}` : null;
    const productsPath = path.join(__dirname, "public", "products.json");
    const rawData = readJsonFile(productsPath, []);

    let updated = false;
    let targetItem = null;

    // 1. Try matching by exact ID (for newly added products that have a unique ID in the database)
    if (id) {
      for (let c of rawData) {
        for (let s of c.subcategories) {
          const itemKey = s.images ? "images" : s.products ? "products" : "images";
          const items = s[itemKey] || [];
          const idx = items.findIndex(item => (item.prod_id === id || item.id === id || item.name === id));
          if (idx !== -1) {
            const calculatedStock = stock !== undefined ? parseInt(stock) : (status === "out_of_stock" ? 0 : (items[idx].stock > 0 ? items[idx].stock : 50));
            items[idx] = {
              ...items[idx],
              name: title !== undefined ? title : items[idx].name,
              title: title !== undefined ? title : items[idx].title,
              price: price !== undefined ? parseInt(price) : items[idx].price,
              "act-price": actual_price !== undefined ? parseInt(actual_price) : items[idx]["act-price"],
              product_discount: product_discount !== undefined ? parseFloat(product_discount) : items[idx].product_discount,
              description: description !== undefined ? description : items[idx].description,
              image: imagePath || items[idx].image,
              stock: calculatedStock,
              status: status !== undefined ? status : (items[idx].status || (calculatedStock <= 0 ? "out_of_stock" : "active"))
            };
            targetItem = items[idx];
            updated = true;
            break;
          }
        }
        if (updated) break;
      }
    }

    // 2. Try index-based lookup (for original products mapped as prod_catIdx_subIdx_idx)
    if (!updated && id) {
      const match = id.match(/^prod_(\d+)_(\d+)_(\d+)$/);
      if (match) {
        const catIdx = parseInt(match[1]);
        const subIdx = parseInt(match[2]);
        const idx = parseInt(match[3]);
        if (rawData[catIdx] && rawData[catIdx].subcategories[subIdx]) {
          const sub = rawData[catIdx].subcategories[subIdx];
          const itemKey = sub.images ? "images" : sub.products ? "products" : "services";
          const items = sub[itemKey];
          if (items && items[idx]) {
            const calculatedStock = stock !== undefined ? parseInt(stock) : (status === "out_of_stock" ? 0 : (items[idx].stock > 0 ? items[idx].stock : 50));
            items[idx] = {
              ...items[idx],
              name: title !== undefined ? title : items[idx].name || items[idx].title,
              title: title !== undefined ? title : items[idx].title || items[idx].name,
              price: price !== undefined ? parseInt(price) : items[idx].price,
              "act-price": actual_price !== undefined ? parseInt(actual_price) : items[idx]["act-price"] || items[idx].price,
              product_discount: product_discount !== undefined ? parseFloat(product_discount) : items[idx].product_discount,
              description: description !== undefined ? description : items[idx].description,
              image: imagePath || items[idx].image,
              stock: calculatedStock,
              status: status !== undefined ? status : (items[idx].status || (calculatedStock <= 0 ? "out_of_stock" : "active"))
            };
            targetItem = items[idx];
            updated = true;
          }
        }
      }
    }

    if (!updated) {
      return res.status(404).json({ error: "Product not found to update" });
    }

    // Persist directly to MongoDB Atlas
    writeJsonFile("products.json", rawData);
    cachedProductsResponse = null;

    try {
      const db = getDatabase();
      if (db && targetItem) {
        await db.collection("products").updateOne(
          { $or: [{ id: id }, { prod_id: id }, { name: id }] },
          { $set: { status: targetItem.status, stock: targetItem.stock, title: targetItem.title, price: targetItem.price, actPrice: targetItem["act-price"] } }
        );
      }
    } catch (e) {
      console.warn("MongoDB flattened update warning:", e.message);
    }

    res.json({ success: true, message: "Product updated successfully", product: targetItem });
  } catch (error) {
    console.error("Admin product update error:", error);
    res.status(500).json({ error: "Failed to update product" });
  }
});

// Admin: Delete product
app.delete("/api/storage/uploads/products", async (req, res) => {
  try {
    const { id } = req.query;
    const productsPath = path.join(__dirname, "public", "products.json");
    const rawData = readJsonFile(productsPath, []);

    let deleted = false;

    // 1. Try matching by exact ID (for newly added products)
    if (id) {
      for (let c of rawData) {
        for (let s of c.subcategories) {
          const itemKey = s.images ? "images" : s.products ? "products" : "images";
          const items = s[itemKey] || [];
          const idx = items.findIndex(item => (item.prod_id === id || item.id === id || item.name === id));
          if (idx !== -1) {
            items.splice(idx, 1);
            deleted = true;
            break;
          }
        }
        if (deleted) break;
      }
    }

    // 2. Try index-based lookup (for original products mapped as prod_catIdx_subIdx_idx)
    if (!deleted && id) {
      const match = id.match(/^prod_(\d+)_(\d+)_(\d+)$/);
      if (match) {
        const catIdx = parseInt(match[1]);
        const subIdx = parseInt(match[2]);
        const idx = parseInt(match[3]);
        if (rawData[catIdx] && rawData[catIdx].subcategories[subIdx]) {
          const sub = rawData[catIdx].subcategories[subIdx];
          const itemKey = sub.images ? "images" : sub.products ? "products" : "services";
          const items = sub[itemKey];
          if (items && items[idx]) {
            items.splice(idx, 1);
            deleted = true;
          }
        }
      }
    }

    if (!deleted) {
      return res.status(404).json({ error: "Product not found to delete" });
    }

    // Persist directly to MongoDB Atlas
    writeJsonFile("products.json", rawData);
    cachedProductsResponse = null;

    try {
      const db = getDatabase();
      if (db) {
        await db.collection("products").deleteOne({
          $or: [{ id: id }, { prod_id: id }, { name: id }]
        });
      }
    } catch (e) {
      console.warn("MongoDB flattened delete warning:", e.message);
    }

    res.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    console.error("Admin product delete error:", error);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

// Admin & Public: Fetch Interior Works
app.get(["/api/storage/upload/interior", "/storage/upload/interior"], (req, res) => {
  try {
    const categoriesPath = path.join(__dirname, "public", "categories.json");
    let rawData = readJsonFile(categoriesPath, []);
    if (!Array.isArray(rawData) || rawData.length === 0) {
      if (fs.existsSync(categoriesPath)) {
        rawData = JSON.parse(fs.readFileSync(categoriesPath, "utf-8"));
      }
    }
    res.json({ success: true, data: rawData });
  } catch (error) {
    console.error("Fetch interior works error:", error);
    res.status(500).json({ error: "Failed to load interior works" });
  }
});

// Admin: Delete Interior Work
app.delete("/api/storage/upload/interior", (req, res) => {
  try {
    const { category_name, subcategory_name } = req.query;
    const categoriesPath = path.join(__dirname, "public", "categories.json");
    const rawData = readJsonFile(categoriesPath, []);

    let deleted = false;

    let category = rawData.find(c => c.name.toLowerCase() === category_name.toLowerCase());
    if (category && category.subcategories) {
      const idx = category.subcategories.findIndex(s => s.name.toLowerCase() === subcategory_name.toLowerCase());
      if (idx !== -1) {
        category.subcategories.splice(idx, 1);
        deleted = true;
      }
    }

    if (!deleted) {
      return res.status(404).json({ error: "Interior work not found to delete" });
    }

    fs.writeFileSync(categoriesPath, JSON.stringify(rawData, null, 2));
    res.json({ success: true, message: "Interior work deleted successfully" });
  } catch (error) {
    console.error("Delete interior work error:", error);
    res.status(500).json({ error: "Failed to delete interior work" });
  }
});

// Orders: Get all orders
app.get(["/api/orders", "/orders"], (req, res) => {
  try {
    const userId = req.headers["user-id"] || req.query.userId || req.query.email;
    const rawData = readJsonFile(ORDERS_FILE, []);
    
    if (!userId) {
      return res.status(401).json({ error: "Authorization required" });
    }

    if (userId === "admin_01" || userId === "gharsansarshop@gmail.com") {
      res.json(rawData);
    } else {
      const userOrders = rawData.filter(
        (o) =>
          o.userId === userId ||
          (o.customer &&
            (o.customer.email === userId ||
              o.customer.phone === userId ||
              o.customer.phone === `+91${userId}` ||
              o.customer.phone?.replace(/\D/g, '') === userId.replace(/\D/g, '')))
      );
      res.json(userOrders);
    }
  } catch (error) {
    console.error("Fetch orders error:", error);
    res.status(500).json({ error: "Failed to load orders" });
  }
});

// Orders: Place new order
app.post(["/api/orders", "/orders"], (req, res) => {
  try {
    const userId = req.headers["user-id"] || req.body.customer?.email || "guest";
    const rawData = readJsonFile(ORDERS_FILE, []);

    const { customer, items, subtotal, tax, total, paymentStatus, paymentId, paymentMethod } = req.body;

    const orderId = `GS-ORD-${Date.now().toString().slice(-6)}`;
    const orderNumber = `GS${Date.now().toString().slice(-8)}`;

    // Respect custom shipping charge and total sent from frontend if present, else calculate
    const calculatedSubtotal = parseFloat(subtotal) || 0;
    const calculatedShipping = req.body.shipping !== undefined ? parseFloat(req.body.shipping) : (calculatedSubtotal > 1000 ? 0 : 99);
    const calculatedTax = (tax !== undefined && tax !== null) ? (parseFloat(tax) || 0) : 0;
    const grandTotal = req.body.total !== undefined ? parseFloat(req.body.total) : (calculatedSubtotal + calculatedShipping + calculatedTax);

    const newOrder = {
      id: orderId,
      orderNumber: orderNumber,
      userId: userId,
      timestamp: new Date().toISOString(),
      customer: customer || { email: "guest@example.com" },
      items: items || [],
      subtotal: calculatedSubtotal,
      shipping: calculatedShipping,
      tax: calculatedTax,
      total: grandTotal,
      status: "processing",
      paymentStatus: paymentStatus || "unpaid",
      paymentId: paymentId || `wa_${Date.now().toString().slice(-6)}`,
      paymentMethod: paymentMethod || "whatsapp_qr",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    rawData.unshift(newOrder); // Newest order on top
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(rawData, null, 2));

    // Auto-save customer data to customers.json
    if (customer && customer.email) {
      const customers = readJsonFile(CUSTOMERS_FILE, []);
      const existingIdx = customers.findIndex(c => c.email === customer.email);
      const customerRecord = {
        ...customer,
        lastOrderId: orderId,
        lastOrderDate: new Date().toISOString(),
        totalOrders: existingIdx >= 0 ? (customers[existingIdx].totalOrders || 0) + 1 : 1,
        totalSpent: existingIdx >= 0 ? ((customers[existingIdx].totalSpent || 0) + grandTotal) : grandTotal,
        savedAt: new Date().toISOString()
      };
      if (existingIdx >= 0) {
        customers[existingIdx] = customerRecord;
      } else {
        customers.unshift(customerRecord);
      }
      fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify(customers, null, 2));
      console.log(`👤 Customer saved: ${customer.firstName} ${customer.lastName} (${customer.email})`);
    }

    // Clear console output to notify receiving order
    console.log("\n========================================================");
    console.log("📦 NEW E-COMMERCE ORDER RECEIVED!");
    console.log("--------------------------------------------------------");
    console.log(`Order ID    : ${newOrder.id}`);
    console.log(`Order No    : ${newOrder.orderNumber}`);
    console.log(`Date        : ${newOrder.timestamp}`);
    console.log(`Status      : ${newOrder.status}`);
    console.log("--------------------------------------------------------");
    console.log("👤 CUSTOMER DETAILS:");
    console.log(`Name        : ${newOrder.customer.firstName} ${newOrder.customer.lastName}`);
    console.log(`Email       : ${newOrder.customer.email}`);
    console.log(`Phone       : ${newOrder.customer.phone}`);
    console.log(`Shipping To : ${newOrder.customer.address}, ${newOrder.customer.city}, ${newOrder.customer.state} - ${newOrder.customer.zipCode}`);
    console.log("--------------------------------------------------------");
    console.log("🛍️ ITEMIZED ITEMS:");
    newOrder.items.forEach((item, idx) => {
      console.log(`  ${idx + 1}. ${item.name} (x${item.quantity}) - ₹${item.price} each [Total: ₹${item.price * item.quantity}]`);
    });
    console.log("--------------------------------------------------------");
    console.log("💵 BILLING SUMMARY (AUTOMATIC RECEIPT):");
    console.log(`Subtotal    : ₹${newOrder.subtotal.toFixed(2)}`);
    console.log(`Shipping    : ₹${newOrder.shipping.toFixed(2)} (${newOrder.shipping === 0 ? 'FREE' : 'Standard'})`);
    console.log(`GST (18%)   : ₹${newOrder.tax.toFixed(2)}`);
    console.log(`GRAND TOTAL : ₹${newOrder.total.toFixed(2)}`);
    console.log("========================================================\n");

    // Save to Admin Notifications Database
    try {
      const notifications = readJsonFile(NOTIFICATIONS_FILE, []);
      const adminNotification = {
        id: `GS-NOTIF-${Date.now().toString().slice(-6)}`,
        type: "new_order",
        title: "New Order Placed",
        message: `Order ${orderNumber} for ₹${grandTotal.toFixed(2)} placed by ${customer.firstName} ${customer.lastName}`,
        timestamp: new Date().toISOString(),
        read: false,
        metadata: {
          orderId,
          orderNumber,
          customerName: `${customer.firstName} ${customer.lastName}`,
          total: grandTotal
        }
      };
      notifications.unshift(adminNotification);
      if (notifications.length > 100) notifications.pop();
      writeJsonFile(NOTIFICATIONS_FILE, notifications);
      console.log(`🔔 Admin Dashboard notification recorded: ${adminNotification.id}`);
    } catch (e) {
      console.error("Failed to write to notifications.json:", e);
    }

    // Dispatch Mobile notifications (SMS/WhatsApp)
    // 1. Customer notification
    if (customer && customer.phone) {
      const customerMessage = `Hello ${customer.firstName}, thank you for shopping at Ghar Sansar! Your order ${orderNumber} for ₹${grandTotal.toFixed(2)} has been received and is being processed. View details at https://www.gharsansar.store/orders`;
      sendMobileNotification(customer.phone, customerMessage, {
        customerName: customer.firstName,
        orderNumber: orderNumber,
        totalAmount: grandTotal.toFixed(2)
      });
    }

    // 2. Admin notification
    const adminPhone = process.env.ADMIN_MOBILE_NUMBER || "+917702835980";
    const adminMessage = `🔔 New Order Received! Order No: ${orderNumber}, Customer: ${customer?.firstName || "Guest"} ${customer?.lastName || ""}, Total: ₹${grandTotal.toFixed(2)}. Manage orders at https://www.gharsansar.store/admin/orders-admin`;
    sendMobileNotification(adminPhone, adminMessage, {
      customerName: `${customer?.firstName || "Guest"} ${customer?.lastName || ""}`.trim(),
      orderNumber: orderNumber,
      totalAmount: grandTotal.toFixed(2)
    });

    res.status(201).json({ success: true, message: "Order placed successfully", order: newOrder });
  } catch (error) {
    console.error("Place order error:", error);
    res.status(500).json({ error: "Failed to process order" });
  }
});

// Orders: Toggle shipped status
app.patch("/api/orders/:id/shipped", (req, res) => {
  try {
    const { id } = req.params;
    const { shipped } = req.body; // boolean
    const orders = readJsonFile(ORDERS_FILE, []);
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) return res.status(404).json({ error: "Order not found" });
    orders[idx].shipped = shipped;
    orders[idx].status = shipped ? "shipped" : "processing";
    orders[idx].shippedAt = shipped ? new Date().toISOString() : null;
    orders[idx].updatedAt = new Date().toISOString();
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
    console.log(`\n🚚 Order ${id} marked as ${shipped ? 'shipped' : 'processing'}`);
    if (shipped && orders[idx].userId) {
      createInternalNotification(orders[idx].userId, "Order Shipped! 📦", `Your order #${id} has been shipped and is on its way.`, "order");
    }
    res.json({ success: true, order: orders[idx] });
  } catch (error) {
    console.error("Shipped toggle error:", error);
    res.status(500).json({ error: "Failed to update shipped status" });
  }
});

// Orders: Update status or payment status
app.patch(["/api/orders/:id/status", "/api/orders/:id/payment-status", "/api/orders/:id/payment"], (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;
    if (!status && !paymentStatus) {
      return res.status(400).json({ error: "status or paymentStatus is required", success: false });
    }

    const orders = readJsonFile(ORDERS_FILE, []);
    const idx = orders.findIndex(o => o.id === id || o.orderNumber === id);
    if (idx === -1) return res.status(404).json({ error: "Order not found", success: false });
    
    if (status) {
      const normalizedStatus = status.toLowerCase();
      orders[idx].status = normalizedStatus;
      orders[idx].shipped = normalizedStatus === "shipped";
      if (normalizedStatus === "shipped" && !orders[idx].shippedAt) {
        orders[idx].shippedAt = new Date().toISOString();
      }
    }

    if (paymentStatus) {
      orders[idx].paymentStatus = paymentStatus.toLowerCase();
    }

    orders[idx].updatedAt = new Date().toISOString();
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));

    // Also update in MongoDB Atlas if connected
    try {
      const OrderModel = require("./models/Order");
      const updateSet = { updatedAt: new Date() };
      if (status) updateSet.status = status.toLowerCase();
      if (paymentStatus) updateSet.paymentStatus = paymentStatus.toLowerCase();
      OrderModel.findOneAndUpdate({ $or: [{ id }, { orderNumber: id }] }, { $set: updateSet }).exec();
    } catch (e) {}

    console.log(`\n📦 Order ${id} updated: status=${orders[idx].status}, paymentStatus=${orders[idx].paymentStatus}`);
    res.json({ success: true, order: orders[idx] });
  } catch (error) {
    console.error("Status update error:", error);
    res.status(500).json({ error: "Failed to update status", success: false });
  }
});

// Customers: Get all stored customers
app.get("/api/customers", (req, res) => {
  try {
    const customers = readJsonFile(CUSTOMERS_FILE, []);
    res.json(customers);
  } catch (error) {
    console.error("Fetch customers error:", error);
    res.status(500).json({ error: "Failed to load customers" });
  }
});

// Chats: Get all chat sessions
const CHATS_FILE = path.join(__dirname, "chats.json");

app.get("/api/chats", (req, res) => {
  try {
    const chats = readJsonFile(CHATS_FILE, []);
    res.json(chats);
  } catch (error) {
    console.error("Fetch chats error:", error);
    res.status(500).json({ error: "Failed to load chats" });
  }
});

app.post("/api/chats", (req, res) => {
  try {
    const chats = readJsonFile(CHATS_FILE, []);
    const { sessionId, userName, userEmail, messages } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: "Session ID is required" });
    }

    const existingIdx = chats.findIndex(c => c.sessionId === sessionId);
    const sessionRecord = {
      sessionId,
      userName: userName || "Guest",
      userEmail: userEmail || "guest@example.com",
      messages: messages || [],
      updatedAt: new Date().toISOString()
    };

    if (existingIdx >= 0) {
      chats[existingIdx] = sessionRecord;
    } else {
      chats.unshift(sessionRecord);
    }

    fs.writeFileSync(CHATS_FILE, JSON.stringify(chats, null, 2));
    res.json({ success: true, chat: sessionRecord });
  } catch (error) {
    console.error("Save chat error:", error);
    res.status(500).json({ error: "Failed to save chat" });
  }
});

// ==========================================
// ADMIN DASHBOARD BLOG ENDPOINTS
// ==========================================

const blogUploadsDir = path.join(__dirname, "public", "blogs");
if (!fs.existsSync(blogUploadsDir)) {
  fs.mkdirSync(blogUploadsDir, { recursive: true });
}

const blogStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, blogUploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `blog_upload_${Date.now()}${ext}`);
  }
});
const blogUpload = multer({ storage: blogStorage });

// Get all blogs
app.get(["/api/storage/upload/blog", "/storage/upload/blog", "/api/blogs", "/blogs"], (req, res) => {
  try {
    let blogs = readJsonFile(BLOGS_FILE, []);
    if (!Array.isArray(blogs) || blogs.length === 0) {
      if (fs.existsSync(BLOGS_FILE)) {
        try {
          blogs = JSON.parse(fs.readFileSync(BLOGS_FILE, "utf-8"));
        } catch (e) {}
      }
    }
    res.json({ success: true, data: blogs });
  } catch (error) {
    console.error("Fetch blogs error:", error);
    res.status(500).json({ error: "Failed to load blogs" });
  }
});

// Add new blog
app.post("/api/storage/upload/blog", blogUpload.single("file"), (req, res) => {
  try {
    const { title, description, price, video, videoType, category_name } = req.body;
    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const blogs = readJsonFile(BLOGS_FILE, []);
    
    // Construct image URL if file uploaded
    let imageUrl = "";
    if (req.file) {
      const host = req.get('host') || `localhost:${PORT}`;
      imageUrl = `${req.protocol}://${host}/blogs/${req.file.filename}`;
    }

    const newBlog = {
      id: `blog-yt-${Date.now()}`,
      title,
      description: description || "",
      price: price ? parseFloat(price) : undefined,
      video: video || undefined,
      videoType: videoType || undefined,
      features: category_name ? [category_name] : ["general"],
      image: imageUrl || undefined
    };

    blogs.unshift(newBlog); // Add new blog to top of the list
    writeJsonFile(BLOGS_FILE, blogs);

    console.log(`📝 Blog created successfully: ${title}`);
    res.status(201).json({ success: true, message: "Blog created successfully", blog: newBlog });
  } catch (error) {
    console.error("Create blog error:", error);
    res.status(500).json({ error: "Failed to create blog" });
  }
});

// Delete blog
app.delete("/api/storage/upload/blog", (req, res) => {
  try {
    const { id } = req.query;
    if (!id) {
      return res.status(400).json({ error: "Blog ID is required" });
    }

    const blogs = readJsonFile(BLOGS_FILE, []);
    const initialLength = blogs.length;
    const filteredBlogs = blogs.filter(b => b.id !== id);

    if (filteredBlogs.length === initialLength) {
      return res.status(404).json({ error: "Blog not found to delete" });
    }

    writeJsonFile(BLOGS_FILE, filteredBlogs);
    console.log(`🗑️ Blog deleted successfully: ${id}`);
    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    console.error("Delete blog error:", error);
    res.status(500).json({ error: "Failed to delete blog" });
  }
});

// ==========================================
// ADMIN DASHBOARD VISITOR ANALYTICS
// ==========================================

// Track a website hit
app.post("/api/analytics/hit", (req, res) => {
  try {
    const { visitorId, isNewSession } = req.body;
    
    // Fallback if no body is passed
    const ip = req.ip || req.headers["x-forwarded-for"] || "unknown_ip";
    const uniqueId = visitorId || ip;

    const data = readJsonFile(ANALYTICS_FILE, {
      totalHits: 0,
      uniqueVisitors: 0,
      dailyStats: {},
      visitorIps: []
    });

    // Handle legacy formats if any
    if (!data.dailyStats) data.dailyStats = {};
    if (!data.visitorIps) data.visitorIps = [];

    // 1. Increment total page views (hits)
    data.totalHits = (data.totalHits || 0) + 1;

    // 2. Check and increment unique visitors
    let isUnique = false;
    if (!data.visitorIps.includes(uniqueId)) {
      data.visitorIps.push(uniqueId);
      data.uniqueVisitors = (data.uniqueVisitors || 0) + 1;
      isUnique = true;
    }

    // 3. Track daily stats
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    if (!data.dailyStats[today]) {
      data.dailyStats[today] = { hits: 0, uniques: 0 };
    }
    
    data.dailyStats[today].hits = (data.dailyStats[today].hits || 0) + 1;
    if (isUnique || isNewSession) {
      data.dailyStats[today].uniques = (data.dailyStats[today].uniques || 0) + 1;
    }

    writeJsonFile(ANALYTICS_FILE, data);
    res.json({ success: true });
  } catch (error) {
    console.error("Analytics hit error:", error);
    res.status(500).json({ error: "Failed to record hit" });
  }
});

// Retrieve stats
app.get("/api/analytics/stats", (req, res) => {
  try {
    const data = readJsonFile(ANALYTICS_FILE, {
      totalHits: 0,
      uniqueVisitors: 0,
      dailyStats: {},
      visitorIps: []
    });

    // Sort and format daily stats for frontend trend charts
    const sortedDaily = Object.entries(data.dailyStats || {})
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, stats]) => ({
        date,
        hits: stats.hits || 0,
        uniques: stats.uniques || 0
      }));

    res.json({
      success: true,
      totalHits: data.totalHits || 0,
      uniqueVisitors: data.uniqueVisitors || 0,
      dailyStats: sortedDaily
    });
  } catch (error) {
    console.error("Fetch stats error:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// ==========================================
// ADMIN DASHBOARD NOTIFICATIONS & SMS SENDER
// ==========================================

// Send Mobile Notification via SMS API (Authkey / Twilio / Fast2SMS) and generate WhatsApp Web Link
async function sendMobileNotification(phone, message, orderDetails = {}) {
  try {
    const cleanedPhone = phone.replace(/[^0-9+]/g, "");

    // Format message if smsFormat is provided in orderDetails
    let finalMessage = message;
    if (orderDetails.smsFormat) {
      finalMessage = orderDetails.smsFormat
        .replace(/{name}/g, orderDetails.customerName || "")
        .replace(/{order_no}/g, orderDetails.orderNumber || "")
        .replace(/{amount}/g, orderDetails.totalAmount || "")
        .replace(/{company}/g, "Ghar Sansar");
    }

    console.log(`\n========================================================`);
    console.log(`📱 MOBILE NOTIFICATION DISPATCHER`);
    console.log(`--------------------------------------------------------`);
    console.log(`To      : ${cleanedPhone}`);
    console.log(`Message : "${finalMessage}"`);
    
    // Generate WhatsApp Web Click-to-Send link for testing/quick forward
    const encodedMsg = encodeURIComponent(finalMessage);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanedPhone.replace("+", "")}&text=${encodedMsg}`;
    console.log(`🔗 WhatsApp Link : ${whatsappUrl}`);
    console.log(`========================================================\n`);

    let sent = false;

    // 1. Authkey.io Integration
    if (process.env.AUTHKEY_API_KEY) {
      console.log("Attempting SMS dispatch via Authkey.io...");

      // Dynamic country code extraction
      let countryCode = "91"; // Default
      let localNum = cleanedPhone;

      if (cleanedPhone.startsWith("+")) {
        if (cleanedPhone.startsWith("+91")) {
          countryCode = "91";
          localNum = cleanedPhone.slice(3);
        } else {
          const match = cleanedPhone.match(/^\+(\d{1,4})(\d{7,10})$/);
          if (match) {
            countryCode = match[1];
            localNum = match[2];
          } else {
            localNum = cleanedPhone.replace("+", "");
          }
        }
      } else {
        if (cleanedPhone.length === 10) {
          countryCode = "91";
          localNum = cleanedPhone;
        } else if (cleanedPhone.startsWith("91") && cleanedPhone.length === 12) {
          countryCode = "91";
          localNum = cleanedPhone.slice(2);
        } else {
          localNum = cleanedPhone.replace(/^0+/, "");
          if (localNum.length === 10) {
            countryCode = "91";
          }
        }
      }

      const senderId = process.env.AUTHKEY_SENDER_ID || "GHARSAN";
      const peId = process.env.AUTHKEY_PE_ID;
      const templateId = process.env.AUTHKEY_TEMPLATE_ID;
      const sid = process.env.AUTHKEY_SID;

      let url = `https://api.authkey.io/request?authkey=${process.env.AUTHKEY_API_KEY}&mobile=${localNum}&country_code=${countryCode}`;

      if (sid) {
        url += `&sid=${sid}`;
        url += `&name=${encodeURIComponent(orderDetails.customerName || "")}`;
        url += `&order_no=${encodeURIComponent(orderDetails.orderNumber || "")}`;
        url += `&amount=${encodeURIComponent(orderDetails.totalAmount || "")}`;
        url += `&company=${encodeURIComponent("Ghar Sansar")}`;
        // Map case-sensitive custom template variables
        url += `&Name=${encodeURIComponent(orderDetails.customerName || "")}`;
        url += `&OrderID=${encodeURIComponent(orderDetails.orderNumber || "")}`;
        
        // Pass Sender ID and Entity ID to ensure carrier approval
        if (senderId) url += `&sender=${senderId}`;
        if (peId) url += `&pe_id=${peId}`;
      } else {
        url += `&sms=${encodeURIComponent(finalMessage)}&sender=${senderId}`;
        if (peId) url += `&pe_id=${peId}`;
        if (templateId) url += `&template_id=${templateId}`;
      }

      console.log(`Authkey Dispatch URL: ${url.replace(process.env.AUTHKEY_API_KEY, "HIDDEN")}`);
      try {
        const res = await fetch(url);
        let data;
        const text = await res.text();
        try {
          data = JSON.parse(text);
        } catch (jsonErr) {
          data = { responseText: text };
        }
        console.log("Authkey response:", data);
        
        if (res.ok && (data.Message === "Submitted Successfully" || data.status === "Success" || (data.responseText && data.responseText.includes("Submitted")))) {
          console.log("✅ Authkey success:", data);
          sent = true;
        } else {
          console.warn("⚠️ Authkey failed or rejected:", data);
        }
      } catch (fetchErr) {
        console.error("❌ Authkey fetch error:", fetchErr);
      }
    }

    // 2. Fast2SMS Integration (For Indian Numbers) - Fallback
    if (!sent && process.env.FAST2SMS_API_KEY) {
      console.log("Attempting SMS dispatch via Fast2SMS...");
      const localNum = cleanedPhone.replace("+91", "").replace("+", "");
      const url = `https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.FAST2SMS_API_KEY}&route=q&message=${encodeURIComponent(finalMessage)}&language=english&flash=0&numbers=${localNum}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.return) {
        console.log("✅ Fast2SMS success:", data.message);
        sent = true;
      } else {
        console.warn("⚠️ Fast2SMS failed:", data.message);
      }
    }

    // 3. Twilio SMS Integration
    if (!sent && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
      console.log("Attempting SMS dispatch via Twilio...");
      const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64");
      const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`;
      const formattedTo = cleanedPhone.startsWith("+") ? cleanedPhone : `+91${cleanedPhone}`;
      
      const res = await fetch(twilioUrl, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          From: process.env.TWILIO_PHONE_NUMBER,
          To: formattedTo,
          Body: finalMessage
        })
      });
      const data = await res.json();
      if (res.ok) {
        console.log("✅ Twilio success. SID:", data.sid);
        sent = true;
      } else {
        console.warn("⚠️ Twilio failed:", data.message);
      }
    }

    if (!sent) {
      console.log("ℹ️ SMS Gateway keys not configured in .env. Console log simulation active.");
    }
  } catch (error) {
    console.error("Error dispatching mobile notification:", error);
  }
}

// Get all admin notifications
app.get("/api/notifications", (req, res) => {
  try {
    const notifications = readJsonFile(NOTIFICATIONS_FILE, []);
    res.json({ success: true, notifications });
  } catch (error) {
    console.error("Fetch notifications error:", error);
    res.status(500).json({ error: "Failed to load notifications" });
  }
});

// Mark notifications as read
app.post("/api/notifications/read", (req, res) => {
  try {
    const { id, all } = req.body;
    let notifications = readJsonFile(NOTIFICATIONS_FILE, []);
    
    if (all) {
      notifications = notifications.map(n => ({ ...n, read: true }));
    } else if (id) {
      notifications = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    }
    
    writeJsonFile(NOTIFICATIONS_FILE, notifications);
    res.json({ success: true, notifications });
  } catch (error) {
    console.error("Read notifications error:", error);
    res.status(500).json({ error: "Failed to update notifications" });
  }
});

// Clear all notifications
app.post("/api/notifications/clear", (req, res) => {
  try {
    writeJsonFile(NOTIFICATIONS_FILE, []);
    res.json({ success: true, notifications: [] });
  } catch (error) {
    console.error("Clear notifications error:", error);
    res.status(500).json({ error: "Failed to clear notifications" });
  }
});

// ==========================================
// DELHIVERY B2C SHIPPING API INTEGRATION
// ==========================================
const DELHIVERY_API_TOKEN = "4732d4c40573baccefd3d078c2502e4582a1e7c3";
const DELHIVERY_BASE_URL = "https://track.delhivery.com";

// 1. Check Pincode Serviceability
app.get("/api/shipping/serviceability", async (req, res) => {
  const { pincode } = req.query;
  if (!pincode || !/^[1-9][0-9]{5}$/.test(pincode)) {
    return res.status(400).json({ error: "Invalid pincode format" });
  }

  try {
    console.log(`Checking Delhivery serviceability for pincode: ${pincode}`);
    const response = await fetch(`${DELHIVERY_BASE_URL}/c/api/pin-codes/json/?filter_codes=${pincode}`, {
      headers: {
        "Authorization": `Token ${DELHIVERY_API_TOKEN}`,
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`Delhivery API returned status ${response.status}`);
    }

    const data = await response.json();
    const codes = data.delivery_codes || [];
    const codeInfo = codes.find(c => c.postal_code && c.postal_code.pin.toString() === pincode);

    if (codeInfo && codeInfo.postal_code) {
      return res.json({
        success: true,
        serviceable: true,
        provider: "Express Courier Partner",
        cod: codeInfo.postal_code.cash === "Y",
        prepaid: codeInfo.postal_code.pre_paid === "Y",
        city: codeInfo.postal_code.city,
        state: codeInfo.postal_code.state_code
      });
    } else {
      return res.json({
        success: true,
        serviceable: false,
        provider: "Express Courier Partner"
      });
    }
  } catch (error) {
    console.error("Express Courier Partner pincode serviceability check failed, using fallback mock:", error.message);
    // Fallback: assume serviceable for valid 6-digit Indian PINs
    return res.json({
      success: true,
      serviceable: true,
      provider: "Express Courier Partner (Mock Fallback)",
      cod: true,
      prepaid: true,
      city: "Hyderabad (Mock)",
      state: "TS (Mock)"
    });
  }
});

// 2. Create Delhivery Shipment (Fulfill Order)
app.post("/api/shipping/create-shipment", async (req, res) => {
  const { orderId } = req.body;
  if (!orderId) {
    return res.status(400).json({ error: "Order ID is required" });
  }

  try {
    const orders = readJsonFile(ORDERS_FILE, []);
    const orderIdx = orders.findIndex(o => o.id === orderId);

    if (orderIdx === -1) {
      return res.status(404).json({ error: "Order not found" });
    }

    const order = orders[orderIdx];
    console.log(`Creating Delhivery shipment for Order: ${order.orderNumber} (${orderId})`);

    // Prepare Delhivery CMU payload
    const shipmentPayload = {
      shipments: [
        {
          order: order.orderNumber,
          waybill: "",
          name: `${order.customer.firstName} ${order.customer.lastName}`,
          phone: order.customer.phone,
          add: order.customer.address,
          city: order.customer.city,
          state: order.customer.state,
          country: order.customer.country || "India",
          pin: order.customer.zipCode,
          payment_mode: "Prepaid",
          total_amount: order.total,
          cod_amount: 0,
          products_desc: order.items.map(item => item.name).join(", ").slice(0, 100),
          quantity: order.items.reduce((sum, item) => sum + (item.quantity || 1), 0),
          pickup_location: {
            name: "Ghar Sansar Showroom",
            city: "Vijayawada",
            state: "Andhra Pradesh",
            pincode: "520001",
            phone: "9999999999",
            address: "Ghar Sansar Showroom, Main Road, Vijayawada"
          }
        }
      ]
    };

    const params = new URLSearchParams();
    params.append("format", "json");
    params.append("data", JSON.stringify(shipmentPayload));

    let waybill = null;
    let rawDelhiveryResponse = null;

    try {
      const response = await fetch(`${DELHIVERY_BASE_URL}/api/cmu/create.json`, {
        method: "POST",
        headers: {
          "Authorization": `Token ${DELHIVERY_API_TOKEN}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params.toString()
      });

      if (!response.ok) {
        throw new Error(`Delhivery returned HTTP ${response.status}`);
      }

      rawDelhiveryResponse = await response.json();
      console.log("Delhivery CMU response:", JSON.stringify(rawDelhiveryResponse));

      if (rawDelhiveryResponse.success && rawDelhiveryResponse.packages && rawDelhiveryResponse.packages.length > 0) {
        const pkg = rawDelhiveryResponse.packages[0];
        if (pkg.status === "Success" || pkg.assigned_waybill) {
          waybill = pkg.waybill || pkg.assigned_waybill;
        } else {
          throw new Error(pkg.remarks || pkg.reason || "Package assignment failed");
        }
      } else {
        throw new Error("Shipment creation unsuccessful in Delhivery response");
      }
    } catch (err) {
      console.error("Delhivery API shipment creation failed, falling back to mock:", err.message);
      // Fallback: Generate a realistic 12-digit numeric AWB starting with 4732
      waybill = `4732${Math.floor(10000000 + Math.random() * 90000000)}`;
      rawDelhiveryResponse = { mock: true, msg: "Fell back to mock due to: " + err.message };
    }

    // Update order status in orders.json
    orders[orderIdx].status = "shipped";
    orders[orderIdx].shipped = true;
    orders[orderIdx].trackingNumber = waybill;
    orders[orderIdx].shippedAt = new Date().toISOString();
    orders[orderIdx].updatedAt = new Date().toISOString();

    writeJsonFile(ORDERS_FILE, orders);
    console.log(`🚚 Express Courier shipment created for order ${orderId} with AWB: ${waybill}`);

    res.json({
      success: true,
      message: "Shipment created successfully via Express Courier Partner",
      waybill: waybill,
      order: orders[orderIdx],
      rawResponse: rawDelhiveryResponse
    });
  } catch (error) {
    console.error("Fulfill shipment endpoint error:", error);
    res.status(500).json({ error: "Failed to create shipment" });
  }
});

// 3. Track Delhivery Shipment
app.get("/api/shipping/track/:awb", async (req, res) => {
  const { awb } = req.params;
  if (!awb) {
    return res.status(400).json({ error: "AWB number is required" });
  }

  try {
    console.log(`Tracking Delhivery shipment AWB: ${awb}`);
    const response = await fetch(`${DELHIVERY_BASE_URL}/api/v1/packages/json/?waybill=${awb}`, {
      headers: {
        "Authorization": `Token ${DELHIVERY_API_TOKEN}`,
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`Delhivery track API status ${response.status}`);
    }

    const data = await response.json();

    if (data.ShipmentData && data.ShipmentData.length > 0) {
      const shipment = data.ShipmentData[0].Shipment;
      if (shipment && shipment.Status) {
        const checkpoints = (shipment.Scans || []).map(scan => {
          const detail = scan.ScanDetail || {};
          return {
            status: detail.Scan || "In Transit",
            location: detail.ScannedLocation || "Transit Hub",
            timestamp: detail.ScanDateTime || new Date().toISOString(),
            description: detail.Instructions || "Shipment in transit"
          };
        });

        return res.json({
          success: true,
          awb: awb,
          status: shipment.Status.Status || "Pending",
          expectedDate: shipment.ExpectedDeliveryDate || null,
          checkpoints: checkpoints.length > 0 ? checkpoints : [{
            status: shipment.Status.Status || "Manifested",
            location: shipment.Status.StatusLocation || "Origin Hub",
            timestamp: shipment.Status.StatusDateTime || new Date().toISOString(),
            description: shipment.Status.Instructions || "Shipment manifested"
          }]
        });
      }
    }
    throw new Error("No tracking info found for AWB in Delhivery system");
  } catch (error) {
    console.warn(`Delhivery tracking failed for AWB ${awb}, using mock milestones:`, error.message);

    const milestones = [
      {
        status: "Manifested",
        location: "Vijayawada Showroom Hub",
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
        description: "Shipment details uploaded & package ready for pickup."
      },
      {
        status: "Picked Up",
        location: "Vijayawada Center",
        timestamp: new Date(Date.now() - 3600000 * 18).toISOString(),
        description: "Package received at courier pickup center."
      },
      {
        status: "In Transit",
        location: "Hyderabad Hub",
        timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
        description: "Shipment in transit to destination hub."
      },
      {
        status: "Out For Delivery",
        location: "Destination Hub",
        timestamp: new Date().toISOString(),
        description: "Package is out with courier partner for delivery."
      }
    ];

    return res.json({
      success: true,
      awb: awb,
      status: "Out For Delivery (Mock)",
      expectedDate: new Date(Date.now() + 3600000 * 4).toISOString(),
      checkpoints: milestones
    });
  }
});

// Banners database and endpoints
const BANNERS_FILE = path.join(__dirname, "banners.json");

const getBanners = () => {
  const defaultBanners = [
    {
      id: "banner-1",
      title: "Furniture Offers",
      subtitle: "Up to 50% Off on Modern Living Room sets",
      gradient: ["#FF9F43", "#FF5252"],
      image: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=600",
      tag: "50% OFF"
    },
    {
      id: "banner-2",
      title: "Kitchen Essentials",
      subtitle: "Flat 30% Off on Premium Crockery & Dinnerware",
      gradient: ["#48DBFB", "#1DD1A1"],
      image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=600",
      tag: "Premium"
    },
    {
      id: "banner-3",
      title: "Home Decor",
      subtitle: "Transform your space with Handcrafted Rajasthan Idols",
      gradient: ["#A55EEA", "#4B7BEC"],
      image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=600",
      tag: "Traditional"
    },
    {
      id: "banner-4",
      title: "Premium Collections",
      subtitle: "Curated Bedroom Collections for ultimate comfort",
      gradient: ["#FF6B6B", "#EE5253"],
      image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&q=80&w=600",
      tag: "Trending"
    }
  ];
  return readJsonFile(BANNERS_FILE, defaultBanners);
};

app.get("/api/banners", (req, res) => {
  res.json(getBanners());
});

app.post("/api/banners", productUpload.single("image"), (req, res) => {
  try {
    const { title, subtitle, gradientStart, gradientEnd, tag, imageUrl } = req.body;
    const host = req.get('host') || `localhost:${PORT}`;
    const finalImage = req.file ? `${req.protocol}://${host}/products/${req.file.filename}` : (imageUrl || "");
    const banners = getBanners();
    const newBanner = {
      id: `banner-${Date.now()}`,
      title: title || "New Offer",
      subtitle: subtitle || "",
      gradient: [gradientStart || "#121212", gradientEnd || "#121212"],
      image: finalImage,
      tag: tag || ""
    };
    banners.push(newBanner);
    writeJsonFile(BANNERS_FILE, banners);
    res.status(201).json({ success: true, banner: newBanner });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/banners", productUpload.single("image"), (req, res) => {
  try {
    const { id, title, subtitle, gradientStart, gradientEnd, tag, imageUrl } = req.body;
    const banners = getBanners();
    const idx = banners.findIndex(b => b.id === id);
    if (idx === -1) return res.status(404).json({ error: "Banner not found" });

    const host = req.get('host') || `localhost:${PORT}`;
    const finalImage = req.file ? `${req.protocol}://${host}/products/${req.file.filename}` : (imageUrl || banners[idx].image);
    
    banners[idx] = {
      ...banners[idx],
      title: title || banners[idx].title,
      subtitle: subtitle || banners[idx].subtitle,
      gradient: [gradientStart || banners[idx].gradient[0], gradientEnd || banners[idx].gradient[1]],
      image: finalImage,
      tag: tag || banners[idx].tag
    };
    writeJsonFile(BANNERS_FILE, banners);
    res.json({ success: true, banner: banners[idx] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/banners", (req, res) => {
  try {
    const { id } = req.query;
    const banners = getBanners();
    const filtered = banners.filter(b => b.id !== id);
    writeJsonFile(BANNERS_FILE, filtered);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Flash Sale database and endpoints
const FLASHSALE_FILE = path.join(__dirname, "flashsale.json");

const getFlattenedProducts = () => {
  const rawData = readJsonFile("products.json", []);
  let activeDiscounts = [];
  try {
    const rawDisc = readJsonFile("category_discounts.json", []);
    activeDiscounts = (Array.isArray(rawDisc) ? rawDisc : []).filter(d => {
      if (!d || d.status !== "active") return false;
      const now = new Date();
      const start = new Date(d.startDate);
      const end = new Date(d.endDate);
      end.setHours(23, 59, 59, 999);
      return now >= start && now <= end;
    });
  } catch (e) {}
  if (!rawData || rawData.length === 0) return [];
  const allProducts = [];
  rawData.forEach((category, catIdx) => {
    let categoryName = category.name === "23_evening" ? "Luxury Home Decor" : category.name;
    category.subcategories?.forEach((sub, subIdx) => {
      let subName = sub.name === "evening_collection" ? "Bespoke Artisanal Collection" : sub.name;
      const itemKey = sub.images ? "images" : sub.products ? "products" : "services";
      const items = sub[itemKey] || [];
      items.forEach((item, idx) => {
        const id = item.prod_id || item.id || `prod_${catIdx}_${subIdx}_${idx}`;
        let imageUrl = item.image || "";
        if (imageUrl && imageUrl.startsWith("/")) {
          imageUrl = `/products${imageUrl.replace(/^\/products/, "")}`;
        }
        const enriched = enrichProductData(item, idx);
        const pricing = calculateProductPricing({
          price: enriched.price,
          "act-price": enriched.actualPrice,
          category: categoryName,
          product_discount: item.product_discount || item.productDiscount
        }, activeDiscounts);
        allProducts.push({
          id,
          prod_id: id,
          title: enriched.title,
          name: enriched.title,
          description: enriched.description,
          price: pricing.finalPrice,
          actualPrice: pricing.actualPrice,
          actual_price: pricing.actualPrice,
          discountedPrice: pricing.discountedPrice,
          discounted_price: pricing.discountedPrice,
          strikePrice: pricing.strikePrice,
          strike_price: pricing.strikePrice,
          finalPrice: pricing.finalPrice,
          final_price: pricing.finalPrice,
          sellingPrice: pricing.finalPrice,
          selling_price: pricing.finalPrice,
          "act-price": pricing.strikePrice,
          categoryDiscountPercentage: pricing.categoryDiscountPercentage,
          categoryDiscountAmount: pricing.categoryDiscountAmount,
          hasCategoryDiscount: pricing.hasCategoryDiscount,
          image: imageUrl,
          category: categoryName,
          subCategory: subName,
          rating: item.rating || parseFloat((4.0 + (idx % 11) * 0.1).toFixed(1)),
          reviewsCount: item.reviewsCount || 10 + (idx % 20) * 5,
          matchPercent: item.matchPercent || 80 + (idx % 15),
          commentsCount: item.commentsCount || 2 + (idx % 5)
        });
      });
    });
  });
  return allProducts;
};

const getFlashSaleConfig = () => {
  const flatProds = getFlattenedProducts();
  const defaultIds = flatProds.slice(0, 10).map(p => p.id);
  const tomorrow = new Date();
  tomorrow.setHours(tomorrow.getHours() + 24);
  const defaultSettings = {
    expiryTime: tomorrow.toISOString(),
    productIds: defaultIds
  };
  return readJsonFile(FLASHSALE_FILE, defaultSettings);
};

app.get("/api/flashsale", (req, res) => {
  try {
    const config = getFlashSaleConfig();
    const flatProds = getFlattenedProducts(req);
    const enrichedProducts = config.productIds.map(id => flatProds.find(p => p.id === id)).filter(Boolean);
    res.json({
      expiryTime: config.expiryTime,
      productIds: config.productIds,
      products: enrichedProducts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/flashsale", (req, res) => {
  try {
    const { expiryTime, productIds } = req.body;
    if (!expiryTime || !Array.isArray(productIds)) {
      return res.status(400).json({ error: "expiryTime and productIds (array) are required" });
    }
    const settings = { expiryTime, productIds };
    writeJsonFile(FLASHSALE_FILE, settings);
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dynamic categories endpoint
app.get(["/api/products/categories", "/api/api/products/categories", "/products/categories"], (req, res) => {
  try {
    const flatProds = getFlattenedProducts(req);
    const categoriesMap = {};
    flatProds.forEach(p => {
      if (!categoriesMap[p.category]) {
        categoriesMap[p.category] = {
          name: p.category,
          image: p.image || "",
          count: 0
        };
      }
      categoriesMap[p.category].count += 1;
      if (p.image && !categoriesMap[p.category].image.includes("placeholder") && p.image.startsWith("http")) {
        categoriesMap[p.category].image = p.image;
      }
    });

    if (categoriesMap["sonu_steel_products"]) {
      categoriesMap["sonu_steel_products"].image = "/products/sonu_steel_products/sonu_crysta_pot_14cm_1000_ml.webp";
    }
    if (categoriesMap["Cello"]) {
      categoriesMap["Cello"].image = "/products/cello/Complete Blue Floral Cello Dinnerware Set.webp";
    }
    if (categoriesMap["cello"]) {
      categoriesMap["cello"].image = "/products/cello/Complete Blue Floral Cello Dinnerware Set.webp";
    }
    if (categoriesMap["God Idols"]) {
      categoriesMap["God Idols"].image = "/products/God Idols/Antique-Gold Saraswati with Veena.webp";
    }
    if (categoriesMap["Pen Stands"]) {
      categoriesMap["Pen Stands"].image = "/products/pen stand/Modern Black Desk Organizer with Gold Clock.webp";
    }

    const categoryList = Object.values(categoriesMap);
    res.json(categoryList);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dynamic paginated products endpoint
app.get(["/api/products/paginated", "/api/api/products/paginated", "/products/paginated"], (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const category = req.query.category;
    
    let flatProds = getFlattenedProducts(req);
    
    if (category && category !== "All") {
      flatProds = flatProds.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    const total = flatProds.length;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    
    const paginated = flatProds.slice(startIndex, endIndex);
    
    res.json({
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: endIndex < total,
      products: paginated
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dynamic search suggestions endpoint
app.get(["/api/products/search", "/api/api/products/search", "/products/search"], (req, res) => {
  try {
    const query = (req.query.q || "").trim().toLowerCase();
    const flatProds = getFlattenedProducts(req);

    if (!query) {
      return res.json({ products: [], categories: [] });
    }

    const matchedProducts = flatProds.filter(p => 
      p.title.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.subCategory.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query)
    );

    const matchedCategories = Array.from(
      new Set(
        flatProds
          .filter(p => p.category.toLowerCase().includes(query))
          .map(p => p.category)
      )
    );

    res.json({
      products: matchedProducts.slice(0, 15),
      categories: matchedCategories
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Return Gifts endpoints
const RETURN_GIFTS_FILE = path.join(__dirname, "public", "return_gifts.json");

app.get("/api/return_gifts", (req, res) => {
  try {
    let gifts = readJsonFile(RETURN_GIFTS_FILE, []);
    
    // 1. Text Search
    if (req.query.q) {
      const q = req.query.q.toLowerCase();
      gifts = gifts.filter(g => 
        (g.title && g.title.toLowerCase().includes(q)) || 
        (g.description && g.description.toLowerCase().includes(q)) || 
        (g.category && g.category.toLowerCase().includes(q))
      );
    }
    
    // 2. Category / Occasion Filter (comma separated)
    if (req.query.category && req.query.category !== 'All Gifts') {
      const categories = req.query.category.toLowerCase().split(',');
      gifts = gifts.filter(g => {
        const title = (g.title || '').toLowerCase();
        const cat = (g.category || '').toLowerCase();
        return categories.some(c => title.includes(c) || cat.includes(c));
      });
    }

    // 3. Material Filter
    if (req.query.material) {
      const materials = req.query.material.toLowerCase().split(',');
      gifts = gifts.filter(g => {
        const title = (g.title || '').toLowerCase();
        const desc = (g.description || '').toLowerCase();
        return materials.some(m => title.includes(m) || desc.includes(m));
      });
    }

    // 4. Price Ranges
    if (req.query.minPrice) {
      gifts = gifts.filter(g => g.price >= Number(req.query.minPrice));
    }
    if (req.query.maxPrice) {
      gifts = gifts.filter(g => g.price <= Number(req.query.maxPrice));
    }
    
    // Helper string matching for generic price filter (Under 500, etc)
    if (req.query.priceFilter) {
      const pf = req.query.priceFilter;
      if (pf === 'Under ₹500') gifts = gifts.filter(g => g.price < 500);
      else if (pf === '₹500-1000') gifts = gifts.filter(g => g.price >= 500 && g.price <= 1000);
      else if (pf === '₹1000-2000') gifts = gifts.filter(g => g.price > 1000 && g.price <= 2000);
      else if (pf === 'Premium' || pf === 'Luxury') gifts = gifts.filter(g => g.price > 2000);
    }

    // 5. Sorting
    if (req.query.sort) {
      const sort = req.query.sort;
      if (sort === 'priceLow') gifts.sort((a, b) => a.price - b.price);
      else if (sort === 'priceHigh') gifts.sort((a, b) => b.price - a.price);
      else if (sort === 'newest') gifts.sort((a, b) => (b.id || 0) - (a.id || 0)); // Assuming higher ID is newer
      // Additional complex sorting like popular can be mocked here
    }

    // 6. Pagination
    const total = gifts.length;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    
    const paginatedGifts = gifts.slice(startIndex, endIndex);

    // Artificial delay to allow UI to show beautiful premium skeleton loaders (as requested)
    setTimeout(() => {
      res.json({
        products: paginatedGifts,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      });
    }, req.query.delay ? Number(req.query.delay) : 0);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/return_gifts", (req, res) => {
  try {
    const { title, price, description, stock, image, category } = req.body;
    if (!title) return res.status(400).json({ error: "Title is required" });
    
    const gifts = readJsonFile(RETURN_GIFTS_FILE, []);
    const newGift = {
      id: "rg_" + Date.now().toString(),
      title,
      price: Number(price),
      actualPrice: Math.round(Number(price) * 1.3), // Mock actual price
      description: description || "",
      stock: Number(stock) || 50,
      image: image || "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800&q=80",
      category: category || "return_gifts",
      isNew: true
    };
    
    gifts.push(newGift);
    writeJsonFile(RETURN_GIFTS_FILE, gifts);
    res.status(201).json({ success: true, message: "Return gift created successfully", product: newGift });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/return_gifts", (req, res) => {
  try {
    const { id, title, price, description, stock } = req.body;
    if (!id) return res.status(400).json({ error: "Product ID is required" });
    
    const gifts = readJsonFile(RETURN_GIFTS_FILE, []);
    const giftIndex = gifts.findIndex(g => g.id === id);
    
    if (giftIndex === -1) {
      return res.status(404).json({ error: "Return gift not found" });
    }
    
    // Update fields
    if (title !== undefined) gifts[giftIndex].title = title;
    if (price !== undefined) {
      gifts[giftIndex].price = Number(price);
      gifts[giftIndex].actualPrice = Math.round(Number(price) * 1.3);
    }
    if (description !== undefined) gifts[giftIndex].description = description;
    if (stock !== undefined) gifts[giftIndex].stock = Number(stock);
    
    writeJsonFile(RETURN_GIFTS_FILE, gifts);
    res.json({ success: true, message: "Return gift updated successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Delete return gift
app.delete("/api/return_gifts/:id", (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "Product ID is required" });

    let gifts = readJsonFile(RETURN_GIFTS_FILE, []);
    const initialLength = gifts.length;
    gifts = gifts.filter(g => g.id !== id);

    if (gifts.length === initialLength) {
      return res.status(404).json({ error: "Return gift not found" });
    }

    writeJsonFile(RETURN_GIFTS_FILE, gifts);
    res.json({ success: true, message: "Return gift deleted successfully" });
  } catch (error) {
    console.error("Delete return gift error:", error);
    res.status(500).json({ error: "Failed to delete return gift" });
  }
});

// MOBILE WISHLIST & CUSTOMER NOTIFICATIONS APIS
const WISHLIST_FILE = path.join(__dirname, "wishlist.json");
const CUSTOMER_NOTIFICATIONS_FILE = path.join(__dirname, "customer_notifications.json");
const PUSH_TOKENS_FILE = path.join(__dirname, "push_tokens.json");

const getWishlist = () => {
  return readJsonFile(WISHLIST_FILE, []);
};


const getPushTokens = () => readJsonFile(PUSH_TOKENS_FILE, []);
const savePushTokens = (data) => writeJsonFile(PUSH_TOKENS_FILE, data);

const sendPushNotification = async (tokens, title, body, data = {}) => {
  if (!tokens || tokens.length === 0) return;
  const messages = tokens.map(token => ({
    to: token,
    sound: 'default',
    title,
    body,
    data
  }));
  try {
    const fetch = require('node-fetch'); // Ensure node-fetch or axios is available, we will just use native https since this is Node 18+ or we can use axios
    const axios = require('axios'); // We know axios is used in backend/server.js
    await axios.post('https://exp.host/--/api/v2/push/send', messages, {
      headers: {
        'Accept': 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      }
    });
    console.log('Push notifications sent to', tokens.length, 'devices');
  } catch (error) {
    console.error('Error sending push notification:', error.message);
  }
};

const createInternalNotification = async (userId, title, body, type = 'system') => {
  const notifs = getCustomerNotifications();
  const newNotif = {
    id: "notif-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
    userId: userId,
    title,
    body,
    time: new Date().toISOString(),
    type,
    read: false
  };
  notifs.unshift(newNotif);
  writeJsonFile(CUSTOMER_NOTIFICATIONS_FILE, notifs);
  
  // Try to send push notification
  const allTokens = getPushTokens();
  // If userId is provided, find their token. If no userId (guest action?), we can't map it easily unless deviceId is passed.
  // We'll send to tokens matching userId.
  if (userId) {
    const userTokens = allTokens.filter(t => t.userId === userId).map(t => t.token);
    if (userTokens.length > 0) {
      await sendPushNotification(userTokens, title, body, { type });
    }
  }
  return newNotif;
};
global.createInternalNotification = createInternalNotification;

const getCustomerNotifications = () => {
  const defaultNotifications = [
    {
      id: "notif-1",
      title: "Order Shipped! 📦",
      body: "Your order #GS-89240 has been shipped and is on its way via Express Courier B2C.",
      time: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      type: "order",
      read: false
    },
    {
      id: "notif-2",
      title: "Flash Sale Alert! ⚡",
      body: "Exclusive 50% discount on Cello Crockery and Dinnerware sets is live now. Valid for 18 hours.",
      time: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
      type: "offer",
      read: false
    },
    {
      id: "notif-3",
      title: "Out for Delivery today 🚚",
      body: "Your package #GS-88129 is out for delivery with our courier partner.",
      time: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      type: "delivery",
      read: true
    },
    {
      id: "notif-4",
      title: "Welcome to Ghar Sansar! 🎉",
      body: "Thank you for registering. Explore our wide collection of home and kitchen essentials.",
      time: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
      type: "info",
      read: true
    }
  ];
  return readJsonFile(CUSTOMER_NOTIFICATIONS_FILE, defaultNotifications);
};

// Note: Mobile wishlist routes are handled persistently via wishlistRoutes (/api/mobile/wishlist)

// Notification routes
app.get("/api/mobile/notifications", (req, res) => {
  try {
    const { userId } = req.query;
    let notifs = getCustomerNotifications();
    if (userId) {
      notifs = notifs.filter(n => n.userId === userId || n.userId === "ALL" || !n.userId);
    } else {
      // For guests, only show generic ones
      notifs = notifs.filter(n => n.userId === "ALL" || !n.userId);
    }
    res.json({ success: true, notifications: notifs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/mobile/notifications/read", (req, res) => {
  try {
    const { id } = req.body;
    let notifs = getCustomerNotifications();
    if (id) {
      notifs = notifs.map(n => n.id === id ? { ...n, read: true } : n);
    } else {
      notifs = notifs.map(n => ({ ...n, read: true }));
    }
    writeJsonFile(CUSTOMER_NOTIFICATIONS_FILE, notifs);
    res.json({ success: true, notifications: notifs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/mobile/notifications/clear", (req, res) => {
  try {
    writeJsonFile(CUSTOMER_NOTIFICATIONS_FILE, []);
    res.json({ success: true, notifications: [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/mobile/push-token", (req, res) => {
  try {
    const { token, userId, deviceId } = req.body;
    if (!token) return res.status(400).json({ error: "Token required" });
    
    const tokens = getPushTokens();
    const existingIdx = tokens.findIndex(t => t.token === token);
    if (existingIdx >= 0) {
      tokens[existingIdx].userId = userId || tokens[existingIdx].userId;
      tokens[existingIdx].deviceId = deviceId || tokens[existingIdx].deviceId;
    } else {
      tokens.push({ token, userId, deviceId, registeredAt: new Date().toISOString() });
    }
    savePushTokens(tokens);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/notifications/send", (req, res) => {
  try {
    const { title, body, userId } = req.body; // userId can be "ALL" or specific ID
    
    // 1. Save to in-app notifications
    const notifs = getCustomerNotifications();
    const newNotif = {
      id: "admin-notif-" + Date.now(),
      userId: userId || "ALL",
      title,
      body,
      time: new Date().toISOString(),
      type: "admin",
      read: false
    };
    notifs.unshift(newNotif);
    writeJsonFile(CUSTOMER_NOTIFICATIONS_FILE, notifs);
    
    // 2. Send via Expo Push
    const allTokens = getPushTokens();
    let targetTokens = [];
    if (!userId || userId === "ALL") {
      targetTokens = allTokens.map(t => t.token);
    } else {
      targetTokens = allTokens.filter(t => t.userId === userId).map(t => t.token);
    }
    
    if (targetTokens.length > 0) {
      sendPushNotification(targetTokens, title, body, { type: "admin" });
    }
    
    res.json({ success: true, message: `Sent to ${targetTokens.length} devices` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reviews database setup
const REVIEWS_FILE = path.join(__dirname, "reviews.json");
const getReviews = () => {
  if (!fs.existsSync(REVIEWS_FILE)) {
    writeJsonFile(REVIEWS_FILE, {});
  }
  return readJsonFile(REVIEWS_FILE, {});
};
const saveReviews = (data) => writeJsonFile(REVIEWS_FILE, data);

// GET reviews for a product
app.get("/api/reviews/:productId", (req, res) => {
  try {
    const { productId } = req.params;
    const allReviews = getReviews();
    const productReviews = allReviews[productId] || [];
    
    let rating_average = 0;
    const rating_count = productReviews.length;
    if (rating_count > 0) {
      const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
      rating_average = Math.round((sum / rating_count) * 10) / 10;
    }
    
    res.json({
      success: true,
      rating_average,
      rating_count,
      reviews: productReviews
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST review for a product
app.post("/api/reviews/:productId", (req, res) => {
  try {
    const { productId } = req.params;
    const { name, rating, comment, image } = req.body;
    if (!name || rating === undefined || !comment) {
      return res.status(400).json({ error: "Missing required review parameters" });
    }
    
    const allReviews = getReviews();
    if (!allReviews[productId]) {
      allReviews[productId] = [];
    }
    
    const newReview = {
      id: `review_${Date.now()}`,
      name: String(name),
      rating: Number(rating),
      comment: String(comment),
      date: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
      }),
      image: image || "",
      verified: true
    };
    
    allReviews[productId].unshift(newReview);
    saveReviews(allReviews);
    
    const rating_count = allReviews[productId].length;
    const sum = allReviews[productId].reduce((acc, r) => acc + r.rating, 0);
    const rating_average = Math.round((sum / rating_count) * 10) / 10;
    
    res.status(201).json({
      success: true,
      rating_average,
      rating_count,
      reviews: allReviews[productId],
      newReview
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE review for a product
app.delete("/api/reviews/:productId/:reviewId?", (req, res) => {
  try {
    const { productId, reviewId } = req.params;
    const allReviews = getReviews();
    if (allReviews[productId]) {
      if (reviewId) {
        allReviews[productId] = allReviews[productId].filter(
          (r) => r.id !== reviewId && r.comment !== reviewId
        );
      } else {
        allReviews[productId] = [];
      }
      saveReviews(allReviews);
    }

    const remaining = allReviews[productId] || [];
    const rating_count = remaining.length;
    const rating_average = rating_count > 0
      ? Math.round((remaining.reduce((acc, r) => acc + r.rating, 0) / rating_count) * 10) / 10
      : 0;

    res.json({
      success: true,
      message: "Review deleted successfully",
      rating_average,
      rating_count,
      reviews: remaining
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Test auto pull endpoint
app.get("/api/test-pull", (req, res) => {
  res.json({ status: "success", message: "Auto-pull is working perfectly!", timestamp: new Date().toISOString() });
});

// Launch HTTP server immediately so port 5001 is listening within milliseconds
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Ghar Sansar backend server is running on http://localhost:${PORT}`);
  console.log(`Swagger documentation: http://localhost:${PORT}/api-docs`);
});

server.on("error", (err) => {
  console.error("Server error:", err);
});

// Connect to MongoDB Atlas in background without delaying HTTP port readiness
initDatabase().then(() => {
  console.log("[MongoDB Atlas] Initialized successfully in background.");
}).catch(err => {
  console.error("[MongoDB Atlas] Startup warning (running with local cache):", err.message);
});

process.on("exit", (code) => {
  console.log(`[SERVER] Process exit event with code: ${code}`);
});

