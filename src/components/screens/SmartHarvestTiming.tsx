import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { 
  Calendar, Clock, CloudSun, TrendingUp, Sparkles, MapPin, 
  CheckCircle2, ArrowRight, ShieldCheck, Scale, Search, 
  MessageCircle, RefreshCw, AlertCircle, Sprout
} from "lucide-react";
import { cn } from "@/lib/utils";

export function SmartHarvestTiming() {
  const { setCurrentScreen, selectedProduct, setSelectedProduct, setSelectedSeller, userRole } = useApp();
  const [role, setRole] = useState<"producer" | "buyer">(userRole === "buyer" ? "buyer" : "producer");

  // Producer form state
  const [cropName, setCropName] = useState<string>(selectedProduct?.name || "Banana");
  const [plantingDate, setPlantingDate] = useState<string>("2026-05-20");
  const [variety, setVariety] = useState<string>("Robusta");
  const [stage, setStage] = useState<string>("maturation");
  const [areaAcres, setAreaAcres] = useState<number>(1.0);
  const [location, setLocation] = useState<string>("Pollachi, Coimbatore");
  
  // Prediction result state
  const [prediction, setPrediction] = useState<any | null>({
    crop_name: "Banana",
    crop_variety: "Robusta",
    planting_date: "2026-05-20",
    current_stage: "maturation",
    estimated_harvest_start: "2027-04-12",
    estimated_harvest_end: "2027-04-18",
    maturity_percentage: 75.0,
    harvest_readiness: "Optimal Harvest Window Approaching",
    recommended_listing_date: "2027-04-08",
    expected_yield_kg: 18000,
    expected_demand: "High",
    weather_summary: "28°C · Partly Cloudy",
    confidence: 0.87,
    location: "Pollachi, Coimbatore",
    days_remaining_range: "5–11 days"
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [upcomingList, setUpcomingList] = useState<any[]>([]);
  const [filterCrop, setFilterCrop] = useState<string>("All");

  // Fetch upcoming harvests for buyers
  const fetchUpcoming = async () => {
    try {
      const res = await fetch("/api/harvest/upcoming");
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.upcoming_harvests) {
          setUpcomingList(data.upcoming_harvests);
        }
      }
    } catch (e) {
      console.warn("Using default harvest list");
    }
  };

  useEffect(() => {
    fetchUpcoming();
  }, []);

  const handlePredict = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/harvest/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop_name: cropName,
          planting_date: plantingDate,
          variety,
          stage,
          area_acres: areaAcres,
          location
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.prediction) {
          setPrediction(data.prediction);
          fetchUpcoming();
        }
      }
    } catch (e) {
      console.warn("Prediction fallback");
    } finally {
      setLoading(false);
    }
  };

  const handleContactProducer = (harvest: any) => {
    setSelectedSeller({
      id: 15,
      name: "Jayaraj (Farmer)",
      location: harvest.location || "Pollachi, Coimbatore",
      price: "₹28/kg",
      distance: "8 km",
      time: "15 min",
      phone: "+91 98765 43210",
      email: "jayaraj@agriai.com",
      avatar: "👨‍🌾",
      rating: 4.9,
      best: true,
    });
    setSelectedProduct({
      name: harvest.crop_name,
      emoji: harvest.crop_name.toLowerCase().includes("banana") ? "🍌" : "🌱"
    });
    setCurrentScreen("chat");
  };

  const crops = ["Banana", "Tomato", "Beetroot", "Coconut", "Jasmine Flower", "Carrot", "Potato", "Onion", "Mango"];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-green-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
            <Sprout className="w-3.5 h-3.5 text-emerald-600" /> AI Feature 1 · Agronomic Forecasting
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-green-950 flex items-center gap-2">
            AI Smart Harvest Timing Predictor
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Know when to harvest. Get better prices. Powered by crop growth models & weather intelligence.
          </p>
        </div>

        {/* Role Switcher */}
        <div className="flex bg-gray-100 p-1 rounded-xl self-stretch sm:self-auto border border-gray-200">
          <button
            type="button"
            onClick={() => setRole("producer")}
            className={cn(
              "flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition",
              role === "producer" ? "bg-green-700 text-white shadow-xs" : "text-gray-600 hover:text-gray-900"
            )}
          >
            👨‍🌾 Producer Planner
          </button>
          <button
            type="button"
            onClick={() => setRole("buyer")}
            className={cn(
              "flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition",
              role === "buyer" ? "bg-green-700 text-white shadow-xs" : "text-gray-600 hover:text-gray-900"
            )}
          >
            🛒 Buyer Discovery
          </button>
        </div>
      </div>

      {role === "producer" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* PRODUCER FORM */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-xl border border-green-100 space-y-4">
            <h2 className="text-base font-black text-green-950 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-green-600" />
              Cultivation Inputs
            </h2>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Select Crop:</label>
              <select
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 focus:ring-2 focus:ring-green-500"
              >
                {crops.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Planting / Sowing Date:</label>
              <input
                type="date"
                value={plantingDate}
                onChange={(e) => setPlantingDate(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Variety:</label>
                <input
                  type="text"
                  value={variety}
                  onChange={(e) => setVariety(e.target.value)}
                  placeholder="e.g. Robusta / PKM-1"
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Cultivation Area (Acres):</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.1"
                  value={areaAcres}
                  onChange={(e) => setAreaAcres(Number(e.target.value) || 1)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Current Growth Stage:</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 focus:ring-2 focus:ring-green-500"
              >
                <option value="vegetative">Vegetative Growth</option>
                <option value="flowering">Flowering / Inflorescence</option>
                <option value="fruit_set">Fruit Set & Development</option>
                <option value="maturation">Maturation (Near Harvest)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Farm Location:</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 focus:ring-2 focus:ring-green-500"
              />
            </div>

            <Button
              type="button"
              onClick={handlePredict}
              disabled={loading}
              className="w-full bg-green-700 hover:bg-green-800 text-white font-black py-3 rounded-xl flex items-center justify-center gap-2 shadow cursor-pointer transition"
            >
              <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
              {loading ? "Analyzing Agronomic Data..." : "Run AI Harvest Prediction"}
            </Button>
          </div>

          {/* PREDICTION DISPLAY CARD (Matches Infographic Box 1) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 shadow-xl border-2 border-emerald-300 space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  AI Powered · Location Aware
                </span>
                <h3 className="text-xl font-black text-green-950 mt-1">Harvest Prediction Results</h3>
              </div>
              <div className="text-right">
                <span className="text-xs text-gray-500 font-bold">Forecast Confidence</span>
                <p className="text-lg font-black text-green-700">{Math.round((prediction?.confidence || 0.87) * 100)}%</p>
              </div>
            </div>

            {/* Produce & Maturity */}
            <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase">Crop / Produce</p>
                <p className="text-lg font-black text-green-950">{prediction?.crop_name} ({prediction?.crop_variety})</p>
                <p className="text-xs text-emerald-800 font-semibold">{prediction?.harvest_readiness}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 font-bold uppercase">Maturity Stage</p>
                <p className="text-2xl font-black text-emerald-700">{prediction?.maturity_percentage}%</p>
              </div>
            </div>

            {/* Progress bar */}
            <div>
              <div className="flex justify-between text-xs font-bold text-gray-600 mb-1">
                <span>Vegetative</span>
                <span>Flowering</span>
                <span>Fruit Set</span>
                <span className="text-emerald-700">Harvest Ready (75%+)</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-green-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, prediction?.maturity_percentage || 75)}%` }}
                />
              </div>
            </div>

            {/* Grid details */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <span className="text-[11px] font-bold text-gray-500 flex items-center gap-1">
                  <CloudSun className="w-3.5 h-3.5 text-amber-500" /> Weather Forecast
                </span>
                <p className="text-xs font-black text-gray-800 mt-1">{prediction?.weather_summary}</p>
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <span className="text-[11px] font-bold text-gray-500 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-green-600" /> Market Demand
                </span>
                <p className="text-xs font-black text-green-700 mt-1">Surging ({prediction?.expected_demand})</p>
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 col-span-2 sm:col-span-1">
                <span className="text-[11px] font-bold text-gray-500 flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-blue-600" /> Expected Yield
                </span>
                <p className="text-xs font-black text-gray-800 mt-1">{prediction?.expected_yield_kg?.toLocaleString()} kg</p>
              </div>
            </div>

            {/* Harvest window box */}
            <div className="p-4 bg-gradient-to-r from-emerald-50 to-green-100 rounded-2xl border-2 border-emerald-400">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-emerald-900 uppercase tracking-wide">Expected Harvest Window</p>
                  <p className="text-xl sm:text-2xl font-black text-green-950 mt-0.5">
                    {prediction?.estimated_harvest_start} – {prediction?.estimated_harvest_end}
                  </p>
                  <p className="text-xs text-emerald-800 font-semibold mt-0.5">
                    ⏱️ Countdown: <span className="font-black text-emerald-950">{prediction?.days_remaining_range}</span>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs bg-emerald-600 text-white font-black px-2.5 py-1 rounded-full">
                    Listing: {prediction?.recommended_listing_date}
                  </span>
                </div>
              </div>
            </div>

            {/* Strategic Advice */}
            <div className="text-xs text-gray-600 space-y-1.5 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
              <p className="font-bold text-gray-800">💡 AI Marketplace Recommendation:</p>
              <p>• Create your advance listing on <strong>{prediction?.recommended_listing_date}</strong> (3-4 days ahead) so commercial buyers can lock in escrow contracts.</p>
              <p>• Current Tamil Nadu mandi arrival trend indicates high spot pricing for {prediction?.crop_name} during your harvest window.</p>
            </div>

            <Button
              type="button"
              onClick={() => {
                setSelectedProduct({
                  name: prediction?.crop_name,
                  emoji: prediction?.crop_name?.toLowerCase().includes("banana") ? "🍌" : "🌱",
                  quantity: prediction?.expected_yield_kg || 500
                });
                setCurrentScreen("add-product");
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3.5 rounded-xl flex items-center justify-center gap-2 shadow cursor-pointer"
            >
              List Advance Harvest Lot on Marketplace
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        /* BUYER DISCOVERY VIEW */
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-green-100 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-xl font-black text-green-950 flex items-center gap-2">
                <Search className="w-5 h-5 text-green-600" />
                Upcoming Harvest Batches across Tamil Nadu
              </h2>
              <p className="text-xs text-gray-600 mt-0.5">
                Forward contract directly with local producers before crops reach wholesale mandis.
              </p>
            </div>

            {/* Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-600">Filter Crop:</span>
              <select
                value={filterCrop}
                onChange={(e) => setFilterCrop(e.target.value)}
                className="bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800"
              >
                <option value="All">All Crops</option>
                {crops.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingList
              .filter((h) => filterCrop === "All" || h.crop_name.toLowerCase().includes(filterCrop.toLowerCase()))
              .map((harvest) => (
                <div key={harvest.id} className="p-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-black text-base text-green-950">{harvest.crop_name}</span>
                        <p className="text-xs text-gray-500 font-semibold">{harvest.crop_variety} · {harvest.location}</p>
                      </div>
                      <span className="text-xs bg-emerald-200 text-emerald-950 font-black px-2.5 py-0.5 rounded-full">
                        {harvest.maturity_percentage}% Mature
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white p-2 rounded-xl border border-gray-200">
                        <span className="text-gray-500 font-medium">Ready Window:</span>
                        <p className="font-bold text-gray-900">{harvest.estimated_harvest_start}</p>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-gray-200">
                        <span className="text-gray-500 font-medium">Est. Yield:</span>
                        <p className="font-bold text-green-700">{harvest.expected_yield_kg?.toLocaleString()} kg</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-emerald-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-emerald-800">
                      ⏱️ {harvest.days_remaining_range}
                    </span>
                    <Button
                      type="button"
                      onClick={() => handleContactProducer(harvest)}
                      className="bg-green-700 hover:bg-green-800 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Forward Book via Chat
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
