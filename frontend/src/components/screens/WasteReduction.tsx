import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { Recycle, TrendingUp, Phone, ArrowRight } from "lucide-react";

export function WasteReduction() {
  const { setCurrentScreen, selectedProduct } = useApp();

  const alternatives = [
    { name: `${selectedProduct.name} Processing & Dehydration`, price: "₹210/kg", rating: "Best", color: "bg-green-50 border-green-500" },
    { name: `${selectedProduct.name} Puree / Powder Unit`, price: "₹180/kg", rating: "Good", color: "bg-amber-50 border-amber-500" },
    { name: "Certified Local Food Buyer", price: "₹150/kg", rating: "Avg", color: "bg-gray-50 border-gray-300" },
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full mx-auto flex items-center justify-center mb-4">
            <Recycle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-green-900">AI Waste Reduction Optimizer</h1>
          <p className="text-green-700 mt-2 font-semibold flex items-center justify-center gap-1.5">
            <span>Unsold Stock: 50 kg {selectedProduct.name}</span>
            <span>{selectedProduct.emoji}</span>
          </p>
        </div>

        <div className="space-y-4 mb-8">
          {alternatives.map((alt, idx) => (
            <div key={idx} className={`border-2 rounded-xl p-4 flex items-center justify-between ${alt.color}`}>
              <div>
                <p className="font-semibold text-gray-800">{alt.name}</p>
                <p className="text-green-700 font-bold">{alt.price}</p>
              </div>
              <span className="bg-white px-3 py-1 rounded-full text-sm font-semibold text-gray-700">
                {alt.rating}
              </span>
            </div>
          ))}
        </div>

        <div className="bg-green-50 rounded-xl p-4 mb-6">
          <p className="text-green-800 font-medium">
            💡 AI Suggestion: Convert surplus {selectedProduct.name} into value-added products or connect with nearby bulk buyers to reduce post-harvest waste.
          </p>
        </div>

        <div className="bg-amber-50 rounded-xl p-6 mb-8 text-center">
          <p className="text-amber-700 mb-2">Money Saved from Total Loss</p>
          <p className="text-4xl font-bold text-amber-600">₹3,600</p>
        </div>

        <Button
          onClick={() => setCurrentScreen("demand-map")}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold rounded-xl flex items-center justify-center gap-2"
        >
          <Phone className="w-5 h-5" />
          Contact Now
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}