import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { TrendingUp, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { getCropMarketIntelligence } from "@/lib/cropUtils";
import { FestivalCalendar } from "@/components/FestivalCalendar";

export function BuyerDemandIntelligence() {
  const { setCurrentScreen, selectedProduct } = useApp();

  const intel = getCropMarketIntelligence(selectedProduct?.name || "Banana");

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-8 border border-green-100">

        {/* Title */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Procurement Market Intelligence
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-green-950">
            Buyer Demand & Price Trajectory
          </h1>
          <p className="text-xs sm:text-sm text-green-700 mt-1">
            Real-time supply trends and commercial procurement intelligence
          </p>
        </div>

        {/* Selected Crop Identity */}
        <div className="text-center mb-6 bg-green-50/70 p-4 rounded-2xl border border-green-200">
          <div className="text-5xl mb-2">{intel.emoji}</div>
          <p className="text-lg font-black text-green-950">{intel.cropName}</p>
          <p className="text-xs text-emerald-800 font-semibold mt-0.5">
            Key Procurement Hub: {intel.bestMarket} ({intel.marketRate})
          </p>
        </div>

        {/* Demand & Expected Increase Metrics */}
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-2xl p-6 mb-6 border border-emerald-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Current Market Demand</p>
              <p className="text-3xl font-black text-green-950 mt-1">
                {intel.urgency === "high" ? "Very High" : "High"}
              </p>
              <span className="inline-block mt-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                Active Buyer Competition
              </span>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Projected Price Increase</p>
              <p className="text-3xl font-black text-green-600 mt-1">{intel.demandIncrease}</p>
              <p className="text-xs text-gray-500 mt-1">{intel.priceDelta}</p>
            </div>
          </div>
        </div>

        {/* Dynamic Top Reasons */}
        <div className="mb-6">
          <h3 className="font-bold text-gray-900 text-sm mb-3">
            Primary Factors Driving {intel.cropName} Demand:
          </h3>
          <div className="space-y-2">
            {intel.topReasons.map((reason, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 bg-gray-50 rounded-xl p-3 border border-gray-100"
              >
                <span className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-xs font-black text-green-800 shrink-0">
                  {idx + 1}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-gray-800">{reason}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Procurement Suggestion */}
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 mb-6">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-lg">🤖</span>
            <h3 className="font-bold text-amber-950 text-sm">AI Procurement Recommendation</h3>
          </div>
          <p className="text-xs sm:text-sm text-amber-900 font-semibold leading-relaxed">
            {intel.action === "Sell Today"
              ? `Procure your required quantity today. Demand in ${intel.bestMarket.split(" ")[0]} is accelerating (${intel.demandIncrease}), and spot prices are expected to rise further by tomorrow morning.`
              : `Expect strong price pressure. Lock in advance farm-gate contracts today to avoid higher terminal APMC wholesale rates.`}
          </p>
        </div>

        {/* Action Button */}
        <Button
          onClick={() => setCurrentScreen("price-comparison")}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3.5 text-base font-semibold rounded-xl flex items-center justify-center gap-2 shadow-md"
        >
          Compare Nearby Farm Prices ({intel.cropName})
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>

      {/* DYNAMIC AI FESTIVAL DEMAND CALENDAR & PROCUREMENT INTELLIGENCE (BUYER) */}
      <FestivalCalendar role="buyer" />
    </div>
  );
}
