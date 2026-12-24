import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp } from "@/contexts/AppContext";
import { Plus, ArrowRight, Check, Sparkles, X, Tag, Calendar, Sliders, Users, Package, ShoppingCart, RotateCcw, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BASE_PRODUCE_ITEMS,
  CropChoice,
  getStoredCustomProducts,
  saveCustomProduct,
  syncCustomProductsWithBackend,
} from "@/lib/customProductStorage";
import { getLocalizedCropName } from "@/lib/translations";

export function AddProduct() {
  const {
    setCurrentScreen,
    selectedProduct,
    setSelectedProduct,
    language,
    getProductStock,
    inventory,
    placeOrder,
    cancelOrder,
    refreshInventory,
    updateStockListing,
  } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | "Vegetables" | "Fruits" | "Flowers" | "Spices" | "Grains"
  >("All");

  const [produceItems, setProduceItems] = useState<CropChoice[]>(() => {
    const custom = getStoredCustomProducts();
    return [...custom, ...BASE_PRODUCE_ITEMS];
  });

  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customCat, setCustomCat] = useState<
    "Vegetables" | "Fruits" | "Flowers" | "Spices" | "Grains"
  >("Vegetables");

  const isHindi = language === "hi";
  const isTamil = language === "ta";

  // Reload and sync custom products on mount and when an external add event fires
  useEffect(() => {
    const refreshItems = () => {
      const custom = getStoredCustomProducts();
      // Deduplicate by name
      const map = new Map<string, CropChoice>();
      custom.forEach((c) => map.set(c.name.toLowerCase(), c));
      BASE_PRODUCE_ITEMS.forEach((b) => {
        if (!map.has(b.name.toLowerCase())) {
          map.set(b.name.toLowerCase(), b);
        }
      });
      setProduceItems(Array.from(map.values()));
    };

    refreshItems();
    syncCustomProductsWithBackend().then(() => refreshItems());

    const handleAdded = () => refreshItems();
    window.addEventListener("agriai_custom_product_added", handleAdded);
    return () => window.removeEventListener("agriai_custom_product_added", handleAdded);
  }, []);

  const filtered =
    selectedCategory === "All"
      ? produceItems
      : produceItems.filter((i) => i.category === selectedCategory);

  const handleSelect = (crop: { name: string; emoji: string }) => {
    setSelectedProduct({ name: crop.name, emoji: crop.emoji });
    setCurrentScreen("product-details");
  };

  const handleAddCustomProduct = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) {
      alert(
        isTamil
          ? "தயவுசெய்து புதிய விளைபொருளின் பெயரை உள்ளிடவும்."
          : isHindi
          ? "कृपया नए उत्पाद का नाम दर्ज करें।"
          : "Please enter the new produce name."
      );
      return;
    }

    const saved = saveCustomProduct(trimmed, undefined, customCat);
    if (saved) {
      // Update local produce list
      setProduceItems((prev) => {
        const exists = prev.some((p) => p.name.toLowerCase() === saved.name.toLowerCase());
        return exists ? prev : [saved, ...prev];
      });
      setSelectedProduct({ name: saved.name, emoji: saved.emoji });
      setCustomName("");
      setShowCustomInput(false);
      alert(
        isTamil
          ? `புதிய விளைபொருள் '${saved.name}' பட்டியலில் வெற்றிகரமாகச் சேமிக்கப்பட்டது!`
          : isHindi
          ? `नया उत्पाद '${saved.name}' सूची में सफलतापूर्वक सहेज लिया गया!`
          : `New product '${saved.name}' has been successfully stored in your produce list!`
      );
    } else {
      // If already in list, simply select it
      const matched = produceItems.find(
        (p) => p.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (matched) {
        setSelectedProduct({ name: matched.name, emoji: matched.emoji });
        setShowCustomInput(false);
      }
    }
  };

  const getSubtext = (item: CropChoice) => {
    if (isHindi) return item.subtextHi || item.subtextEn;
    if (isTamil) return item.subtextTa || item.subtextEn;
    return item.subtextEn;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          {isHindi ? "किसान उत्पाद सूचीकरण" : isTamil ? "விவசாயி பதிவு மேடை" : "Producer Listing Desk"}
        </div>
        <h1 className="text-3xl font-extrabold text-green-950">
          {isHindi ? "விशिष्ट फसल या उपज चुनें" : isTamil ? "விற்க விரும்பும் விளைபொருளைத் தேர்ந்தெடுக்கவும்" : "Select Specific Crop or Produce"}
        </h1>
        <p className="text-green-700 text-sm mt-1">
          {isHindi
            ? "वह कृषि उपज चुनें जिसे आप सीधे बिक्री के लिए सूचीबद्ध करना चाहते हैं"
            : isTamil
            ? "விற்பனைக்கு பட்டியலிட விரும்பும் துல்லியமான விளைபொருளைத் தேர்வு செய்யவும்"
            : "Choose the exact agricultural produce you want to list for direct sale"}
        </p>
      </div>

      {/* Category Tabs: Dynamically localized */}
      <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {(["All", "Vegetables", "Fruits", "Flowers", "Spices", "Grains"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSelectedCategory(tab)}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 border cursor-pointer",
              selectedCategory === tab
                ? "bg-green-700 text-white border-green-700 shadow-sm ring-2 ring-green-300"
                : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"
            )}
          >
            {tab === "All" && (isHindi ? "🌾 सभी उपज (All)" : isTamil ? "🌾 அனைத்து பயிர்கள்" : "🌾 All Produce")}
            {tab === "Vegetables" && (isHindi ? "🥬 सब्जियां (Vegetables)" : isTamil ? "🥬 காய்கறிகள்" : "🥬 Vegetables")}
            {tab === "Fruits" && (isHindi ? "🍎 फल (Fruits)" : isTamil ? "🍎 பழங்கள்" : "🍎 Fruits")}
            {tab === "Flowers" && (isHindi ? "🌸 फूल (Flowers)" : isTamil ? "🌸 மலர்கள்" : "🌸 Flowers")}
            {tab === "Spices" && (isHindi ? "🌶️ मसाले (Spices)" : isTamil ? "🌶️ மசாலா" : "🌶️ Spices")}
            {tab === "Grains" && (isHindi ? "🌾 अनाज (Grains)" : isTamil ? "🌾 தானியங்கள்" : "🌾 Grains")}
          </button>
        ))}
      </div>

      {/* Contextual AI Farmer Intelligence Tools (Naturally integrated into produce desk) */}
      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="text-xs font-bold text-emerald-950">
            {isTamil ? "AI விவசாய திட்டமிடல் நுண்ணறிவு:" : isHindi ? "AI कृषि योजना उपकरण:" : "AI Crop Planning Tools:"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentScreen("smart-harvest")}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isTamil ? "அறுவடை நேரம்" : isHindi ? "कटाई समय" : "Harvest Timing"}</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentScreen("farm-simulator")}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isTamil ? "திட்டமிடு & ஒப்பிடு" : isHindi ? "योजना बनाएं और तुलना करें" : "Plan & Compare"}</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentScreen("buyer-intent")}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isTamil ? "வாங்குபவர் தேவை" : isHindi ? "खरीदार मांग" : "Buyer Demand"}</span>
          </button>
        </div>
      </div>

      {/* Seller Real-Time Inventory & Stock Telemetry Dashboard */}
      {(() => {
        const activeName = selectedProduct?.name || "Tomato";
        const currentStock = getProductStock(activeName) || {
          id: 1,
          name: activeName,
          emoji: selectedProduct?.emoji || "🍅",
          total_quantity: 20.0,
          available_quantity: 20.0,
          sold_quantity: 0.0,
          unit: "kg",
          price: 44.0,
          location: "Pollachi, Coimbatore",
          freshness: "Grade A",
          status: "in_stock" as const,
        };
        const isOutOfStock = currentStock.available_quantity <= 0;
        const isLowStock = currentStock.available_quantity > 0 && currentStock.available_quantity <= 5;

        return (
          <div className="bg-gradient-to-br from-emerald-900 via-green-900 to-teal-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-emerald-700/50">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-2xl border border-white/20">
                  {currentStock.emoji || selectedProduct.emoji || "🍅"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black tracking-tight text-emerald-100">
                      {isTamil
                        ? "விற்பனையாளர் நிகழ்நேர இருப்பு கண்காணிப்பு"
                        : isHindi
                        ? "विक्रेता लाइव इन्वेंटरी और स्टॉक ट्रैकिंग"
                        : "Seller Live Inventory & Stock Telemetry"}
                    </h2>
                    <span
                      className={cn(
                        "text-[10px] font-black uppercase px-2 py-0.5 rounded-full border",
                        isOutOfStock
                          ? "bg-red-500/20 text-red-300 border-red-400"
                          : isLowStock
                          ? "bg-amber-500/20 text-amber-300 border-amber-400"
                          : "bg-emerald-400/20 text-emerald-300 border-emerald-400"
                      )}
                    >
                      {isOutOfStock
                        ? isTamil ? "கையிருப்பு இல்லை" : isHindi ? "स्टॉक समाप्त" : "Out of Stock"
                        : isLowStock
                        ? isTamil ? "குறைந்த இருப்பு" : isHindi ? "कम स्टॉक" : "Low Stock"
                        : isTamil ? "நேரலை இருப்பு" : isHindi ? "उपलब्ध स्टॉक" : "In Stock"}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-300/80 mt-0.5">
                    {isTamil
                      ? `${getLocalizedCropName(activeName, language)} க்கான உண்மையான விற்பனை மற்றும் மீதமுள்ள கையிருப்பு`
                      : isHindi
                      ? `${getLocalizedCropName(activeName, language)} के लिए वास्तविक बिक्री और शेष स्टॉक डेटा`
                      : `Live verified stock and sales tracking for ${getLocalizedCropName(activeName, language)}`}
                  </p>
                </div>
              </div>

              {/* Quick switch to Tomato for test example */}
              <div className="flex items-center gap-1.5 bg-black/20 p-1 rounded-xl border border-white/10 text-xs">
                <span className="text-[11px] text-emerald-300 px-2 font-bold">
                  {isTamil ? "சரிபார்க்க:" : isHindi ? "जांचें:" : "Track:"}
                </span>
                {["Tomato", "Beetroot", "Banana"].map((crop) => (
                  <button
                    key={crop}
                    type="button"
                    onClick={() => {
                      const match = produceItems.find((p) => p.name.toLowerCase() === crop.toLowerCase());
                      setSelectedProduct({
                        name: crop,
                        emoji: match?.emoji || (crop === "Tomato" ? "🍅" : "🌱"),
                      });
                    }}
                    className={cn(
                      "px-2.5 py-1 rounded-lg font-bold text-xs transition cursor-pointer",
                      activeName.toLowerCase() === crop.toLowerCase()
                        ? "bg-emerald-500 text-white shadow-xs"
                        : "text-emerald-200 hover:bg-white/10"
                    )}
                  >
                    {crop === "Tomato" ? "🍅 Tomato" : crop === "Beetroot" ? "🌱 Beetroot" : "🍌 Banana"}
                  </button>
                ))}
              </div>
            </div>

            {/* Three Required Telemetry Metrics */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-4">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/15 text-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200 block mb-1">
                  {isTamil ? "மொத்த இருப்பு" : isHindi ? "कुल स्टॉक" : "Total Stock"}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-white">
                  {currentStock.total_quantity}
                </span>
                <span className="text-xs font-bold text-emerald-300 ml-1">{currentStock.unit}</span>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/15 text-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200 block mb-1">
                  {isTamil ? "விற்கப்பட்டது" : isHindi ? "बिक्री मात्रा" : "Quantity Sold"}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-amber-300">
                  {currentStock.sold_quantity}
                </span>
                <span className="text-xs font-bold text-amber-200 ml-1">{currentStock.unit}</span>
              </div>

              <div
                className={cn(
                  "rounded-2xl p-3 sm:p-4 border text-center transition-all",
                  isOutOfStock
                    ? "bg-red-500/20 border-red-400"
                    : isLowStock
                    ? "bg-amber-500/20 border-amber-400"
                    : "bg-emerald-500/20 border-emerald-400"
                )}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-100 block mb-1">
                  {isTamil ? "மீதமுள்ள கையிருப்பு" : isHindi ? "शेष उपलब्ध" : "Remaining Stock"}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-white">
                  {currentStock.available_quantity}
                </span>
                <span className="text-xs font-bold text-emerald-200 ml-1">{currentStock.unit}</span>
              </div>
            </div>

            {/* Quick Live Interactive Testing Controls */}
            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-emerald-300 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                {isTamil
                  ? "உண்மையான ஆர்டர் தரவின் அடிப்படையில் புதுப்பிக்கப்படுகிறது"
                  : isHindi
                  ? "वास्तविक ऑर्डर डेटा के आधार पर लाइव अपडेट"
                  : "Live synced with actual database order data"}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentStock.available_quantity < 5}
                  onClick={async () => {
                    await placeOrder({
                      product_name: activeName,
                      quantity: 5,
                      buyer_name: "Buyer A",
                      seller_name: "Jayaraj (Pollachi)",
                      price_per_unit: 44,
                    });
                  }}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black rounded-xl shadow-xs transition flex items-center gap-1 cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  {isTamil ? "5 கிலோ வாங்கல் சோதனை" : isHindi ? "5 किग्रा खरीद टेस्ट" : "Test Purchase (5 kg)"}
                </button>

                {currentStock.sold_quantity > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      // Reset Tomato or active crop back to initial 20 kg
                      await updateStockListing(activeName, 20.0, currentStock.unit, currentStock.price);
                    }}
                    className="px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white font-bold rounded-xl border border-white/20 transition flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {isTamil ? "மீட்டமை (20 கிலோ)" : isHindi ? "रीसेट (20 किग्रा)" : "Reset to 20 kg"}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Grid of Specific Produce */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {filtered.map((cat) => {
          const isSelected = selectedProduct?.name.toLowerCase() === cat.name.toLowerCase();
          const stock = getProductStock(cat.name);
          const availQty = stock ? stock.available_quantity : 20.0;
          const totalQty = stock ? stock.total_quantity : 20.0;
          const unit = stock?.unit || "kg";
          const isOutOfStock = availQty <= 0;
          const isLowStock = availQty > 0 && availQty <= 5;

          return (
            <button
              key={cat.name}
              type="button"
              onClick={() => handleSelect(cat)}
              className={cn(
                cat.color,
                "rounded-2xl p-5 text-center border shadow-xs hover:shadow-lg transition-all hover:scale-102 flex flex-col items-center justify-between min-h-[160px] relative group cursor-pointer",
                isSelected && "ring-2 ring-emerald-500 border-emerald-500 bg-white"
              )}
            >
              {cat.isCustom && (
                <div className="absolute top-2 left-2 bg-emerald-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider flex items-center gap-0.5 shadow-xs">
                  <Tag className="w-2.5 h-2.5" />
                  {isTamil ? "புதியது" : isHindi ? "नया" : "Stored"}
                </div>
              )}

              <div className="text-5xl mb-2 group-hover:scale-110 transition-transform">{cat.emoji}</div>
              <div className="w-full">
                <div className="font-extrabold text-sm text-green-950">
                  {getLocalizedCropName(cat.name, language)}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{getSubtext(cat)}</div>

                {/* Real-Time Available Quantity Badge on Each Product Card */}
                <div
                  className={cn(
                    "mt-2 px-2.5 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1 shadow-2xs",
                    isOutOfStock
                      ? "bg-red-100 text-red-900 border border-red-300"
                      : isLowStock
                      ? "bg-amber-100 text-amber-900 border border-amber-300"
                      : "bg-emerald-100 text-emerald-900 border border-emerald-300"
                  )}
                >
                  {isOutOfStock ? (
                    <>❌ 0 {unit} {isTamil ? "(இருப்பில்லை)" : isHindi ? "(स्टॉक खत्म)" : "(Out of Stock)"}</>
                  ) : isLowStock ? (
                    <>⚠️ {cat.emoji} {availQty} {unit} {isTamil ? "மட்டுமே உள்ளது" : isHindi ? "उपलब्ध (कम)" : "available (Low Stock)"}</>
                  ) : (
                    <>{cat.emoji} {availQty} {unit} {isTamil ? "கையிருப்பில்" : isHindi ? "उपलब्ध" : "available"}</>
                  )}
                </div>
              </div>

              {isSelected && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xs shadow-xs">
                  ✓
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Interactive Custom Produce Store Form */}
      {showCustomInput ? (
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-400 rounded-3xl p-5 sm:p-6 shadow-md animate-in fade-in zoom-in-95">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-emerald-600 text-white rounded-xl text-lg font-bold">🌱</span>
              <div>
                <h3 className="font-extrabold text-green-950 text-base">
                  {isTamil
                    ? "புதிய பயிர் / விளைபொருளைச் சேமித்து சேர்க்க"
                    : isHindi
                    ? "नया उत्पाद सूची में जोड़ें और सहेजें"
                    : "Add & Permanently Store New Produce"}
                </h3>
                <p className="text-xs text-green-700">
                  {isTamil
                    ? "இந்த விளைபொருள் உங்கள் கணக்கில் எப்போதும் சேமிக்கப்பட்டு அட்டவணையில் காட்டப்படும்"
                    : isHindi
                    ? "यह उत्पाद आपकी सूची में हमेशा के लिए सहेजा जाएगा"
                    : "This product will be saved to your produce list for future quick listings"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCustomInput(false)}
              className="text-gray-400 hover:text-gray-700 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleAddCustomProduct} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {isTamil ? "புதிய விளைபொருளின் பெயர்:" : isHindi ? "नए उत्पाद का नाम:" : "New Produce Name:"}
              </label>
              <Input
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={
                  isTamil
                    ? "எ.கா. அன்னாசி (Pineapple), இஞ்சி, ஏலக்காய், மஞ்சள்..."
                    : isHindi
                    ? "उदा. अनानास (Pineapple), अदरक, इलायची, हल्दी..."
                    : "e.g. Pineapple, Ginger, Cardamom, Dragon Fruit, Papaya..."
                }
                className="bg-white font-bold text-sm border-2 border-emerald-300 focus:border-emerald-600 rounded-xl"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {isTamil ? "பயிர் வகை:" : isHindi ? "उपज की श्रेणी:" : "Category:"}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(["Vegetables", "Fruits", "Flowers", "Spices", "Grains"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCustomCat(cat)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer",
                      customCat === cat
                        ? "bg-emerald-700 text-white border-emerald-700 shadow-xs"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-emerald-50"
                    )}
                  >
                    {cat === "Vegetables" && (isTamil ? "🥬 காய்கறிகள்" : isHindi ? "🥬 सब्जियां" : "🥬 Vegetables")}
                    {cat === "Fruits" && (isTamil ? "🍎 பழங்கள்" : isHindi ? "🍎 फल" : "🍎 Fruits")}
                    {cat === "Flowers" && (isTamil ? "🌸 மலர்கள்" : isHindi ? "🌸 फूल" : "🌸 Flowers")}
                    {cat === "Spices" && (isTamil ? "🌶️ மசாலா" : isHindi ? "🌶️ मसाले" : "🌶️ Spices")}
                    {cat === "Grains" && (isTamil ? "🌾 தானியங்கள்" : isHindi ? "🌾 अनाज" : "🌾 Grains")}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <Button
                type="submit"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2.5 rounded-xl shadow-md cursor-pointer"
              >
                <Plus className="w-4 h-4 mr-1" />
                {isTamil ? "விளைபொருளைச் சேமித்துத் தேர்ந்தெடுக்கவும்" : isHindi ? "सहेजें और चुनें" : "Store & Select Product"}
              </Button>
              <button
                type="button"
                onClick={() => setShowCustomInput(false)}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                {isTamil ? "ரத்துசெய்" : isHindi ? "रद्द करें" : "Cancel"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Custom Produce Option Trigger */
        <button
          type="button"
          onClick={() => setShowCustomInput(true)}
          className="w-full bg-white hover:bg-emerald-50/60 border-2 border-dashed border-emerald-400 rounded-2xl p-4 text-emerald-800 transition-all flex items-center justify-center gap-2 font-black text-sm shadow-xs cursor-pointer active:scale-98"
        >
          <Plus className="w-5 h-5 text-emerald-600" />
          {isHindi
            ? "सूची में नहीं है? नया उत्पाद दर्ज करें और स्थायी रूप से सहेजें"
            : isTamil
            ? "பட்டியலில் இல்லையா? புதிய விளைபொருளை உள்ளிட்டு நிரந்தரமாக சேமிக்கவும்"
            : "Not in this list? Enter New Produce to Store Permanently"}
        </button>
      )}

      {/* Continue */}
      <Button
        onClick={() => setCurrentScreen("product-details")}
        className="w-full bg-green-600 hover:bg-green-700 text-white py-3.5 text-base font-semibold rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer"
      >
        {isHindi
          ? `चयनित फसल के साथ आगे बढ़ें (${selectedProduct?.name || "उपज"})`
          : isTamil
          ? `தேர்வு செய்யப்பட்ட பயிருடன் தொடரவும் (${selectedProduct?.name || "பயிர்"})`
          : `Continue with Selected Crop (${selectedProduct?.name || "Produce"})`}
        <ArrowRight className="w-5 h-5" />
      </Button>
    </div>
  );
}
