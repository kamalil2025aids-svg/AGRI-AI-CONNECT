import { getPureCropLocalName } from "./translations";

export interface CropChoice {
  name: string;
  emoji: string;
  category: "Vegetables" | "Fruits" | "Flowers" | "Spices" | "Grains";
  subtextEn: string;
  subtextHi: string;
  subtextTa: string;
  color: string;
  isCustom?: boolean;
}

export const BASE_PRODUCE_ITEMS: CropChoice[] = [
  // Vegetables
  { emoji: "🌱", name: "Beetroot", category: "Vegetables", subtextEn: "Fresh Nilgiris Table Grade", subtextHi: "नीलगिरी / ऊटी ताज़ा चुकंदर", subtextTa: "நீலகிரி புதிய மேசைத் தரம்", color: "bg-rose-50 hover:bg-rose-100 border-rose-200" },
  { emoji: "🍅", name: "Tomato", category: "Vegetables", subtextEn: "Hybrid Vine-Ripe Red", subtextHi: "हाइब्रिड पके लाल टमाटर", subtextTa: "ஹைப்ரிட் கொடி-பழுத்த சிவப்பு தக்காளி", color: "bg-red-50 hover:bg-red-100 border-red-200" },
  { emoji: "🥔", name: "Potato", category: "Vegetables", subtextEn: "Nilgiris Fresh Table Grade", subtextHi: "नीलगिरी ताज़ा आलू", subtextTa: "நீலகிரி புதிய உருளைக்கிழங்கு", color: "bg-amber-50 hover:bg-amber-100 border-amber-200" },
  { emoji: "🧅", name: "Onion", category: "Vegetables", subtextEn: "Bellary / Red Shallot", subtextHi: "बेल्लारी / लाल प्याज", subtextTa: "பெல்லாரி / சிறிய வெங்காயம்", color: "bg-purple-50 hover:bg-purple-100 border-purple-200" },
  { emoji: "🥕", name: "Carrot", category: "Vegetables", subtextEn: "Ooty Table Grade A", subtextHi: "ऊटी टेबल ग्रेड A गाजर", subtextTa: "ஊட்டி பிரீமியம் தரம் A கேரட்", color: "bg-orange-50 hover:bg-orange-100 border-orange-200" },
  { emoji: "🍆", name: "Brinjal", category: "Vegetables", subtextEn: "Country & Hybrid", subtextHi: "देसी और हाइब्रिड बैंगन", subtextTa: "நாட்டு & ஹைப்ரிட் கத்தரிக்காய்", color: "bg-purple-50 hover:bg-purple-100 border-purple-200" },
  { emoji: "🥬", name: "Leafy Greens", category: "Vegetables", subtextEn: "Spinach & Fresh Greens", subtextHi: "पालक और ताज़ा हरी सब्जियां", subtextTa: "பசலை & புதிய கீரை வகைகள்", color: "bg-green-50 hover:bg-green-100 border-green-200" },
  // Fruits
  { emoji: "🍌", name: "Banana", category: "Fruits", subtextEn: "Robusta & Nendran", subtextHi: "रोबस्टा और नेंद्रन केला", subtextTa: "ரோபஸ்டா & நேந்திரன் வாழைப்பழம்", color: "bg-yellow-50 hover:bg-yellow-100 border-yellow-200" },
  { emoji: "🍎", name: "Apple", category: "Fruits", subtextEn: "Shimla & Royal Gala", subtextHi: "शिमला और रॉयल गाला सेब", subtextTa: "சிம்லா & ராயல் காலா ஆப்பிள்", color: "bg-rose-50 hover:bg-rose-100 border-rose-200" },
  { emoji: "🥭", name: "Mango", category: "Fruits", subtextEn: "Alphonso & Salem", subtextHi: "अल्फांसो और सलेम आम", subtextTa: "அல்போன்சா & சேலம் மாம்பழம்", color: "bg-amber-50 hover:bg-amber-100 border-amber-200" },
  { emoji: "🥥", name: "Coconut", category: "Fruits", subtextEn: "Pollachi Tender & Husked", subtextHi: "पोलाची नारियल और डाभ", subtextTa: "பொள்ளாச்சி இளநீர் & தேங்காய்", color: "bg-stone-50 hover:bg-stone-100 border-stone-200" },
  // Flowers & Spices
  { emoji: "🌸", name: "Jasmine Flower", category: "Flowers", subtextEn: "Madurai Premium Buds", subtextHi: "मदुरै प्रीमियम चमेली / मोगरा", subtextTa: "மதுரை பிரீமியம் மல்லிகைப் பூ", color: "bg-pink-50 hover:bg-pink-100 border-pink-200" },
  { emoji: "🌶️", name: "Chilli & Spices", category: "Spices", subtextEn: "Fresh Green & Dry", subtextHi: "ताज़ा हरी और सूखी मिर्च", subtextTa: "புதிய பச்சை & காய்ந்த மிளகாய்", color: "bg-red-50 hover:bg-red-100 border-red-200" },
  { emoji: "🌾", name: "Grains & Paddy", category: "Grains", subtextEn: "Ponni & Basmati", subtextHi: "पोन्नी और बासमती धान", subtextTa: "பொன்னி & பாசுமதி நெல்", color: "bg-yellow-50 hover:bg-yellow-100 border-yellow-200" },
];

const STORAGE_KEY = "agriai_stored_custom_products";

export function inferCropDetails(name: string): {
  emoji: string;
  category: "Vegetables" | "Fruits" | "Flowers" | "Spices" | "Grains";
  color: string;
  subtextEn: string;
  subtextHi: string;
  subtextTa: string;
} {
  const lower = name.toLowerCase().trim();
  const nameTa = getPureCropLocalName(name, "ta");
  const nameHi = getPureCropLocalName(name, "hi");

  // Fruits
  if (
    lower.includes("pine") ||
    lower.includes("apple") ||
    lower.includes("mango") ||
    lower.includes("banana") ||
    lower.includes("grape") ||
    lower.includes("orange") ||
    lower.includes("lemon") ||
    lower.includes("papaya") ||
    lower.includes("guava") ||
    lower.includes("watermelon") ||
    lower.includes("jackfruit") ||
    lower.includes("pomegranate") ||
    lower.includes("strawberry") ||
    lower.includes("sapota") ||
    lower.includes("custard")
  ) {
    const emoji = lower.includes("pine")
      ? "🍍"
      : lower.includes("water")
      ? "🍉"
      : lower.includes("papaya")
      ? "🍈"
      : lower.includes("grape")
      ? "🍇"
      : lower.includes("orange")
      ? "🍊"
      : lower.includes("lemon")
      ? "🍋"
      : lower.includes("straw")
      ? "🍓"
      : "🍎";
    return {
      emoji,
      category: "Fruits",
      color: "bg-amber-50 hover:bg-amber-100 border-amber-300",
      subtextEn: "Fresh Orchard Harvest · Premium",
      subtextHi: `${nameHi} (ताज़ा बागवानी उपज)`,
      subtextTa: `${nameTa} (தோட்டத்துப் புதிய பழங்கள்)`,
    };
  }

  // Flowers
  if (
    lower.includes("flower") ||
    lower.includes("jasmine") ||
    lower.includes("rose") ||
    lower.includes("marigold") ||
    lower.includes("lotus") ||
    lower.includes("malli") ||
    lower.includes("sevvanthi") ||
    lower.includes("crossandra")
  ) {
    return {
      emoji: "🌸",
      category: "Flowers",
      color: "bg-pink-50 hover:bg-pink-100 border-pink-300",
      subtextEn: "Fresh Flower Harvest · Aromatic",
      subtextHi: `${nameHi} (ताज़ा सुगंधित फूल)`,
      subtextTa: `${nameTa} (மணமிக்க புதிய மலர்கள்)`,
    };
  }

  // Spices & Condiments
  if (
    lower.includes("spice") ||
    lower.includes("chilli") ||
    lower.includes("pepper") ||
    lower.includes("turmeric") ||
    lower.includes("cardamom") ||
    lower.includes("ginger") ||
    lower.includes("garlic") ||
    lower.includes("clove") ||
    lower.includes("cinnamon") ||
    lower.includes("coriander") ||
    lower.includes("cumin")
  ) {
    const emoji = lower.includes("ginger")
      ? "🫚"
      : lower.includes("garlic")
      ? "🧄"
      : lower.includes("chilli")
      ? "🌶️"
      : "🌿";
    return {
      emoji,
      category: "Spices",
      color: "bg-orange-50 hover:bg-orange-100 border-orange-300",
      subtextEn: "Fresh Plantation Spice · Premium",
      subtextHi: `${nameHi} (उच्च गुणवत्ता वाले मसाले)`,
      subtextTa: `${nameTa} (உயர் தர வாசனைப் பயிர்)`,
    };
  }

  // Grains & Pulses
  if (
    lower.includes("grain") ||
    lower.includes("paddy") ||
    lower.includes("rice") ||
    lower.includes("wheat") ||
    lower.includes("millet") ||
    lower.includes("corn") ||
    lower.includes("maize") ||
    lower.includes("barley") ||
    lower.includes("ragi") ||
    lower.includes("dal") ||
    lower.includes("pulse")
  ) {
    return {
      emoji: lower.includes("corn") ? "🌽" : "🌾",
      category: "Grains",
      color: "bg-yellow-50 hover:bg-yellow-100 border-yellow-300",
      subtextEn: "Fresh Field Harvest · Cleaned Lot",
      subtextHi: `${nameHi} (साफ़ और उच्च गुणवत्ता अनाज)`,
      subtextTa: `${nameTa} (சுத்திகரிக்கப்பட்ட நவதானியம்)`,
    };
  }

  // Vegetables default
  const vegEmoji = lower.includes("cabbage")
    ? "🥬"
    : lower.includes("cauliflower")
    ? "🥦"
    : lower.includes("cucumber")
    ? "🥒"
    : lower.includes("pumpkin")
    ? "🎃"
    : lower.includes("mushroom")
    ? "🍄"
    : lower.includes("pea")
    ? "🫛"
    : "🌱";

  return {
    emoji: vegEmoji,
    category: "Vegetables",
    color: "bg-emerald-50 hover:bg-emerald-100 border-emerald-300",
    subtextEn: "Fresh Farm Harvest · Table Grade",
    subtextHi: `${nameHi} (खेत से ताज़ा ग्रेड)`,
    subtextTa: `${nameTa} (பண்ணையிலிருந்து நேரடி தரம்)`,
  };
}

export function getStoredCustomProducts(): CropChoice[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (e) {
    console.warn("Failed to load stored custom products from localStorage", e);
  }
  return [];
}

export function saveCustomProduct(
  name: string,
  customEmoji?: string,
  customCategory?: "Vegetables" | "Fruits" | "Flowers" | "Spices" | "Grains"
): CropChoice | null {
  const cleanName = (name || "").trim();
  if (!cleanName || cleanName.length < 2) return null;

  const lower = cleanName.toLowerCase();
  // Don't store generic non-crops
  if (
    lower === "other farm produce" ||
    lower === "custom produce" ||
    lower === "unknown crop" ||
    lower === "produce"
  ) {
    return null;
  }

  // Check if exists in base products
  const alreadyInBase = BASE_PRODUCE_ITEMS.some(
    (item) => item.name.toLowerCase() === lower
  );
  if (alreadyInBase) return null;

  // Capitalize name neatly
  const formattedName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);

  const existing = getStoredCustomProducts();
  const alreadyCustom = existing.find(
    (item) => item.name.toLowerCase() === lower
  );
  if (alreadyCustom) return alreadyCustom;

  // Infer details
  const inferred = inferCropDetails(formattedName);
  const newProduct: CropChoice = {
    name: formattedName,
    emoji: customEmoji || inferred.emoji,
    category: customCategory || inferred.category,
    subtextEn: inferred.subtextEn,
    subtextHi: inferred.subtextHi,
    subtextTa: inferred.subtextTa,
    color: inferred.color,
    isCustom: true,
  };

  const updated = [newProduct, ...existing];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn("Failed to save custom product to localStorage", e);
  }

  // Synchronize to backend
  try {
    fetch("/api/custom-products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProduct),
    }).catch((err) => console.warn("Backend custom product sync failed:", err));
  } catch (e) {}

  // Dispatch window event so all components react immediately
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("agriai_custom_product_added", { detail: newProduct })
    );
  }

  return newProduct;
}

export async function syncCustomProductsWithBackend(): Promise<CropChoice[]> {
  try {
    const res = await fetch("/api/custom-products");
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.products) && data.products.length > 0) {
        const local = getStoredCustomProducts();
        const mergedMap = new Map<string, CropChoice>();
        local.forEach((p) => mergedMap.set(p.name.toLowerCase(), p));
        data.products.forEach((p: any) => {
          if (!mergedMap.has(p.name.toLowerCase())) {
            mergedMap.set(p.name.toLowerCase(), {
              name: p.name,
              emoji: p.emoji || "🌱",
              category: p.category || "Vegetables",
              subtextEn: p.subtext_en || p.subtextEn || "Fresh Farm Harvest",
              subtextHi: p.subtext_hi || p.subtextHi || "ताज़ा फार्म उपज",
              subtextTa: p.subtext_ta || p.subtextTa || "நேரடி பண்ணை அறுவடை",
              color: p.color || "bg-emerald-50 hover:bg-emerald-100 border-emerald-300",
              isCustom: true,
            });
          }
        });
        const mergedList = Array.from(mergedMap.values());
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedList));
        return mergedList;
      }
    }
  } catch (err) {
    // Backend offline / fall back to local storage
  }
  return getStoredCustomProducts();
}

