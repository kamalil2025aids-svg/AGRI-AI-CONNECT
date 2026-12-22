import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import {
  MapPin,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Calendar,
  AlertCircle,
  Building2,
  DollarSign,
  Info,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getCropMarketIntelligence, DistrictDemand } from "@/lib/cropUtils";
import { getPureCropLocalName, getLocalizedCropName } from "@/lib/translations";

export interface ClassifiedCrop {
  name: string;
  emoji: string;
  category: "Vegetables" | "Fruits" | "Flowers";
}

export const classifiedCrops: ClassifiedCrop[] = [
  // Vegetables (காய்கறிகள்)
  { name: "Beetroot", emoji: "🌱", category: "Vegetables" },
  { name: "Tomato", emoji: "🍅", category: "Vegetables" },
  { name: "Potato", emoji: "🥔", category: "Vegetables" },
  { name: "Onion", emoji: "🧅", category: "Vegetables" },
  { name: "Carrot", emoji: "🥕", category: "Vegetables" },
  { name: "Brinjal", emoji: "🍆", category: "Vegetables" },
  { name: "Leafy Greens (Keerai)", emoji: "🥬", category: "Vegetables" },
  // Fruits (பழங்கள்)
  { name: "Banana", emoji: "🍌", category: "Fruits" },
  { name: "Apple", emoji: "🍎", category: "Fruits" },
  { name: "Mango", emoji: "🥭", category: "Fruits" },
  { name: "Coconut", emoji: "🥥", category: "Fruits" },
  { name: "Pomegranate", emoji: "🍎", category: "Fruits" },
  { name: "Grapes", emoji: "🍇", category: "Fruits" },
  // Flowers (மலர்கள்)
  { name: "Jasmine Flower", emoji: "🌸", category: "Flowers" },
];

export function DemandMap() {
  const { setCurrentScreen, selectedProduct, setSelectedProduct, language } = useApp();
  const isTamil = language === "ta";
  const isHindi = language === "hi";

  const [product, setProduct] = useState(selectedProduct?.name || "Beetroot");
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictDemand | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<"All" | "Vegetables" | "Fruits" | "Flowers">("All");

  const filteredCrops =
    categoryFilter === "All"
      ? classifiedCrops
      : classifiedCrops.filter((c) => c.category === categoryFilter);

  const handleSelectProduct = (newCrop: string) => {
    setProduct(newCrop);
    setSelectedDistrict(null);

    // Sync with global app context so other screens adapt
    const matched = classifiedCrops.find((c) => c.name.toLowerCase() === newCrop.toLowerCase());
    setSelectedProduct({
      name: newCrop,
      emoji: matched?.emoji || selectedProduct.emoji || "🌾",
      imageUrl: selectedProduct.imageUrl,
    });
  };

  const intelligence = getCropMarketIntelligence(product);
  const activeDistrict = selectedDistrict || intelligence.districts[0];

  const getDistrictDemandLabel = (d: string) => {
    const dl = d.toLowerCase();
    if (dl.includes("very high")) return isTamil ? "மிக அதிகம்" : isHindi ? "अत्यधिक" : "Very High";
    if (dl.includes("high")) return isTamil ? "அதிகம்" : isHindi ? "अधिक" : "High";
    if (dl.includes("medium")) return isTamil ? "மிதமானது" : isHindi ? "मध्यम" : "Medium";
    return isTamil ? "குறைவு" : isHindi ? "कम" : "Low";
  };

  const getTimingActionLabel = (act: string) => {
    if (act.toLowerCase().includes("sell today")) return isTamil ? "இன்றே விற்கவும்" : isHindi ? "आज ही बेचें" : "Sell Today";
    if (act.toLowerCase().includes("hold")) return isTamil ? "2 நாட்கள் காத்திருக்கவும்" : isHindi ? "2 दिन रुकें" : act;
    return act;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-8 border border-green-100">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              {isTamil ? "நேரடி மண்டி புவிசார் நுண்ணறிவு" : isHindi ? "रीयल-टाइम मंडी भू-खुफिया" : "Real-Time Mandi Geo-Intelligence"}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-green-950 flex items-center gap-2">
              <span>{isTamil ? "AI மண்டல தேவை வரைபடம்" : isHindi ? "AI क्षेत्रीय मांग मानचित्र" : "AI Regional Demand Map"}</span>
              <span className="text-2xl">{intelligence.emoji}</span>
            </h1>
            <p className="text-xs sm:text-sm text-green-700 mt-0.5">
              {isTamil 
                ? "தமிழ்நாடு மாவட்டங்களின் நேரடி நுகர்வு வெப்ப வரைபடம், வரத்து அளவு மற்றும் விலை விபரங்கள்"
                : isHindi
                ? "तमिलनाडु के जिलों में लाइव खपत हीटमैप, आवक मात्रा और मूल्य लाभ"
                : "Live consumption heatmaps, arrival volumes, and price premiums across Tamil Nadu districts"}
            </p>
          </div>

          {/* Grouped Product Dropdown */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider hidden sm:inline">
              {isTamil ? "பயிர்:" : isHindi ? "फसल:" : "Crop:"}
            </label>
            <select
              value={product}
              onChange={(e) => handleSelectProduct(e.target.value)}
              className="bg-green-50 border-2 border-green-300 rounded-xl px-4 py-2.5 text-sm font-bold text-green-950 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <optgroup label={isTamil ? "🥬 காய்கறிகள் (Vegetables)" : isHindi ? "🥬 सब्जियां (Vegetables)" : "🥬 Vegetables"}>
                <option value="Beetroot">🌱 {getLocalizedCropName("Beetroot", language)}</option>
                <option value="Tomato">🍅 {getLocalizedCropName("Tomato", language)}</option>
                <option value="Potato">🥔 {getLocalizedCropName("Potato", language)}</option>
                <option value="Onion">🧅 {getLocalizedCropName("Onion", language)}</option>
                <option value="Carrot">🥕 {getLocalizedCropName("Carrot", language)}</option>
                <option value="Brinjal">🍆 {getLocalizedCropName("Brinjal", language)}</option>
                <option value="Leafy Greens (Keerai)">🥬 {getLocalizedCropName("Leafy Greens (Keerai)", language)}</option>
              </optgroup>
              <optgroup label={isTamil ? "🍎 பழங்கள் (Fruits)" : isHindi ? "🍎 फल (Fruits)" : "🍎 Fruits"}>
                <option value="Banana">🍌 {getLocalizedCropName("Banana", language)}</option>
                <option value="Apple">🍎 {getLocalizedCropName("Apple", language)}</option>
                <option value="Mango">🥭 {getLocalizedCropName("Mango", language)}</option>
                <option value="Coconut">🥥 {getLocalizedCropName("Coconut", language)}</option>
                <option value="Pomegranate">🍎 {getLocalizedCropName("Pomegranate", language)}</option>
                <option value="Grapes">🍇 {getLocalizedCropName("Grapes", language)}</option>
              </optgroup>
              <optgroup label={isTamil ? "🌸 மலர்கள் (Flowers)" : isHindi ? "🌸 फूल (Flowers)" : "🌸 Flowers"}>
                <option value="Jasmine Flower">🌸 {getLocalizedCropName("Jasmine Flower", language)}</option>
              </optgroup>
            </select>
          </div>
        </div>

        {/* Category Classification Tabs */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-green-600" />
              {isTamil ? "வகை வாரியாக வடிகட்டவும்:" : isHindi ? "श्रेणी के अनुसार फ़िल्टर करें:" : "Filter by Category:"}
            </span>
            <span className="text-[11px] text-gray-500">
              {isTamil ? `காட்டப்படும் பயிர்கள்: ` : isHindi ? `कुल फसलें: ` : `Showing `}
              <span className="font-bold text-green-900">{filteredCrops.length}</span>
              {isTamil ? " வகைகள்" : isHindi ? " प्रकार" : " crops"}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {(["All", "Vegetables", "Fruits", "Flowers"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer",
                  categoryFilter === cat
                    ? "bg-green-700 text-white shadow-sm ring-2 ring-green-300"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                )}
              >
                {cat === "All" && (isTamil ? "🌾 அனைத்தும்" : isHindi ? "🌾 सभी" : "🌾 All")}
                {cat === "Vegetables" && (isTamil ? "🥬 காய்கறிகள்" : isHindi ? "🥬 सब्जियां" : "🥬 Vegetables")}
                {cat === "Fruits" && (isTamil ? "🍎 பழங்கள்" : isHindi ? "🍎 फल" : "🍎 Fruits")}
                {cat === "Flowers" && (isTamil ? "🌸 மலர்கள்" : isHindi ? "🌸 फूल" : "🌸 Flowers")}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Crop Selector Pills */}
        <div className="mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {filteredCrops.map((crop) => (
              <button
                key={crop.name}
                type="button"
                onClick={() => handleSelectProduct(crop.name)}
                className={cn(
                  "px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 shrink-0 border cursor-pointer",
                  product.toLowerCase().includes(crop.name.toLowerCase().split(" ")[0])
                    ? "bg-green-600 text-white border-green-600 shadow-sm ring-2 ring-green-300"
                    : "bg-white text-gray-800 border-gray-200 hover:border-green-300 hover:bg-green-50/50"
                )}
              >
                <span>{crop.emoji}</span>
                <span>{getLocalizedCropName(crop.name, language)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Map Grid Container */}
        <div className="bg-gradient-to-br from-green-50/80 to-emerald-50/50 rounded-2xl p-5 sm:p-6 mb-6 border border-green-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-700" />
              <h3 className="font-bold text-green-950 text-base">
                {isTamil
                  ? `தமிழ்நாடு மாவட்ட வாரியான தேவை நிலை · ${getPureCropLocalName(intelligence.cropName, "ta")}`
                  : isHindi
                  ? `तमिलनाडु जिलावार मांग स्थिति · ${getPureCropLocalName(intelligence.cropName, "hi")}`
                  : `Tamil Nadu Districts Demand Status · ${intelligence.cropName}`} {intelligence.emoji}
              </h3>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
              {isTamil ? "நேரடி மண்டி தகவல்கள்" : isHindi ? "लाइव मंडी अपडेट" : "Live Mandi Updates"}
            </span>
          </div>

          {/* District Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {intelligence.districts.map((district, idx) => {
              const isSelected = activeDistrict.name === district.name;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedDistrict(district)}
                  className={cn(
                    "bg-white rounded-xl p-3 text-left transition-all border shadow-sm relative overflow-hidden group cursor-pointer",
                    isSelected
                      ? "ring-2 ring-emerald-500 border-emerald-500 shadow-md bg-emerald-50/30"
                      : "border-gray-200 hover:border-emerald-300 hover:shadow"
                  )}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-sm text-gray-900 group-hover:text-emerald-800">
                      {district.name}
                    </span>
                    <div className={cn("w-2.5 h-2.5 rounded-full shrink-0", district.color)}></div>
                  </div>

                  <div className="flex items-center justify-between mt-1">
                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-md", district.badgeClass)}>
                      {getDistrictDemandLabel(district.demand)}
                    </span>
                    <span className="text-xs font-bold text-gray-900">{district.price}</span>
                  </div>

                  <p className="text-[10px] text-gray-400 mt-1.5 flex items-center justify-between">
                    <span>{isTamil ? "வரத்து:" : isHindi ? "आवक:" : "Arrivals:"}</span>
                    <span className="font-mono text-gray-600 font-semibold">{district.volume}</span>
                  </p>
                </button>
              );
            })}
          </div>

          {/* Color Code Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-5 pt-4 border-t border-green-200/80 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 bg-red-500 rounded-full shadow-xs"></div>
              <span className="font-bold text-red-900">
                {isTamil ? "மிக அதிக தேவை" : isHindi ? "अत्यधिक मांग" : "Very High Demand"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 bg-orange-500 rounded-full shadow-xs"></div>
              <span className="font-bold text-orange-900">
                {isTamil ? "அதிக தேவை" : isHindi ? "अधिक मांग" : "High Demand"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 bg-yellow-500 rounded-full shadow-xs"></div>
              <span className="font-bold text-yellow-900">
                {isTamil ? "மிதமான தேவை" : isHindi ? "मध्यम मांग" : "Medium Demand"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 bg-green-500 rounded-full shadow-xs"></div>
              <span className="font-bold text-green-900">
                {isTamil ? "குறைவு / நிலையானது" : isHindi ? "कम / स्थिर" : "Low / Stable"}
              </span>
            </div>
          </div>
        </div>

        {/* Selected District Spotlight Bar */}
        {activeDistrict && (
          <div className="bg-slate-900 text-white rounded-2xl p-4 mb-6 shadow-md border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-lg">
                📍
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-white">
                    {isTamil 
                      ? `${activeDistrict.name} சந்தை சிறப்பம்சங்கள்` 
                      : isHindi 
                      ? `${activeDistrict.name} बाज़ार मुख्य विशेषताएं` 
                      : `${activeDistrict.name} Market Spotlight`}
                  </h4>
                  <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full uppercase", activeDistrict.badgeClass)}>
                    {getDistrictDemandLabel(activeDistrict.demand)}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  {isTamil ? "இன்றைய மொத்த விலை:" : isHindi ? "आज का थोक भाव:" : "Today's Wholesale Rate:"}{" "}
                  <span className="font-bold text-emerald-400">{activeDistrict.price}</span> ·{" "}
                  {isTamil ? "தினசரி வரத்து:" : isHindi ? "दैनिक आवक:" : "Daily Volume:"}{" "}
                  <span className="font-bold text-slate-200">{activeDistrict.volume}</span>
                </p>
              </div>
            </div>

            <div className="text-right sm:border-l sm:border-slate-800 sm:pl-4">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                {isTamil ? "பரிந்துரைக்கப்படும் நேரம்" : isHindi ? "अनुशंसित समय" : "Recommended Timing"}
              </span>
              <span className="text-xs font-bold text-amber-300">
                {getTimingActionLabel(intelligence.action)}
              </span>
            </div>
          </div>
        )}

        {/* DYNAMIC AI RECOMMENDATION BOX (Unique per crop!) */}
        <div className="bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-50 border-2 border-amber-300 rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🤖</span>
              <h3 className="font-extrabold text-amber-950 text-base">
                {isTamil
                  ? `AI சந்தை & லாப நுண்ணறிவு: ${getPureCropLocalName(intelligence.cropName, "ta")} யுக்திப் பரிந்துரை`
                  : isHindi
                  ? `AI बाज़ार और लाभ खुफिया: ${getPureCropLocalName(intelligence.cropName, "hi")} रणनीतिक सिफारिश`
                  : `AI Market & Profit Intelligence: Recommendation for ${intelligence.cropName}`} {intelligence.emoji}
              </h3>
            </div>
            <span className="text-xs font-black px-3 py-1 bg-amber-400 text-amber-950 rounded-full shadow-xs">
              {getTimingActionLabel(intelligence.action)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <div className="bg-white/80 p-3 rounded-xl border border-amber-200">
              <p className="text-[11px] text-gray-500 font-semibold uppercase">
                {isTamil ? "இன்றைய சிறந்த சந்தை" : isHindi ? "आज का सर्वश्रेष्ठ बाज़ार" : "Best Market Today"}
              </p>
              <p className="text-base font-extrabold text-amber-950 mt-0.5">{intelligence.bestMarket}</p>
              <p className="text-xs font-bold text-emerald-700 mt-0.5">
                {intelligence.marketRate} <span className="text-[10px] font-normal text-gray-500">({intelligence.priceDelta})</span>
              </p>
            </div>

            <div className="bg-white/80 p-3 rounded-xl border border-amber-200">
              <p className="text-[11px] text-gray-500 font-semibold uppercase">
                {isTamil ? "கூடுதல் லாப வாய்ப்பு" : isHindi ? "संभावित अतिरिक्त लाभ" : "Potential Extra Profit"}
              </p>
              <p className="text-2xl font-black text-emerald-700 mt-0.5">{intelligence.extraProfit}</p>
              <p className="text-[11px] text-gray-600 mt-0.5">
                {isTamil ? "உள்ளூர் இடைத்தரகர்களை விட கூடுதல்" : isHindi ? "स्थानीय बिचौलियों की तुलना में" : "Compared to local farm-gate brokers"}
              </p>
            </div>

            <div className="bg-white/80 p-3 rounded-xl border border-amber-200">
              <p className="text-[11px] text-gray-500 font-semibold uppercase">
                {isTamil ? "தேவை போக்கு" : isHindi ? "मांग का रुझान" : "Demand Trend"}
              </p>
              <p className="text-2xl font-black text-amber-700 mt-0.5">{intelligence.demandIncrease}</p>
              <p className="text-[11px] text-gray-600 mt-0.5">
                {isTamil ? "மண்டல நுகர்வு குறியீடு" : isHindi ? "क्षेत्रीय खपत सूचकांक" : "Regional consumption index"}
              </p>
            </div>
          </div>

          {/* Strategic Reason */}
          <div className="bg-white/90 rounded-xl p-3.5 border border-amber-200 space-y-2">
            <div>
              <span className="text-xs font-bold text-amber-950 block">
                {isTamil ? "சந்தை நிலவரம் & காரணம்:" : isHindi ? "बाज़ार की स्थिति और कारण:" : "Market Driver & Why:"}
              </span>
              <p className="text-xs text-gray-800 leading-relaxed mt-0.5">{intelligence.reason}</p>
            </div>

            <div className="pt-2 border-t border-amber-100 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-gray-500">
                {isTamil ? "முக்கிய காரணிகள்:" : isHindi ? "प्रमुख कारक:" : "Key Catalysts:"}
              </span>
              {intelligence.topReasons.map((r, i) => (
                <span
                  key={i}
                  className="text-[11px] font-semibold bg-amber-100/80 text-amber-900 px-2 py-0.5 rounded-md"
                >
                  ✓ {r}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            type="button"
            onClick={() => setCurrentScreen("demand-forecast")}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3.5 text-base font-semibold rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            {isTamil 
              ? `5-நாள் தேவை முன்னறிவிப்பைக் காண்க (${getPureCropLocalName(intelligence.cropName, "ta")})`
              : isHindi
              ? `5-दिवसीय मांग पूर्वानुमान देखें (${getPureCropLocalName(intelligence.cropName, "hi")})`
              : `View 5-Day Demand Forecast (${intelligence.cropName})`}
          </Button>

          <Button
            type="button"
            onClick={() => setCurrentScreen("add-product")}
            className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 py-3.5 text-base font-semibold rounded-xl flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            {isTamil 
              ? `${intelligence.bestMarket.split(" ")[0]} சந்தையில் விளைபொருளைப் பட்டியலிடுக`
              : isHindi
              ? `${intelligence.bestMarket.split(" ")[0]} मंडी में उपज सूचीबद्ध करें`
              : `List Produce in Best Market (${intelligence.bestMarket.split(" ")[0]})`}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
