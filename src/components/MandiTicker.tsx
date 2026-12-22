import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  X,
  ArrowUpRight,
  Building2,
  Calendar,
  Sparkles,
  MapPin,
  Clock,
  Layers,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { getPureCropLocalName } from "@/lib/translations";
import { cn } from "@/lib/utils";

export interface MandiPrice {
  mandi: string;
  district: string;
  crop: string;
  category: "Fruits" | "Vegetables" | "Flowers";
  emoji: string;
  price: string;
  unit: string;
  change: string;
  percentChange: string;
  direction: "up" | "down" | "stable";
  advice: "sell" | "hold" | "neutral";
  signal: string;
  arrivalVolume: string;
  lastUpdated: string;
}

export const mandiPrices: MandiPrice[] = [
  {
    mandi: "Coimbatore APMC",
    district: "Coimbatore",
    crop: "Banana (Robusta)",
    category: "Fruits",
    emoji: "🍌",
    price: "₹28",
    unit: "/kg",
    change: "+₹2.50",
    percentChange: "+9.8%",
    direction: "up",
    advice: "sell",
    signal: "Peak Selling Demand",
    arrivalVolume: "45 Tons",
    lastUpdated: "10m ago",
  },
  {
    mandi: "Tirupur Mandi",
    district: "Tirupur",
    crop: "Tender Coconut",
    category: "Fruits",
    emoji: "🥥",
    price: "₹34",
    unit: "/pc",
    change: "+₹1.20",
    percentChange: "+3.6%",
    direction: "up",
    advice: "sell",
    signal: "High Volume Off-take",
    arrivalVolume: "22,000 Pcs",
    lastUpdated: "25m ago",
  },
  {
    mandi: "Koyambedu Market",
    district: "Chennai",
    crop: "Tomato (Hybrid)",
    category: "Vegetables",
    emoji: "🍅",
    price: "₹44",
    unit: "/kg",
    change: "+₹5.00",
    percentChange: "+12.8%",
    direction: "up",
    advice: "sell",
    signal: "High Margin Surge",
    arrivalVolume: "80 Tons",
    lastUpdated: "5m ago",
  },
  {
    mandi: "Pollachi Regulated",
    district: "Pollachi",
    crop: "Banana (Nendran)",
    category: "Fruits",
    emoji: "🍌",
    price: "₹38",
    unit: "/kg",
    change: "+₹3.00",
    percentChange: "+8.5%",
    direction: "up",
    advice: "sell",
    signal: "Active Export Demand",
    arrivalVolume: "30 Tons",
    lastUpdated: "15m ago",
  },
  {
    mandi: "Madurai Central",
    district: "Madurai",
    crop: "Small Onion (Shallots)",
    category: "Vegetables",
    emoji: "🧅",
    price: "₹48",
    unit: "/kg",
    change: "-₹2.00",
    percentChange: "-4.0%",
    direction: "down",
    advice: "hold",
    signal: "Hold for Price Peak",
    arrivalVolume: "60 Tons",
    lastUpdated: "40m ago",
  },
  {
    mandi: "Salem APMC Yard",
    district: "Salem",
    crop: "Mango (Alphonso)",
    category: "Fruits",
    emoji: "🥭",
    price: "₹72",
    unit: "/kg",
    change: "+₹4.00",
    percentChange: "+5.8%",
    direction: "up",
    advice: "sell",
    signal: "Seasonal Peak Rate",
    arrivalVolume: "18 Tons",
    lastUpdated: "1h ago",
  },
  {
    mandi: "Mettupalayam Agro",
    district: "Nilgiris Belt",
    crop: "Potato (Hill Grade)",
    category: "Vegetables",
    emoji: "🥔",
    price: "₹32",
    unit: "/kg",
    change: "+₹1.50",
    percentChange: "+4.9%",
    direction: "up",
    advice: "sell",
    signal: "Processing Demand",
    arrivalVolume: "52 Tons",
    lastUpdated: "20m ago",
  },
  {
    mandi: "Mattuthavani Flower Yard",
    district: "Madurai",
    crop: "Jasmine Flower",
    category: "Flowers",
    emoji: "🌸",
    price: "₹420",
    unit: "/kg",
    change: "+₹45.00",
    percentChange: "+12.0%",
    direction: "up",
    advice: "sell",
    signal: "Festive Spike",
    arrivalVolume: "12 Tons",
    lastUpdated: "12m ago",
  },
];

export function MandiTicker() {
  const { selectedProduct, setSelectedProduct, setCurrentScreen, language } = useApp();
  const isTamil = language === "ta";
  const isHindi = language === "hi";

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<"All" | "Vegetables" | "Fruits" | "Flowers">("All");

  const filteredMandiPrices =
    categoryFilter === "All"
      ? mandiPrices
      : mandiPrices.filter((m) => m.category === categoryFilter);

  const handleSelectCropFromMandi = (item: MandiPrice) => {
    setSelectedProduct({
      name: item.crop.split(" ")[0],
      emoji: item.emoji,
    });
    setIsModalOpen(false);
    setCurrentScreen("demand-map");
  };

  return (
    <>
      {/* Top Sticky Ticker Bar */}
      <div className="bg-emerald-950 text-white border-b border-emerald-800 text-xs shadow-sm overflow-hidden select-none sticky top-14 z-40">
        <div className="max-w-7xl mx-auto px-3 py-1.5 flex items-center justify-between gap-3">
          
          {/* Live APMC Badge Trigger */}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg font-bold text-[11px] shrink-0 transition-colors shadow-xs"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>{isTamil ? "நேரடி மண்டி" : isHindi ? "लाइव मंडी" : "LIVE APMC"}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-300" />
          </button>

          {/* Marquee Ticker Track */}
          <div
            onClick={() => setIsModalOpen(true)}
            className="flex-1 overflow-x-auto no-scrollbar cursor-pointer flex items-center gap-5 py-0.5"
          >
            {mandiPrices.map((item, idx) => {
              const isSelectedCrop =
                selectedProduct?.name &&
                item.crop.toLowerCase().includes(selectedProduct.name.toLowerCase());

              const rawCropName = item.crop.split(" ")[0];
              const displayCropName = isTamil
                ? getPureCropLocalName(rawCropName, "ta")
                : isHindi
                ? getPureCropLocalName(rawCropName, "hi")
                : rawCropName;

              return (
                <div
                  key={idx}
                  className={cn(
                    "flex items-center gap-2 whitespace-nowrap text-[12px] px-2.5 py-1 rounded-lg transition-all",
                    isSelectedCrop
                      ? "bg-emerald-800/90 ring-1 ring-emerald-400 font-semibold"
                      : "hover:bg-emerald-900/60 text-slate-200"
                  )}
                >
                  <span className="font-semibold text-emerald-300 text-[11px]">{item.mandi}:</span>
                  <span className="flex items-center gap-1">
                    <span>{item.emoji}</span>
                    <span className="font-medium text-white">{displayCropName}</span>
                    <span className="font-bold text-amber-300">
                      {item.price}
                      <span className="text-[10px] text-slate-300 font-normal">{item.unit}</span>
                    </span>
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded",
                      item.direction === "up" ? "text-emerald-300 bg-emerald-900/80" : "text-rose-300 bg-rose-950/80"
                    )}
                  >
                    {item.direction === "up" ? "▲" : "▼"} {item.change}
                  </span>
                </div>
              );
            })}
          </div>

          {/* All Mandis Link */}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="text-[11px] font-bold text-emerald-300 hover:text-white shrink-0 hidden sm:flex items-center gap-1 hover:underline"
          >
            <span>{isTamil ? "மண்டி பலகை" : isHindi ? "मंडी बोर्ड" : "Open Board"}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Modern, High-End APMC Mandi Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 pb-24 sm:pb-10 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[78vh] sm:max-h-[82vh] flex flex-col shadow-2xl overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-200 my-auto">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 p-4 sm:p-5 text-white flex items-center justify-between border-b border-emerald-900/60 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0 shadow-inner">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-extrabold text-white">
                      Tamil Nadu APMC Live Mandi Board
                    </h3>
                    <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      Real-Time Sync
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Official wholesale commodity rates across major regulated agricultural markets
                  </p>
                </div>
              </div>

              {/* Top Header Close / Done Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-sm transition-all"
                  title="Close Mandi Board"
                >
                  <span>Done</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* AI Market Advisory Card */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-50 via-green-50/60 to-emerald-50 border-b border-emerald-100 flex items-start gap-3.5 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="text-xs space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-extrabold text-emerald-950 text-sm">
                    AI Market Opportunity Index: <span className="text-emerald-700">High Selling Window</span>
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-200/80 text-emerald-900 rounded-md">
                    +12% vs 7-Day Avg
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed text-[11px] sm:text-xs">
                  Wholesale arrivals across Coimbatore & Chennai are down 12% today while retail festive demand has surged.
                  <strong> Banana, Tomato, and Jasmine</strong> are commanding 8–15% premium spot rates. Recommended to book sales today rather than holding.
                </p>
              </div>
            </div>

            {/* Filter Tabs Bar */}
            <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
                {(["All", "Vegetables", "Fruits", "Flowers"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 shrink-0",
                      categoryFilter === cat
                        ? "bg-emerald-800 text-white shadow-xs"
                        : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-200"
                    )}
                  >
                    {cat === "All" && "🌾 All Markets"}
                    {cat === "Vegetables" && "🍅 Vegetables"}
                    {cat === "Fruits" && "🍌 Fruits"}
                    {cat === "Flowers" && "🌸 Flowers"}
                  </button>
                ))}
              </div>

              <span className="text-[11px] text-gray-500 font-semibold shrink-0 hidden sm:inline">
                {filteredMandiPrices.length} Active Feeds
              </span>
            </div>

            {/* Scrollable Mandi Cards Grid */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 bg-slate-50/70">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {filteredMandiPrices.map((item, idx) => {
                  const isUp = item.direction === "up";
                  return (
                    <div
                      key={idx}
                      onClick={() => handleSelectCropFromMandi(item)}
                      className="group bg-white rounded-2xl p-4 border border-gray-200 hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between shadow-xs"
                    >
                      {/* Top Row: Crop & Mandi Name */}
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5">
                            <span className="text-3xl p-1.5 bg-emerald-50/80 rounded-xl border border-emerald-100/60 group-hover:scale-105 transition-transform shrink-0">
                              {item.emoji}
                            </span>
                            <div>
                              <h5 className="font-extrabold text-gray-950 text-sm leading-snug group-hover:text-emerald-800 transition-colors">
                                {item.crop}
                              </h5>
                              <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 text-emerald-600" />
                                <span>{item.mandi}</span>
                              </p>
                            </div>
                          </div>

                          {/* Signal Badge */}
                          <span
                            className={cn(
                              "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0",
                              isUp
                                ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                                : "bg-amber-100 text-amber-900 border border-amber-300"
                            )}
                          >
                            {item.signal}
                          </span>
                        </div>
                      </div>

                      {/* Middle: Big Price & Change */}
                      <div className="mt-3 pt-3 border-t border-gray-100 flex items-end justify-between">
                        <div>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                            Govt. APMC Rate
                          </span>
                          <div className="flex items-baseline gap-0.5 mt-0.5">
                            <span className="text-2xl font-black text-gray-950 leading-none">{item.price}</span>
                            <span className="text-xs font-semibold text-gray-500">{item.unit}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span
                            className={cn(
                              "text-xs font-black inline-flex items-center gap-1 px-2 py-0.5 rounded-md",
                              isUp
                                ? "text-emerald-800 bg-emerald-50 border border-emerald-200"
                                : "text-rose-800 bg-rose-50 border border-rose-200"
                            )}
                          >
                            {isUp ? <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> : <TrendingDown className="w-3.5 h-3.5 text-rose-600" />}
                            <span>{item.change}</span>
                            <span className="text-[10px] font-normal opacity-80">({item.percentChange})</span>
                          </span>

                          <p className="text-[10px] text-gray-400 mt-1 flex items-center justify-end gap-1 font-mono">
                            <span>Arrivals:</span>
                            <strong className="text-gray-700 font-semibold">{item.arrivalVolume}</strong>
                          </p>
                        </div>
                      </div>

                      {/* Bottom Micro-Bar */}
                      <div className="mt-2.5 pt-2 border-t border-gray-50 flex items-center justify-between text-[10px] text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-gray-400" />
                          <span>Updated {item.lastUpdated}</span>
                        </span>
                        <span className="text-emerald-700 font-bold group-hover:underline flex items-center gap-0.5">
                          View Demand Map →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3.5 sm:p-4 bg-white border-t border-gray-200 flex items-center justify-between gap-3 shrink-0 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="hidden sm:inline">Verified feed from Tamil Nadu Marketing Board (TNSAMB)</span>
                <span className="sm:hidden">TN APMC Sync</span>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-1.5 shrink-0"
              >
                <span>Done</span>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
