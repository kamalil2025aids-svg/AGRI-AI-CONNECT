import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { 
  LifeBuoy, Sparkles, TrendingUp, Store, Factory, 
  MapPin, CheckCircle2, ArrowRight, MessageCircle, AlertCircle,
  Tag, Clock, RefreshCw, DollarSign, ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { sanitizeCropName } from "@/lib/cropUtils";

export function UnsoldStockRescue() {
  const { setCurrentScreen, selectedProduct, setSelectedProduct, setSelectedSeller, userRole } = useApp();
  const [role, setRole] = useState<"producer" | "buyer">(userRole === "buyer" ? "buyer" : "producer");

  const [cropName, setCropName] = useState<string>(
    sanitizeCropName(selectedProduct?.name || "Mango", "Mango")
  );
  const [quantity, setQuantity] = useState<number>(selectedProduct?.quantity || 500);
  const [askingPrice, setAskingPrice] = useState<number>(18);
  const [location, setLocation] = useState<string>("Coimbatore");
  const [grade, setGrade] = useState<string>("Grade B");
  const [loading, setLoading] = useState<boolean>(false);

  // Active unsold opportunity data matching Infographic Box 4
  const [stockItem, setStockItem] = useState<any>({
    crop_name: "Mango",
    grade: "Grade B",
    quantity: 500,
    unit: "kg",
    location: "Coimbatore",
    asking_price: 18.0,
    original_price: 26.0,
    shelf_life_days_left: 4,
    recommended_actions: [
      { text: "Consider juice/processing (high suitability)", icon: "factory" },
      { text: "Adjust price slightly (market demand)", icon: "tag" },
      { text: "List on nearby markets (within 50 km)", icon: "map" }
    ],
    matching_buyers: [
      {
        id: 101,
        name: "Fruit Processing Unit",
        type: "Pulp & Puree Processor",
        interested_qty: "300 kg",
        distance_km: 18,
        location: "Pollachi Road, Coimbatore",
        contact_person: "V. Natarajan",
        offering_price: "₹17/kg"
      },
      {
        id: 102,
        name: "Local Retailer",
        type: "Fresh Mart Chain",
        interested_qty: "200 kg",
        distance_km: 12,
        location: "Gandhipuram, Coimbatore",
        contact_person: "S. Karthik",
        offering_price: "₹18/kg"
      },
      {
        id: 103,
        name: "Bulk Buyer",
        type: "Mandi Wholesale Trader",
        interested_qty: "500 kg",
        distance_km: 32,
        location: "Tirupur Wholesale Yard",
        contact_person: "M. Palanisamy",
        offering_price: "₹16.50/kg"
      }
    ]
  });

  const [unsoldList, setUnsoldList] = useState<any[]>([]);

  // Fetch active unsold stock
  const fetchUnsold = async () => {
    try {
      const res = await fetch("/api/stock/unsold");
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.unsold_stock) {
          setUnsoldList(data.unsold_stock);
        }
      }
    } catch (e) {
      console.warn("Unsold stock API offline, using seed cache");
    }
  };

  useEffect(() => {
    fetchUnsold();
  }, []);

  const handleRefreshMatches = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/stock/matches?crop=${encodeURIComponent(cropName)}&quantity=${quantity}&price=${askingPrice}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.matches) {
          setStockItem((prev: any) => ({
            ...prev,
            crop_name: data.matches.crop_name,
            grade: data.matches.grade,
            quantity: data.matches.quantity,
            asking_price: data.matches.asking_price,
            original_price: data.matches.original_price,
            matching_buyers: data.matches.matching_buyers,
            recommended_actions: data.matches.recommended_actions
          }));
        }
      }
    } catch (e) {
      console.warn("Stock match fallback");
    } finally {
      setLoading(false);
    }
  };

  const handleContactBuyer = (buyer: any) => {
    setSelectedSeller({
      id: buyer.id || 99,
      name: buyer.name,
      location: `${buyer.distance_km} km · ${buyer.location}`,
      price: buyer.offering_price,
      crop: cropName,
      rating: 4.8,
      verified: true
    });
    setSelectedProduct({
      name: cropName,
      emoji: "📦",
      quantity: quantity,
      expectedPrice: askingPrice,
      unit: "kg",
      location: location
    });
    setCurrentScreen("chat");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Navigation & Role Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-green-100 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentScreen("spoilage")}
            className="text-xs font-bold text-green-700 hover:text-green-800 cursor-pointer flex items-center gap-1"
          >
            ← Back to Spoilage & Inventory
          </button>
          <span className="text-gray-300">|</span>
          <span className="text-xs font-bold text-amber-700">AI Stock Rescue</span>
        </div>

        <div className="flex items-center bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setRole("producer")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition",
              role === "producer" ? "bg-white text-green-800 shadow-xs" : "text-gray-600 hover:text-gray-900"
            )}
          >
            👨‍🌾 Producer (Rescue My Stock)
          </button>
          <button
            onClick={() => setRole("buyer")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition",
              role === "buyer" ? "bg-white text-green-800 shadow-xs" : "text-gray-600 hover:text-gray-900"
            )}
          >
            🛒 Buyer (Rescue Bargains)
          </button>
        </div>
      </div>

      {/* Header Infographic Box 4 */}
      <div className="bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold mb-3">
          <LifeBuoy className="w-3.5 h-3.5" />
          Active Distress Liquidation · Zero Spoilage
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              AI Unsold Stock Rescue System
            </h1>
            <p className="text-emerald-100 text-sm mt-1 max-w-xl">
              Turn unsold stock into profit. Finds unsold or slow-moving lots, suggests alternative prices and instant buyers, and prevents post-harvest loss.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 text-center shrink-0">
            <span className="text-[11px] uppercase tracking-wider text-emerald-200 block font-bold">
              Avg. Clearance Speed
            </span>
            <span className="text-xl font-black text-white">
              Under 6 Hours
            </span>
            <span className="text-[10px] text-emerald-200 block mt-0.5">
              To Verified Processors
            </span>
          </div>
        </div>
      </div>

      {role === "producer" ? (
        <div className="space-y-6">
          {/* Main 2-Panel Infographic Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Box: Unsold Stock Opportunities */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-emerald-300 shadow-md space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="border-b pb-3 flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-green-950 flex items-center gap-2">
                    <LifeBuoy className="w-4 h-4 text-emerald-600" />
                    Unsold Stock Opportunities
                  </h3>
                  <span className="bg-amber-100 text-amber-900 text-[10px] font-black px-2 py-0.5 rounded-full">
                    {stockItem.shelf_life_days_left} Days Remaining
                  </span>
                </div>

                {/* Produce Details Card */}
                <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-black text-lg text-gray-900 block">
                        {stockItem.crop_name} ({stockItem.grade})
                      </span>
                      <span className="text-xs text-gray-600">
                        Quantity: <strong className="text-gray-900">{stockItem.quantity} {stockItem.unit}</strong>
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-gray-500 block">Asking Price</span>
                      <span className="text-lg font-black text-emerald-800">
                        ₹{stockItem.asking_price} / {stockItem.unit}
                      </span>
                      <span className="text-[10px] text-gray-400 line-through">
                        Normal: ₹{stockItem.original_price}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-600 flex items-center gap-1.5 pt-1 border-t border-emerald-200/60">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    Location: <strong>{stockItem.location}</strong>
                  </div>
                </div>

                {/* Recommended Actions from Infographic */}
                <div className="space-y-2">
                  <span className="text-xs font-extrabold text-gray-800 uppercase tracking-wide block">
                    Recommended Actions
                  </span>
                  <div className="space-y-1.5">
                    {stockItem.recommended_actions.map((act: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-800"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{act.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Green Action Ribbon from Infographic */}
              <div className="mt-4 p-3 bg-emerald-800 text-white rounded-2xl text-center font-extrabold text-xs tracking-wide shadow-xs flex items-center justify-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Reduce Wastage · Increase Earnings
              </div>
            </div>

            {/* Right Box: Matching Buyers */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="border-b pb-3 flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
                    <Store className="w-4 h-4 text-green-700" />
                    Matching Buyers
                  </h3>
                  <span className="text-xs text-gray-500 font-semibold">
                    Instant Chat Ready
                  </span>
                </div>

                {/* Matching Buyers List from Infographic */}
                <div className="space-y-3">
                  {stockItem.matching_buyers.map((buyer: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-gray-50 border border-gray-200 hover:border-green-400 hover:bg-green-50/40 transition flex items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-sm text-gray-900">
                            {buyer.name}
                          </span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded-sm">
                            {buyer.type}
                          </span>
                        </div>
                        <div className="text-xs text-gray-600">
                          Interested in <strong className="text-emerald-700">{buyer.interested_qty}</strong>
                        </div>
                        <div className="text-[11px] text-gray-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          {buyer.distance_km} km away · Offer: {buyer.offering_price}
                        </div>
                      </div>

                      <Button
                        onClick={() => handleContactBuyer(buyer)}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs py-2 px-4 rounded-xl shadow-xs cursor-pointer shrink-0 flex items-center gap-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Contact
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Simulator Bar */}
              <div className="pt-3 border-t flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    className="border border-gray-300 rounded-xl px-2.5 py-1.5 text-xs font-bold text-gray-900 w-28"
                    placeholder="Crop name"
                  />
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="border border-gray-300 rounded-xl px-2.5 py-1.5 text-xs font-bold text-gray-900 w-20"
                    placeholder="kg"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleRefreshMatches}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-green-700 hover:bg-green-50 border border-green-300 cursor-pointer flex items-center transition"
                >
                  <RefreshCw className={cn("w-3 h-3 mr-1", loading && "animate-spin")} />
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {/* 3 Value Pillars from Infographic */}
          <div className="bg-white rounded-3xl p-5 border border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Finds unsold or low-interest products.</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Matches with potential buyers or processors.</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Suggests alternative uses and better prices.</span>
            </div>
          </div>
        </div>
      ) : (
        /* Buyer View: Browse Discounted Clearance Produce */
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-black text-lg text-gray-900">
                  Rescue Produce Clearance Marketplace
                </h3>
                <p className="text-xs text-gray-500">
                  Direct farm surplus at 20% to 40% discount for immediate commercial dispatch.
                </p>
              </div>
              <span className="bg-emerald-100 text-emerald-900 font-extrabold text-xs px-3 py-1 rounded-full">
                {unsoldList.length || 3} Lots Available
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(unsoldList.length > 0 ? unsoldList : [
                {
                  crop_name: "Alphonso Mango",
                  grade: "Grade B",
                  quantity: 500,
                  unit: "kg",
                  location: "Coimbatore APMC",
                  asking_price: 18,
                  original_price: 26,
                  shelf_life_days_left: 4,
                  farmer_name: "K. Selvaraj"
                },
                {
                  crop_name: "Country Tomato",
                  grade: "Grade B (Ripe)",
                  quantity: 1200,
                  unit: "kg",
                  location: "Oddanchatram Yard",
                  asking_price: 14,
                  original_price: 22,
                  shelf_life_days_left: 3,
                  farmer_name: "S. Murugan"
                },
                {
                  crop_name: "Robusta Banana",
                  grade: "Grade A Surplus",
                  quantity: 800,
                  unit: "kg",
                  location: "Pollachi Mandi",
                  asking_price: 16,
                  original_price: 24,
                  shelf_life_days_left: 5,
                  farmer_name: "R. Jayaraj"
                }
              ]).map((lot: any, idx: number) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-gray-50 border border-gray-200 hover:border-green-400 hover:shadow-md transition space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-black text-base text-gray-900 block">
                          {lot.crop_name}
                        </span>
                        <span className="text-xs text-gray-500">
                          {lot.farmer_name || "Verified Producer"} · {lot.location}
                        </span>
                      </div>
                      <span className="bg-amber-100 text-amber-900 font-bold text-[10px] px-2 py-0.5 rounded-full">
                        {lot.shelf_life_days_left}d left
                      </span>
                    </div>

                    <div className="mt-3 p-2.5 bg-white rounded-xl border border-gray-100 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Stock Qty:</span>
                        <span className="font-bold text-gray-900">{lot.quantity} {lot.unit || "kg"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Rescue Rate:</span>
                        <span className="font-black text-emerald-700">₹{lot.asking_price} / {lot.unit || "kg"}</span>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={() => {
                      setSelectedSeller({
                        id: 99,
                        name: lot.farmer_name || "Verified Producer",
                        location: lot.location,
                        price: `₹${lot.asking_price}/${lot.unit || "kg"}`,
                        crop: lot.crop_name,
                        rating: 4.8,
                        verified: true
                      });
                      setSelectedProduct({
                        name: lot.crop_name,
                        emoji: "📦",
                        quantity: lot.quantity,
                        expectedPrice: lot.asking_price,
                        unit: lot.unit || "kg",
                        location: lot.location
                      });
                      setCurrentScreen("chat");
                    }}
                    className="w-full bg-green-700 hover:bg-green-800 text-white font-bold text-xs py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Connect & Buy Rescue Lot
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
