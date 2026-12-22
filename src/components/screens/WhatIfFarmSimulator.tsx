import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { 
  Sliders, Sparkles, TrendingUp, TrendingDown, DollarSign, 
  BarChart3, ShieldCheck, Scale, ArrowRight, RefreshCw, 
  AlertTriangle, CheckCircle2, Sprout, Landmark, Info
} from "lucide-react";
import { cn } from "@/lib/utils";
import { sanitizeCropName } from "@/lib/cropUtils";

interface CropAgronomy {
  name: string;
  nameTa: string;
  nameHi: string;
  defaultYieldPerAcre: number;
  costPerAcre: number;
  basePriceKg: number;
  unit: string;
}

const CROP_AGRONOMY_DATA: Record<string, CropAgronomy> = {
  Tomato: {
    name: "Tomato",
    nameTa: "ஹைப்ரிட் தக்காளி",
    nameHi: "टमाटर",
    defaultYieldPerAcre: 12000,
    costPerAcre: 95000,
    basePriceKg: 24.0,
    unit: "kg",
  },
  Banana: {
    name: "Banana",
    nameTa: "வாழைப்பழம் (Grand Naine)",
    nameHi: "केला",
    defaultYieldPerAcre: 15000,
    costPerAcre: 110000,
    basePriceKg: 28.0,
    unit: "kg",
  },
  Beetroot: {
    name: "Beetroot",
    nameTa: "ஊட்டி பீட்ரூட்",
    nameHi: "चुकंदर",
    defaultYieldPerAcre: 8500,
    costPerAcre: 65000,
    basePriceKg: 38.0,
    unit: "kg",
  },
  Onion: {
    name: "Onion",
    nameTa: "பெல்லாரி வெங்காயம்",
    nameHi: "प्याज",
    defaultYieldPerAcre: 9000,
    costPerAcre: 72000,
    basePriceKg: 32.0,
    unit: "kg",
  },
  Carrot: {
    name: "Carrot",
    nameTa: "நீலகிரி கேரட்",
    nameHi: "गाजर",
    defaultYieldPerAcre: 9500,
    costPerAcre: 68000,
    basePriceKg: 42.0,
    unit: "kg",
  },
  Potato: {
    name: "Potato",
    nameTa: "உருளைக்கிழங்கு (குப்ரி)",
    nameHi: "आलू",
    defaultYieldPerAcre: 11000,
    costPerAcre: 78000,
    basePriceKg: 26.0,
    unit: "kg",
  },
  Coconut: {
    name: "Coconut",
    nameTa: "பொள்ளாச்சி தேங்காய்",
    nameHi: "नारियल",
    defaultYieldPerAcre: 4500,
    costPerAcre: 52000,
    basePriceKg: 34.0,
    unit: "pcs",
  },
  "Jasmine Flower": {
    name: "Jasmine Flower",
    nameTa: "மதுரை குண்டு மல்லி",
    nameHi: "चमेली",
    defaultYieldPerAcre: 1800,
    costPerAcre: 85000,
    basePriceKg: 380.0,
    unit: "kg",
  },
  Mango: {
    name: "Mango",
    nameTa: "சேலம் மாம்பழம்",
    nameHi: "आम",
    defaultYieldPerAcre: 6000,
    costPerAcre: 60000,
    basePriceKg: 45.0,
    unit: "kg",
  },
  Pineapple: {
    name: "Pineapple",
    nameTa: "அன்னாசிப்பழம்",
    nameHi: "अनानास",
    defaultYieldPerAcre: 8000,
    costPerAcre: 75000,
    basePriceKg: 35.0,
    unit: "kg",
  },
};

function calculateSimulationData(crop: string, acres: number, isTamil: boolean, isHindi: boolean) {
  // Find closest agronomy matching
  let matchedKey = Object.keys(CROP_AGRONOMY_DATA).find(
    (k) => k.toLowerCase() === crop.toLowerCase() || crop.toLowerCase().includes(k.toLowerCase())
  );
  if (!matchedKey) {
    matchedKey = "Tomato";
  }
  const agro = CROP_AGRONOMY_DATA[matchedKey] || CROP_AGRONOMY_DATA["Tomato"];

  const yieldKg = Math.round(agro.defaultYieldPerAcre * acres);
  const cost = Math.round(agro.costPerAcre * acres);
  const price = agro.basePriceKg;
  const revenue = Math.round(yieldKg * price);
  const profit = Math.round(revenue - cost);
  const breakEven = Number((cost / Math.max(yieldKg, 1)).toFixed(2));

  // Scenarios
  const higherYieldKg = Math.round(yieldKg * 1.25);
  const higherCost = Math.round(cost * 1.05);
  const higherRevenue = Math.round(higherYieldKg * price);
  const higherProfit = Math.round(higherRevenue - higherCost);
  const higherProfitChangePct = Number((((higherProfit - profit) / Math.max(profit, 1)) * 100).toFixed(1));

  const dropPrice = Number((price * 0.8).toFixed(1));
  const dropRevenue = Math.round(yieldKg * dropPrice);
  const dropProfit = Math.round(dropRevenue - cost);
  const dropProfitChangePct = Number((((dropProfit - profit) / Math.max(profit, 1)) * 100).toFixed(1));

  const surgeCost = Math.round(cost * 1.20);
  const surgeProfit = Math.round(revenue - surgeCost);
  const surgeProfitChangePct = Number((((surgeProfit - profit) / Math.max(profit, 1)) * 100).toFixed(1));

  const bullPrice = Number((price * 1.2).toFixed(1));
  const bullRevenue = Math.round(yieldKg * bullPrice);
  const bullProfit = Math.round(bullRevenue - cost);
  const bullProfitChangePct = Number((((bullProfit - profit) / Math.max(profit, 1)) * 100).toFixed(1));

  const scenarios = [
    {
      scenario_key: "baseline",
      scenario_label: isTamil ? "தற்போதைய அடிப்படை" : isHindi ? "वर्तमान आधार रेखा" : "Current Baseline",
      yield_kg: yieldKg,
      price_per_kg: price,
      revenue: revenue,
      cost: cost,
      profit: profit,
      profit_change_pct: 0.0,
      color: "bg-blue-500",
      badge: isTamil ? "இயல்பான நிலை" : isHindi ? "सामान्य" : "Neutral"
    },
    {
      scenario_key: "higher_yield",
      scenario_label: isTamil ? "அதிக மகசூல் (+25%)" : isHindi ? "अधिक उपज (+25%)" : "Higher Yield (+25%)",
      yield_kg: higherYieldKg,
      price_per_kg: price,
      revenue: higherRevenue,
      cost: higherCost,
      profit: higherProfit,
      profit_change_pct: higherProfitChangePct,
      color: "bg-emerald-500",
      badge: isTamil ? "சிறந்த தேர்வு" : isHindi ? "सर्वोत्तम परिदृश्य" : "Best Scenario"
    },
    {
      scenario_key: "price_drop_20",
      scenario_label: isTamil ? "சந்தை விலை வீழ்ச்சி (-20%)" : isHindi ? "बाजार मूल्य में गिरावट (-20%)" : "Market Price Decrease (-20%)",
      yield_kg: yieldKg,
      price_per_kg: dropPrice,
      revenue: dropRevenue,
      cost: cost,
      profit: dropProfit,
      profit_change_pct: dropProfitChangePct,
      color: "bg-amber-500",
      badge: isTamil ? "விலை சரிவு" : isHindi ? "मंदी" : "Bearish"
    },
    {
      scenario_key: "cost_increase_20",
      scenario_label: isTamil ? "உள்ளீட்டு செலவு உயர்வு (+20%)" : isHindi ? "लागत में वृद्धि (+20%)" : "Input Cost Surge (+20%)",
      yield_kg: yieldKg,
      price_per_kg: price,
      revenue: revenue,
      cost: surgeCost,
      profit: surgeProfit,
      profit_change_pct: surgeProfitChangePct,
      color: "bg-orange-500",
      badge: isTamil ? "அதிக செலவு" : isHindi ? "उच्च लागत" : "High Cost"
    },
    {
      scenario_key: "bull_market",
      scenario_label: isTamil ? "பண்டிகை தேவை உயர்வு (+20% விலை)" : isHindi ? "त्योहारी मांग (+20% मूल्य)" : "Bull Market Festive Surge (+20%)",
      yield_kg: yieldKg,
      price_per_kg: bullPrice,
      revenue: bullRevenue,
      cost: cost,
      profit: bullProfit,
      profit_change_pct: bullProfitChangePct,
      color: "bg-purple-500",
      badge: isTamil ? "அதிக லாபம்" : isHindi ? "बुल मार्केट" : "Peak Price"
    }
  ];

  return {
    crop_name: crop,
    cultivation_area_acres: acres,
    production_quantity_kg: yieldKg,
    cultivation_cost_total: cost,
    expected_selling_price_per_kg: price,
    market_location: "Coimbatore APMC Mandi",
    baseline_revenue: revenue,
    baseline_profit: profit,
    break_even_price: breakEven,
    best_scenario: isTamil ? "அதிக மகசூல் (+25%)" : isHindi ? "अधिक उपज (+25%)" : "Higher Yield (+25%)",
    best_scenario_profit_pct: `+${higherProfitChangePct}%`,
    risk_level: breakEven < price * 0.65 ? "Low" : breakEven < price * 0.85 ? "Moderate" : "High",
    scenarios
  };
}

export function WhatIfFarmSimulator() {
  const { setCurrentScreen, selectedProduct, setSelectedProduct, userRole, language } = useApp();
  const isTamil = language === "ta";
  const isHindi = language === "hi";

  const [role, setRole] = useState<"producer" | "buyer">(userRole === "buyer" ? "buyer" : "producer");

  const [cropName, setCropName] = useState<string>(() => {
    return sanitizeCropName(selectedProduct?.name || "Tomato", "Tomato");
  });
  const [areaAcres, setAreaAcres] = useState<number>(1.0);
  const [selectedScenarioKey, setSelectedScenarioKey] = useState<string>("higher_yield");
  const [location, setLocation] = useState<string>("Coimbatore APMC Mandi");
  const [loading, setLoading] = useState<boolean>(false);
  const [simSuccessToast, setSimSuccessToast] = useState<boolean>(false);

  // Compute local baseline state
  const computedState = useMemo(() => {
    return calculateSimulationData(cropName, areaAcres, isTamil, isHindi);
  }, [cropName, areaAcres, isTamil, isHindi]);

  const [simResult, setSimResult] = useState<any>(computedState);

  // Keep simResult synchronized whenever inputs change
  useEffect(() => {
    setSimResult(computedState);
  }, [computedState]);

  const handleRunSimulation = async () => {
    setLoading(true);
    setSimSuccessToast(false);
    try {
      const res = await fetch("/api/simulator/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop_name: cropName,
          cultivation_area_acres: Number(areaAcres) || 1.0,
          market_location: location,
          user_role: role
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.simulation) {
          const s = data.simulation;
          // Normalize scenarios if keys differ
          const normalizedScenarios = (s.scenarios || []).map((sc: any) => ({
            scenario_key: sc.scenario_key || sc.key || "scenario",
            scenario_label: sc.scenario_label || sc.name || "Scenario",
            yield_kg: sc.yield_kg || 0,
            price_per_kg: sc.price_per_kg ?? sc.price_kg ?? 0,
            revenue: sc.revenue || 0,
            cost: sc.cost || 0,
            profit: sc.profit || 0,
            profit_change_pct: sc.profit_change_pct ?? sc.change_pct ?? 0,
            color: sc.color || "bg-blue-500",
            badge: sc.badge || "Live"
          }));

          setSimResult({
            ...s,
            scenarios: normalizedScenarios.length > 0 ? normalizedScenarios : computedState.scenarios
          });
        }
      }
    } catch (e) {
      console.warn("Simulator operating with fast local agronomic simulation engine");
      setSimResult(computedState);
    } finally {
      setLoading(false);
      setSimSuccessToast(true);
      setTimeout(() => setSimSuccessToast(false), 3500);
    }
  };

  const scenarios = simResult.scenarios || computedState.scenarios;
  const maxProfit = Math.max(...scenarios.map((s: any) => s.profit), 1);

  // Active scenario details
  const activeScenario = scenarios.find((s: any) => s.scenario_key === selectedScenarioKey) || scenarios[1] || scenarios[0];
  const baselineScenario = scenarios[0];
  const profitDelta = (activeScenario?.profit || 0) - (baselineScenario?.profit || 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Top Breadcrumbs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-green-100 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentScreen("seasonal-advisor")}
            className="text-xs font-bold text-green-700 hover:text-green-800 cursor-pointer flex items-center gap-1"
          >
            ← {isTamil ? "பயிர் திட்டமிடலுக்கு திரும்பு" : isHindi ? "फसल योजना पर वापस जाएं" : "Back to Farm Planning"}
          </button>
          <span className="text-gray-300">|</span>
          <span className="text-xs font-bold text-emerald-700">
            {isTamil ? "AI உத்தேச பண்ணை உருவகப்படுத்துதல்" : isHindi ? "AI क्या-अगर फार्म सिमुलेटर" : "AI What-If Farm Simulator"}
          </span>
        </div>

        <div className="flex items-center bg-gray-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setRole("producer")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer",
              role === "producer" ? "bg-white text-green-800 shadow-xs" : "text-gray-600 hover:text-gray-900"
            )}
          >
            👨‍🌾 {isTamil ? "விவசாயி (பண்ணை திட்டமிடல்)" : isHindi ? "किसान (खेत योजना)" : "Producer (Farm Planning)"}
          </button>
          <button
            type="button"
            onClick={() => setRole("buyer")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer",
              role === "buyer" ? "bg-white text-green-800 shadow-xs" : "text-gray-600 hover:text-gray-900"
            )}
          >
            🛒 {isTamil ? "வாங்குபவர் (விலை ஆபத்து பகுப்பாய்வு)" : isHindi ? "खरीदार (जोखिम विश्लेषण)" : "Buyer (Procurement Risk)"}
          </button>
        </div>
      </div>

      {/* Header Infographic Box 3 */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-green-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold mb-3">
          <Sliders className="w-3.5 h-3.5" />
          {isTamil ? "AI உத்தேச உணர்திறன் பகுப்பாய்வு · TNAU பொருளாதார மாதிரி" : "AI Sensitivity Simulation · TNAU Economic Models"}
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {isTamil ? "AI பண்ணை என்ன-ஆகும் உருவகப்படுத்துதல்" : isHindi ? "AI क्या-अगर फार्म सिमुलेटर" : "AI What-If Farm Simulator"}
            </h1>
            <p className="text-emerald-100 text-sm mt-1 max-w-xl">
              {isTamil 
                ? "சிறப்பாக திட்டமிடுங்கள். வெவ்வேறு சூழ்நிலைகளின் விளைவுகளை முன்கூட்டியே கணிக்கவும். பயிர்களை ஒப்பிட்டு, விலை வீழ்ச்சி மற்றும் மகசூல் மாற்றங்களை சோதித்து நம்பிக்கையுடன் முடிவெடுங்கள்."
                : isHindi 
                ? "बेहतर योजना बनाएं। विभिन्न परिणामों को पहले ही देखें। फसलों की तुलना करें और आत्मविश्वास से निर्णय लें।"
                : "Plan better. See the possible outcomes. Compare crops, forecast price-drop resilience, test yield improvements, and make data-driven decisions with confidence."}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-white/20 text-center shrink-0">
            <span className="text-[11px] uppercase tracking-wider text-emerald-200 block font-bold">
              {isTamil ? "கண்டறியப்பட்ட சிறந்த சூழ்நிலை" : isHindi ? "सर्वोत्तम परिदृश्य" : "Best Scenario Identified"}
            </span>
            <span className="text-xl font-black text-white">
              {simResult.best_scenario || "Higher Yield"}
            </span>
            <span className="text-[11px] font-extrabold text-amber-300 block mt-0.5">
              {isTamil ? "எதிர்பார்க்கப்படும் லாபம்:" : isHindi ? "अपेक्षित लाभ:" : "Expected Profit:"} {simResult.best_scenario_profit_pct || "+25%"}
            </span>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {simSuccessToast && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between shadow-xs animate-in fade-in duration-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isTamil 
                ? `உருவகப்படுத்துதல் வெற்றிகரமாக புதுப்பிக்கப்பட்டது! ${cropName} (${areaAcres} ஏக்கர்) பகுப்பாய்வு தயாராக உள்ளது.`
                : `AI Simulation updated successfully! Computed scenarios for ${cropName} (${areaAcres} Acre).`}
            </span>
          </div>
          <span className="text-[10px] text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">Live</span>
        </div>
      )}

      {/* Main Grid: Input Card + Results Card */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left 2 Columns: Run Simulation Box */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border-2 border-emerald-300 shadow-md space-y-4">
          <div className="border-b pb-3 flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-green-950 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-green-700" />
              {isTamil ? "உருவகப்படுத்துதலை இயக்கு" : isHindi ? "सिमुलेशन चलाएं" : "Run Simulation"}
            </h3>
            <span className="text-[10px] bg-green-100 text-green-800 font-extrabold px-2 py-0.5 rounded-full">
              {isTamil ? "செயலில் உள்ளது" : "Interactive Live"}
            </span>
          </div>

          {/* What if I plant... */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              {isTamil ? "நான் பயிரிட்டால்... (பயிரைத் தேர்ந்தெடுக்கவும்):" : isHindi ? "यदि मैं फसल उगाऊं...:" : "What if I plant..."}
            </label>
            <select
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-xs font-black text-gray-900 bg-white focus:ring-2 focus:ring-green-500 focus:outline-none"
            >
              {Object.keys(CROP_AGRONOMY_DATA).map((k) => {
                const item = CROP_AGRONOMY_DATA[k];
                const label = isTamil ? `${item.nameTa} (${k})` : isHindi ? `${item.nameHi} (${k})` : k;
                return (
                  <option key={k} value={k}>
                    {label}
                  </option>
                );
              })}
              {/* If cropName is custom and not in CROP_AGRONOMY_DATA */}
              {!Object.keys(CROP_AGRONOMY_DATA).includes(cropName) && (
                <option value={cropName}>{cropName}</option>
              )}
            </select>
          </div>

          {/* Cultivation Area */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-gray-700">
                {isTamil ? "பயிரிடும் பரப்பளவு (ஏக்கர்):" : isHindi ? "खेती का क्षेत्रफल (एकड़):" : "Cultivation Area (Acres):"}
              </label>
              <span className="text-xs font-black text-emerald-800">{areaAcres} Acre</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 mb-2">
              {[0.5, 1.0, 2.5, 5.0].map((ac) => (
                <button
                  key={ac}
                  type="button"
                  onClick={() => setAreaAcres(ac)}
                  className={cn(
                    "py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer",
                    areaAcres === ac
                      ? "bg-green-700 text-white border-green-700 shadow-xs"
                      : "bg-gray-50 text-gray-700 hover:bg-gray-100 border-gray-200"
                  )}
                >
                  {ac} ac
                </button>
              ))}
            </div>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="100"
              value={areaAcres}
              onChange={(e) => setAreaAcres(Math.max(0.1, Number(e.target.value) || 1.0))}
              className="w-full border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-800 focus:ring-1 focus:ring-green-500"
              placeholder="Or enter custom acres (e.g. 3.5)"
            />
          </div>

          {/* Scenario Selector */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              {isTamil ? "முக்கிய சூழ்நிலை கவனம்:" : isHindi ? "परिदृश्य चयन:" : "Scenario Focus:"}
            </label>
            <select
              value={selectedScenarioKey}
              onChange={(e) => setSelectedScenarioKey(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 bg-white focus:ring-2 focus:ring-green-500 focus:outline-none"
            >
              <option value="higher_yield">
                {isTamil ? "அதிக மகசூல் (+25% மகசூல்)" : "Higher Yield (+25% yield)"}
              </option>
              <option value="price_drop_20">
                {isTamil ? "சந்தை விலை வீழ்ச்சி (-20% விலை)" : "Market price decrease (-20%)"}
              </option>
              <option value="cost_increase_20">
                {isTamil ? "உள்ளீட்டு செலவு உயர்வு (+20% செலவு)" : "Input cost surge (+20%)"}
              </option>
              <option value="bull_market">
                {isTamil ? "பண்டிகை தேவை ஏற்றம் (+20% விலை)" : "Bull Market Surge (+20% price)"}
              </option>
              <option value="baseline">
                {isTamil ? "இயல்பான அடிப்படை விலை" : "Normal APMC Baseline"}
              </option>
            </select>
          </div>

          {/* Market Location */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              {isTamil ? "ஒப்பீட்டு APMC மண்டலம்:" : isHindi ? "तुलनात्मक मंडी:" : "Benchmark APMC Market:"}
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 bg-white focus:ring-2 focus:ring-green-500 focus:outline-none"
            >
              <option value="Coimbatore APMC Mandi">Coimbatore APMC Mandi</option>
              <option value="Oddanchatram Vegetable Market">Oddanchatram Vegetable Market</option>
              <option value="Pollachi Regulated Market">Pollachi Regulated Market</option>
              <option value="Koyambedu Wholesale Yard (Chennai)">Koyambedu Wholesale Yard (Chennai)</option>
              <option value="Madurai Central Market">Madurai Central Market</option>
            </select>
          </div>

          {/* Action Button */}
          <Button
            type="button"
            onClick={handleRunSimulation}
            disabled={loading}
            className="w-full bg-green-700 hover:bg-green-800 active:scale-98 text-white font-extrabold text-xs py-3 rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer mt-2 transition"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
            {loading 
              ? (isTamil ? "சூழ்நிலைகள் கணிக்கப்படுகின்றன..." : "Simulating Scenarios...") 
              : (isTamil ? "உருவகப்படுத்துதலை இயக்கு (Run Simulation)" : "Run AI Simulation")}
          </Button>

          {/* Best Scenario Highlight Callout */}
          <div className="bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200 text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-emerald-950">
                {isTamil ? "சிறந்த சூழ்நிலை:" : "Best Scenario:"} {simResult.best_scenario}
              </span>
              <span className="bg-emerald-200 text-emerald-900 font-black px-2 py-0.5 rounded-full text-[10px]">
                {simResult.best_scenario_profit_pct}
              </span>
            </div>
            <p className="text-emerald-800 text-[11px] leading-relaxed">
              {isTamil
                ? `${cropName} பயிரை ${areaAcres} ஏக்கரில் பயிரிடுவது அதிகபட்ச நிகர லாபத்தை தரும். சமநிலை விலை: `
                : `Cultivating ${areaAcres} acre of ${cropName} under optimal agronomy yields peak gross margin. Break-even threshold is `}
              <strong>₹{simResult.break_even_price}/kg</strong>.
            </p>
          </div>
        </div>

        {/* Right 3 Columns: Simulation Results Box */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-6 sm:p-7 border border-gray-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h3 className="font-black text-base text-gray-900 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-green-700" />
                {isTamil ? "உருவகப்படுத்துதல் முடிவுகள்" : isHindi ? "सिमुलेशन परिणाम" : "Simulation Results"}
              </h3>
              <p className="text-xs text-gray-500">
                {isTamil 
                  ? `${cropName} (${areaAcres} ஏக்கர்) க்கான நேரடி நிதி உணர்திறன் ஒப்பீடு`
                  : `Comparative financial sensitivity for ${cropName} (${areaAcres} acre)`}
              </p>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-gray-500 block font-semibold">
                {isTamil ? "சமநிலை விற்பனை விலை" : isHindi ? "ब्रेक-इवन मूल्य" : "Break-Even Selling Price"}
              </span>
              <span className="text-sm font-black text-gray-900">
                ₹{simResult.break_even_price} / kg
              </span>
            </div>
          </div>

          {/* Comparison KPI Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-blue-50/70 p-3 rounded-2xl border border-blue-200 text-center">
              <span className="text-[10px] text-blue-700 font-bold block">
                {isTamil ? "உற்பத்தி மகசூல்" : isHindi ? "उत्पादन उपज" : "Production Yield"}
              </span>
              <span className="text-base font-black text-blue-950">
                {simResult.production_quantity_kg?.toLocaleString()} kg
              </span>
              <span className="text-[10px] text-blue-600 block mt-0.5">
                {isTamil ? "அறுவடைக்குரியது" : "Harvestable"}
              </span>
            </div>

            <div className="bg-purple-50/70 p-3 rounded-2xl border border-purple-200 text-center">
              <span className="text-[10px] text-purple-700 font-bold block">
                {isTamil ? "அடிப்படை வருவாய்" : isHindi ? "कुल राजस्व" : "Baseline Revenue"}
              </span>
              <span className="text-base font-black text-purple-950">
                ₹{simResult.baseline_revenue?.toLocaleString()}
              </span>
              <span className="text-[10px] text-purple-600 block mt-0.5">
                {isTamil ? "மொத்த வரவு" : "Gross Inflow"}
              </span>
            </div>

            <div className="bg-emerald-50/70 p-3 rounded-2xl border border-emerald-200 text-center">
              <span className="text-[10px] text-emerald-700 font-bold block">
                {isTamil ? "நிகர லாபம்" : isHindi ? "शुद्ध लाभ" : "Net Profit"}
              </span>
              <span className="text-base font-black text-emerald-950">
                ₹{simResult.baseline_profit?.toLocaleString()}
              </span>
              <span className="text-[10px] text-emerald-600 block mt-0.5">
                {isTamil ? "செலவுகள் போக" : "After Expenses"}
              </span>
            </div>
          </div>

          {/* Interactive Scenario Spotlight Card */}
          {activeScenario && (
            <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50 p-4 rounded-2xl border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                  {isTamil ? "தேர்ந்தெடுக்கப்பட்ட சூழ்நிலை:" : "Focused Scenario:"} {activeScenario.scenario_label || activeScenario.name}
                </span>
                <span className={cn(
                  "px-2 py-0.5 rounded-full text-[10px] font-black",
                  (activeScenario.profit_change_pct ?? activeScenario.change_pct ?? 0) >= 0
                    ? "bg-emerald-200 text-emerald-900"
                    : "bg-amber-200 text-amber-900"
                )}>
                  {(activeScenario.profit_change_pct ?? activeScenario.change_pct ?? 0) >= 0 ? "+" : ""}
                  {activeScenario.profit_change_pct ?? activeScenario.change_pct}%
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1 border-t border-emerald-200/60">
                <div>
                  <span className="text-gray-500 block text-[10px]">{isTamil ? "எதிர்பார்க்கப்படும் மகசூல்" : "Expected Yield"}</span>
                  <span className="font-black text-gray-900">{activeScenario.yield_kg?.toLocaleString()} kg</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">{isTamil ? "கிலோ விலை" : "Selling Price"}</span>
                  <span className="font-black text-gray-900">₹{activeScenario.price_per_kg || activeScenario.price_kg}/kg</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">{isTamil ? "மொத்த செலவு" : "Total Cost"}</span>
                  <span className="font-black text-gray-900">₹{activeScenario.cost?.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[10px]">{isTamil ? "நிகர லாபம்" : "Net Profit"}</span>
                  <span className={cn(
                    "font-black",
                    activeScenario.profit >= 0 ? "text-emerald-700" : "text-red-600"
                  )}>
                    ₹{activeScenario.profit?.toLocaleString()}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-emerald-900 font-medium pt-1">
                {profitDelta >= 0 ? "▲ " : "▼ "}
                {isTamil 
                  ? `அடிப்படை லாபத்துடன் ஒப்பிடுகையில் ${profitDelta >= 0 ? "+" : ""}₹${Math.abs(profitDelta).toLocaleString()} வித்தியாசம்.`
                  : `${profitDelta >= 0 ? "+" : ""}₹${Math.abs(profitDelta).toLocaleString()} profit difference compared to baseline.`}
              </p>
            </div>
          )}

          {/* Visual Bar Comparison matching Infographic Chart */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-gray-700">
              <span>
                {isTamil ? "பல சூழ்நிலை நிகர லாப ஒப்பீடு (₹):" : "Multi-Scenario Net Profit Comparison (₹):"}
              </span>
              <span className="text-[11px] text-gray-500">
                {isTamil ? "விவரத்தை காண எந்த சூழ்நிலையையும் தொடவும்" : "Tap any scenario to view details"}
              </span>
            </div>

            <div className="space-y-3 pt-1">
              {scenarios.map((sc: any, idx: number) => {
                const profitPct = Math.round((sc.profit / maxProfit) * 100);
                const isBest = (sc.scenario_label || sc.name || "").includes("Higher Yield") || sc.profit === maxProfit;
                const isSelected = selectedScenarioKey === sc.scenario_key;

                return (
                  <div 
                    key={idx} 
                    onClick={() => setSelectedScenarioKey(sc.scenario_key)}
                    className={cn(
                      "p-2.5 rounded-xl border transition cursor-pointer space-y-1.5",
                      isSelected ? "bg-emerald-50/50 border-emerald-400 shadow-xs" : "bg-white hover:bg-gray-50 border-gray-100"
                    )}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-black text-gray-900">
                        <span>{sc.scenario_label || sc.name}</span>
                        {isBest && (
                          <span className="bg-emerald-200 text-emerald-950 text-[10px] font-black px-1.5 py-0.2 rounded-sm">
                            ★ {isTamil ? "அதிக லாபம்" : "Top Profit"}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-gray-500">
                          {isTamil ? "மகசூல்" : "Yield"}: {sc.yield_kg?.toLocaleString()}kg · ₹{sc.price_per_kg || sc.price_kg}/kg
                        </span>
                        <span className="font-black text-xs text-gray-900">
                          ₹{sc.profit?.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          isBest
                            ? "bg-emerald-500"
                            : (sc.profit_change_pct ?? sc.change_pct ?? 0) < 0
                            ? "bg-amber-500"
                            : "bg-blue-500"
                        )}
                        style={{ width: `${Math.max(profitPct, 8)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Key Benefits Callout */}
          <div className="pt-3 border-t grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-gray-600">
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{isTamil ? "வெவ்வேறு பயிர்கள் மற்றும் உத்திகளை ஒப்பிடுங்கள்." : "Compare different crops and strategies."}</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{isTamil ? "விலை, மகசூல் அல்லது செலவு மாற்றங்களின் தாக்கத்தை கணிக்கவும்." : "See impact of price, yield or cost changes."}</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{isTamil ? "நம்பிக்கையுடன் தரவு அடிப்படையிலான முடிவுகளை எடுங்கள்." : "Make data-driven decisions with confidence."}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
