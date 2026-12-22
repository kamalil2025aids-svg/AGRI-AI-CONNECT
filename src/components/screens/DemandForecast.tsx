import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { TrendingUp, Calendar, Clock, MapPin, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCropMarketIntelligence } from "@/lib/cropUtils";
import { FestivalCalendar } from "@/components/FestivalCalendar";

export function DemandForecast() {
  const { setCurrentScreen, selectedProduct } = useApp();
  const [activeTab, setActiveTab] = useState<"today" | "tomorrow" | "dayafter">("today");

  const intel = getCropMarketIntelligence(selectedProduct?.name || "Banana");

  const getDemandColor = (demand: string) => {
    switch (demand) {
      case "Very High":
        return "bg-red-100 text-red-700 border border-red-200";
      case "High":
        return "bg-orange-100 text-orange-700 border border-orange-200";
      case "Medium":
        return "bg-yellow-100 text-yellow-700 border border-yellow-200";
      default:
        return "bg-gray-100 text-gray-700 border border-gray-200";
    }
  };

  // Dynamic forecast data based on crop characteristics
  const dynamicForecast = [
    {
      day: "Today",
      weather: "Sunny",
      temp: "34°C",
      demand: intel.urgency === "high" ? "Very High" : "High",
      icon: "☀️",
      price: intel.marketRate,
    },
    {
      day: "Tomorrow",
      weather: "Partly Cloudy",
      temp: "33°C",
      demand: intel.action === "Hold 1-2 Days" ? "Very High" : "High",
      icon: "⛅",
      price: `${intel.marketRate.replace("/kg", "").replace("/pc", "")} + ₹1.50`,
    },
    {
      day: "Day After",
      weather: "Rain",
      temp: "31°C",
      demand: "Medium",
      icon: "🌧️",
      price: "Stabilizing",
    },
    {
      day: "+3 Days",
      weather: "Rain",
      temp: "29°C",
      demand: "Medium",
      icon: "🌧️",
      price: "Moderate",
    },
    {
      day: "+4 Days",
      weather: "Cloudy",
      temp: "27°C",
      demand: "Low",
      icon: "☁️",
      price: "Off-Peak",
    },
  ];

  const currentTabDemand =
    activeTab === "today"
      ? dynamicForecast[0].demand
      : activeTab === "tomorrow"
        ? dynamicForecast[1].demand
        : dynamicForecast[2].demand;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-8 border border-green-100">

        {/* Title */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Multi-Day Market Projections
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-green-950">AI Demand Forecasting</h1>
            <p className="text-green-700 mt-1 flex items-center gap-1.5 text-sm">
              Analyzing Produce: <span className="font-bold text-green-900">{intel.cropName}</span>
              <span className="text-lg">{intel.emoji}</span>
              <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-md font-semibold">
                Best Hub: {intel.bestMarket.split(" ")[0]}
              </span>
            </p>
          </div>
          <TrendingUp className="w-9 h-9 text-green-600 shrink-0" />
        </div>

        {/* Tab Pills */}
        <div className="flex gap-2 mb-6">
          {(["today", "tomorrow", "dayafter"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm capitalize transition",
                activeTab === tab
                  ? "bg-green-600 text-white shadow-sm ring-2 ring-green-300"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
            >
              {tab === "dayafter" ? "Day After" : tab}
            </button>
          ))}
        </div>

        {/* Big Metric Box */}
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-2xl p-6 mb-6 border border-emerald-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Projected Demand</p>
              <p className="text-3xl font-black text-green-950 mt-1">{currentTabDemand}</p>
              <p className="text-xs text-emerald-800 font-semibold mt-1">
                Target Market: {intel.bestMarket}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Expected Increase</p>
              <p className="text-3xl font-black text-green-600 mt-1">{intel.demandIncrease}</p>
              <p className="text-xs text-gray-500 mt-1">{intel.priceDelta}</p>
            </div>
          </div>
        </div>

        {/* Forecast Table */}
        <div className="overflow-x-auto rounded-xl border border-gray-200 mb-6">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-green-50/80 text-green-950 font-bold border-b border-gray-200 text-xs uppercase">
                <th className="p-3.5">Day</th>
                <th className="p-3.5">Weather</th>
                <th className="p-3.5">Avg Temp</th>
                <th className="p-3.5">Demand Level</th>
                <th className="p-3.5">Price Est.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {dynamicForecast.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-50/80 transition">
                  <td className="p-3.5 font-bold text-gray-900 flex items-center gap-1.5">
                    <span>{row.icon}</span> <span>{row.day}</span>
                  </td>
                  <td className="p-3.5 text-gray-700">{row.weather}</td>
                  <td className="p-3.5 text-gray-700 font-mono">{row.temp}</td>
                  <td className="p-3.5">
                    <span className={cn("px-2.5 py-1 rounded-full text-xs font-bold", getDemandColor(row.demand))}>
                      {row.demand}
                    </span>
                  </td>
                  <td className="p-3.5 font-semibold text-emerald-800">{row.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Best Time to Sell Box */}
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 mb-6 flex items-start gap-3">
          <Clock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <h3 className="font-extrabold text-amber-950 text-sm">AI Timing Advice for {intel.cropName}:</h3>
            <p className="text-amber-900 font-bold text-sm">
              {intel.action === "Hold 1-2 Days"
                ? "Hold harvest dispatch for 24-48 hours. Wholesale bids rising rapidly."
                : "Sell today during morning APMC auction before 11:00 AM for peak pricing."}
            </p>
            <p className="text-amber-800 text-xs">
              Reason: {intel.reason} Potential additional gain: <span className="font-bold">{intel.extraProfit}</span>
            </p>
          </div>
        </div>

        {/* Contextual AI What-If Farm Simulator Action */}
        <div className="bg-emerald-950 text-white rounded-2xl p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-emerald-500/40 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <div>
              <h4 className="font-extrabold text-sm text-white">AI What-If Farm Simulator</h4>
              <p className="text-xs text-emerald-200">Want to test how different yield & price scenarios impact your farm profit for {intel.cropName}?</p>
            </div>
          </div>
          <Button
            type="button"
            onClick={() => setCurrentScreen("farm-simulator")}
            className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs py-2 px-3.5 rounded-xl shrink-0 cursor-pointer"
          >
            Plan & Compare Scenarios →
          </Button>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() => setCurrentScreen("demand-map")}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3.5 text-base font-semibold rounded-xl flex items-center justify-center gap-2"
          >
            <MapPin className="w-4 h-4" />
            Inspect Regional Demand Map
          </Button>

          <Button
            onClick={() => setCurrentScreen("voice-assistant")}
            className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-300 py-3.5 text-base font-semibold rounded-xl"
          >
            Ask AI Voice Assistant
          </Button>
        </div>
      </div>

      {/* DYNAMIC AI FESTIVAL DEMAND CALENDAR & SMART ALERTS (PRODUCER) */}
      <FestivalCalendar role="producer" />
    </div>
  );
}
