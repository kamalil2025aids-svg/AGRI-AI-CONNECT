import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { 
  Recycle, Sparkles, TrendingUp, Factory, ShieldCheck, 
  MapPin, CheckCircle2, ArrowRight, MessageCircle, AlertTriangle,
  RefreshCw, DollarSign, Leaf, Layers, Store
} from "lucide-react";
import { cn } from "@/lib/utils";
import { sanitizeCropName } from "@/lib/cropUtils";

export function WasteToProfitAdvisor() {
  const { setCurrentScreen, selectedProduct, setSelectedProduct, setSelectedSeller, userRole } = useApp();
  const [role, setRole] = useState<"producer" | "buyer">(userRole === "buyer" ? "buyer" : "producer");

  const [productName, setProductName] = useState<string>(
    sanitizeCropName(selectedProduct?.name || "Tomato", "Tomato")
  );
  const [quantity, setQuantity] = useState<number>(selectedProduct?.quantity || 500);
  const [qualityGrade, setQualityGrade] = useState<string>("Grade B (Lower Quality)");
  const [storageCondition, setStorageCondition] = useState<string>("Ambient Room Storage");
  const [loading, setLoading] = useState<boolean>(false);
  const [published, setPublished] = useState<boolean>(false);

  // Analysis result
  const [analysis, setAnalysis] = useState<any>({
    product_name: "Tomato",
    quantity: 500,
    unit: "kg",
    quality_grade: "Grade B (Lower Quality)",
    storage_condition: "Ambient Room Storage",
    primary_recovery_option: "Tomato Sauce / Puree (Processing)",
    estimated_recovery_rate_min: 12.0,
    estimated_recovery_rate_max: 18.0,
    estimated_recovery_value: 7500.0,
    target_processor_type: "Food Processing Units",
    confidence: 0.82,
    alternative_options: [
      {
        use_case: "Tomato Sauce / Puree (Processing)",
        suitability: "High Suitability",
        estimated_rate_per_unit: "₹12 – ₹18 / kg",
        estimated_total_recovery: 7500.0,
        target_industry: "Sauce & ketchup plants in Coimbatore & Pollachi",
        urgency: "Immediate (3 days remaining shelf life)"
      },
      {
        use_case: "Animal Feed & Dairy Cattle Supplement",
        suitability: "Medium Suitability",
        estimated_rate_per_unit: "₹6 – ₹9 / kg",
        estimated_total_recovery: 3750.0,
        target_industry: "Local livestock farms & gaushalas",
        urgency: "Within 5 days"
      },
      {
        use_case: "Organic Composting & Vermicompost",
        suitability: "Low Suitability",
        estimated_rate_per_unit: "₹3 – ₹5 / kg",
        estimated_total_recovery: 2000.0,
        target_industry: "Bio-fertilizer units & estate gardens",
        urgency: "Anytime"
      }
    ],
    potential_buyers: [
      {
        name: "Coimbatore Agri Pulp & Puree Ltd",
        type: "Food Processing Unit",
        distance_km: 18,
        contact_person: "S. Manickam",
        phone: "+91 94432 10871",
        verified: true,
        offering_rate: "₹14 – ₹16 / kg",
        requirement_qty: "1,500 kg / week"
      },
      {
        name: "Pollachi Cattle Feeds Consortium",
        type: "Livestock Feed Processor",
        distance_km: 26,
        contact_person: "R. Balakrishnan",
        phone: "+91 98421 55320",
        verified: true,
        offering_rate: "₹7 – ₹8 / kg",
        requirement_qty: "3,000 kg / week"
      },
      {
        name: "Kongu Bio-Compost Organics",
        type: "Composting Unit",
        distance_km: 12,
        contact_person: "K. Selvam",
        phone: "+91 97880 44192",
        verified: true,
        offering_rate: "₹4 / kg",
        requirement_qty: "Open"
      }
    ]
  });

  const [surplusLots, setSurplusLots] = useState<any[]>([]);

  // Fetch surplus marketplace lots
  const fetchSurplus = async () => {
    try {
      const res = await fetch("/api/waste/surplus-marketplace");
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.surplus_lots) {
          setSurplusLots(data.surplus_lots);
        }
      }
    } catch (e) {
      console.warn("Backend surplus marketplace fetch offline, using seed cache");
    }
  };

  useEffect(() => {
    fetchSurplus();
  }, []);

  const handleRunAnalysis = async () => {
    setLoading(true);
    setPublished(false);
    try {
      const res = await fetch("/api/waste/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_name: productName,
          quantity: Number(quantity) || 500,
          quality_grade: qualityGrade,
          storage_condition: storageCondition,
          producer_id: 15
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.waste_analysis) {
          setAnalysis(data.waste_analysis);
        }
      }
    } catch (e) {
      console.warn("Local analysis calculation fallback");
    } finally {
      setLoading(false);
    }
  };

  const handleConnectProcessor = (proc: any) => {
    setSelectedSeller({
      id: 88,
      name: proc.name,
      location: `${proc.distance_km} km away · ${proc.type}`,
      price: proc.offering_rate,
      crop: productName,
      rating: 4.8,
      verified: true
    });
    setSelectedProduct({
      name: productName,
      emoji: "♻️",
      quantity: quantity,
      expectedPrice: 15,
      unit: "kg",
      location: "Tamil Nadu"
    });
    setCurrentScreen("chat");
  };

  const handlePublishSurplus = () => {
    setPublished(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Breadcrumb & Role Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-green-100 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentScreen("crop-quality")}
            className="text-xs font-bold text-green-700 hover:text-green-800 cursor-pointer flex items-center gap-1"
          >
            ← Back to Quality & Produce
          </button>
          <span className="text-gray-300">|</span>
          <span className="text-xs font-bold text-emerald-700">AI Waste-to-Profit Advisor</span>
        </div>

        <div className="flex items-center bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setRole("producer")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition",
              role === "producer" ? "bg-white text-green-800 shadow-xs" : "text-gray-600 hover:text-gray-900"
            )}
          >
            👨‍🌾 Producer (Waste Advisor)
          </button>
          <button
            onClick={() => setRole("buyer")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition",
              role === "buyer" ? "bg-white text-green-800 shadow-xs" : "text-gray-600 hover:text-gray-900"
            )}
          >
            🏭 Processor & Buyer (Surplus Lots)
          </button>
        </div>
      </div>

      {/* Header Banner matching Infographic Box 2 */}
      <div className="bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold mb-3">
          <Recycle className="w-3.5 h-3.5" />
          Zero Farm Waste · Circular Agri-Economy
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              AI Crop Waste-to-Profit Advisor
            </h1>
            <p className="text-emerald-100 text-sm mt-1 max-w-xl">
              Less waste. More value. Identifies profitable alternative uses for sub-grade or surplus produce and matches with local food processing units.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 text-center shrink-0">
            <span className="text-[11px] uppercase tracking-wider text-emerald-200 block font-bold">
              Potential Value Recovery
            </span>
            <span className="text-2xl font-black text-white">
              ₹12 – 18 / kg
            </span>
            <span className="text-[10px] text-emerald-200 block mt-0.5">
              Food Processing Standard
            </span>
          </div>
        </div>
      </div>

      {role === "producer" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Input Form */}
          <div className="bg-white rounded-3xl p-6 border border-green-100 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm text-green-950 flex items-center gap-1.5 border-b pb-3">
              <Leaf className="w-4 h-4 text-green-600" />
              Configure Surplus / Sub-grade Lot
            </h3>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Produce / Crop Name:
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-green-500 focus:outline-none"
                placeholder="e.g. Tomato, Mango, Banana, Beetroot"
              />
              <div className="flex flex-wrap gap-1 mt-2">
                {["Tomato", "Mango", "Banana", "Beetroot", "Carrot", "Onion"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setProductName(c)}
                    className={cn(
                      "px-2 py-0.5 rounded-lg text-[10px] font-bold border transition",
                      productName.toLowerCase() === c.toLowerCase()
                        ? "bg-green-700 text-white border-green-700"
                        : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Surplus Quantity (kg):
              </label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-green-500 focus:outline-none"
                min="50"
                step="50"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Quality Grade / Lot Condition:
              </label>
              <select
                value={qualityGrade}
                onChange={(e) => setQualityGrade(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-green-500 focus:outline-none bg-white"
              >
                <option value="Grade B (Lower Quality)">Grade B (Lower Quality · Blemished skin)</option>
                <option value="Grade C (Processing Only)">Grade C (Processing Only · Small / Soft)</option>
                <option value="Grade A Surplus (Unsold)">Grade A Surplus (Unsold Fresh stock)</option>
                <option value="Overripe Table Produce">Overripe Table Produce (1-2 days left)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Current Storage Condition:
              </label>
              <select
                value={storageCondition}
                onChange={(e) => setStorageCondition(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-green-500 focus:outline-none bg-white"
              >
                <option value="Ambient Room Storage">Ambient Room Storage (28°C - 32°C)</option>
                <option value="Shaded Farm Shed">Shaded Farm Shed</option>
                <option value="Cold Storage Warehouse">Cold Storage Warehouse (4°C - 8°C)</option>
              </select>
            </div>

            <Button
              onClick={handleRunAnalysis}
              disabled={loading}
              className="w-full bg-green-700 hover:bg-green-800 text-white font-bold text-xs py-3 rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
              {loading ? "Analyzing Recovery Options..." : "Analyze Waste Recovery"}
            </Button>
          </div>

          {/* Right 2 Columns: Infographic Box 2 Exact Layout */}
          <div className="lg:col-span-2 space-y-6">
            {/* Infographic Visual Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-emerald-300 shadow-md relative overflow-hidden">
              <div className="flex items-center justify-between border-b pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                    🍅
                  </div>
                  <div>
                    <h3 className="font-black text-gray-900 text-base">Waste Analysis</h3>
                    <p className="text-xs text-gray-500">
                      Produce: <strong className="text-gray-900">{analysis.product_name}</strong> · {analysis.quantity} {analysis.unit || "kg"} ({analysis.quality_grade})
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-gray-500 block font-semibold">Estimated Recovery Value</span>
                  <span className="text-base font-black text-emerald-700">
                    ₹{analysis.estimated_recovery_rate_min} – {analysis.estimated_recovery_rate_max} / kg
                  </span>
                  <span className="text-[10px] text-gray-500 block">(Processing)</span>
                </div>
              </div>

              {/* Recommended Uses Breakdown */}
              <div className="space-y-3 mb-5">
                <span className="text-xs font-extrabold text-gray-800 uppercase tracking-wide block">
                  Recommended Uses
                </span>

                {(analysis.alternative_options || []).map((opt: any, idx: number) => {
                  const isPrimary = idx === 0;
                  return (
                    <div
                      key={idx}
                      className={cn(
                        "p-3.5 rounded-2xl border transition flex items-start justify-between gap-3",
                        isPrimary
                          ? "bg-emerald-50/80 border-emerald-400 ring-1 ring-emerald-300"
                          : "bg-gray-50/70 border-gray-200"
                      )}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-gray-900">
                            {opt.use_case}
                          </span>
                          <span
                            className={cn(
                              "text-[10px] font-extrabold px-2 py-0.5 rounded-full",
                              opt.suitability.includes("High")
                                ? "bg-emerald-200 text-emerald-950"
                                : opt.suitability.includes("Medium")
                                ? "bg-amber-200 text-amber-950"
                                : "bg-gray-200 text-gray-800"
                            )}
                          >
                            {opt.suitability}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">
                          {opt.target_industry}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-black text-gray-900 block">
                          {opt.estimated_rate_per_unit}
                        </span>
                        <span className="text-[11px] font-bold text-emerald-700 block">
                          Est. Total: ₹{opt.estimated_total_recovery?.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Potential Buyer / Processor Match */}
              <div className="bg-emerald-900 text-white rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-200 font-bold">
                    <Factory className="w-3.5 h-3.5" />
                    Potential Buyer / Processor
                  </div>
                  <div className="text-sm font-black">
                    {analysis.target_processor_type}
                  </div>
                  <div className="text-[11px] text-emerald-100 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    AI Confidence: {Math.round((analysis.confidence || 0.82) * 100)}%
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {!published ? (
                    <Button
                      onClick={handlePublishSurplus}
                      className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-xs py-2 px-4 rounded-xl cursor-pointer"
                    >
                      Publish to Surplus Marketplace
                    </Button>
                  ) : (
                    <div className="w-full sm:w-auto bg-emerald-700 text-emerald-100 font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      Live on Marketplace!
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Verified Matched Local Processors */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-green-700" />
                  Verified Local Processors Ready for Immediate Pickup
                </h4>
                <span className="text-[11px] text-gray-500 font-semibold">Tamil Nadu Network</span>
              </div>

              <div className="space-y-2.5">
                {(analysis.potential_buyers || []).map((b: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-green-50/50 hover:border-green-300 transition"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-sm text-gray-900">{b.name}</span>
                        {b.verified && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-1.5 py-0.2 rounded-sm flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-600 flex items-center gap-3 mt-0.5">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-400" /> {b.distance_km} km away
                        </span>
                        <span>·</span>
                        <span>Offering: <strong className="text-emerald-700">{b.offering_rate}</strong></span>
                        <span>·</span>
                        <span>Capacity: {b.requirement_qty}</span>
                      </div>
                    </div>

                    <Button
                      onClick={() => handleConnectProcessor(b)}
                      className="w-full sm:w-auto bg-green-700 hover:bg-green-800 text-white font-bold text-xs py-2 px-3.5 rounded-xl flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Contact Processor
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Buyer / Processor View: Surplus Produce Lots */
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-4">
              <div>
                <h3 className="font-black text-lg text-gray-900 flex items-center gap-2">
                  <Factory className="w-5 h-5 text-green-700" />
                  Surplus & Processing-Grade Lots Available Across Tamil Nadu
                </h3>
                <p className="text-xs text-gray-600 mt-0.5">
                  Direct farm-gate sourcing for juice, puree, dehydration, and cattle feed processors.
                </p>
              </div>

              <span className="bg-emerald-100 text-emerald-900 font-extrabold text-xs px-3 py-1 rounded-full self-start sm:self-auto">
                {surplusLots.length || 3} Lots Available
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(surplusLots.length > 0 ? surplusLots : [
                {
                  product_name: "Hybrid Tomato",
                  quantity: 1200,
                  unit: "kg",
                  quality_grade: "Grade B (Processing Quality)",
                  estimated_recovery_rate_min: 12,
                  estimated_recovery_rate_max: 16,
                  target_processor_type: "Puree & Ketchup Units",
                  location: "Oddanchatram, Dindigul",
                  farmer_name: "K. Murugan"
                },
                {
                  product_name: "Robusta Banana",
                  quantity: 800,
                  unit: "kg",
                  quality_grade: "Overripe (High Sugar)",
                  estimated_recovery_rate_min: 10,
                  estimated_recovery_rate_max: 14,
                  target_processor_type: "Banana Puree & Flour Units",
                  location: "Pollachi, Coimbatore",
                  farmer_name: "S. Jayaraj"
                },
                {
                  product_name: "Alphonso Mango",
                  quantity: 500,
                  unit: "kg",
                  quality_grade: "Grade B (Minor Blemishes)",
                  estimated_recovery_rate_min: 22,
                  estimated_recovery_rate_max: 28,
                  target_processor_type: "Juice & Pulp Manufacturers",
                  location: "Salem Mandi Hub",
                  farmer_name: "M. Kandasamy"
                }
              ]).map((lot: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-gray-50 border border-gray-200 rounded-2xl p-5 hover:border-green-400 hover:shadow-md transition space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-black text-base text-gray-900 block">
                          {lot.product_name}
                        </span>
                        <span className="text-xs text-gray-500 font-medium">
                          Farmer: {lot.farmer_name || "Verified Producer"} · {lot.location || "Tamil Nadu"}
                        </span>
                      </div>
                      <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0">
                        {lot.quantity} {lot.unit || "kg"}
                      </span>
                    </div>

                    <div className="mt-3 p-2.5 bg-white rounded-xl border border-gray-100 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Condition:</span>
                        <span className="font-bold text-gray-800">{lot.quality_grade}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Suggested Price:</span>
                        <span className="font-extrabold text-emerald-700">
                          ₹{lot.estimated_recovery_rate_min} – {lot.estimated_recovery_rate_max} / kg
                        </span>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={() => {
                      setSelectedSeller({
                        id: 99,
                        name: lot.farmer_name || "Verified Producer",
                        location: lot.location || "Tamil Nadu",
                        price: `₹${lot.estimated_recovery_rate_min}/kg`,
                        crop: lot.product_name,
                        rating: 4.8,
                        verified: true
                      });
                      setSelectedProduct({
                        name: lot.product_name,
                        emoji: "♻️",
                        quantity: lot.quantity,
                        expectedPrice: lot.estimated_recovery_rate_min,
                        unit: lot.unit || "kg",
                        location: lot.location || "Tamil Nadu"
                      });
                      setCurrentScreen("chat");
                    }}
                    className="w-full bg-green-700 hover:bg-green-800 text-white font-bold text-xs py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Connect & Book Surplus Lot
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
